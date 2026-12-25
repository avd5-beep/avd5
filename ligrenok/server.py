# -*- coding: utf-8 -*-
"""Лигренок — бэкенд: раздача портала, авторизация админа, загрузка фото.

Работает и локально (python server.py), и на PythonAnywhere (через WSGI/waitress).
Порт: 8741. Логин админа: avd5 / 57945 (пароль хранится SHA-256).

Фото сохраняются в ligrenok/data/photos/<city>/ и отдаются как статика.
Опционально можно включить авто-push в GitHub (если настроен git).
"""
import os
import sys
import json
import hashlib
import secrets
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, unquote

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
PHOTOS_DIR = os.path.join(DATA_DIR, 'photos')
CITIES_FILE = os.path.join(DATA_DIR, 'cities.json')
SESSION_FILE = os.path.join(DATA_DIR, 'session.json')

ADMIN_USER = os.environ.get('LIGRENOK_ADMIN_USER') or 'avd5'
_admin_pass = os.environ.get('LIGRENOK_ADMIN_PASS')
_admin_pass_sha = os.environ.get('LIGRENOK_ADMIN_PASS_SHA256')
if not _admin_pass_sha:
    _admin_pass_sha = hashlib.sha256('57945'.encode('utf-8')).hexdigest()

# опционально: разрешить авто-push в GitHub (только при наличии git и токена)
GITHUB_REPO = os.environ.get('LIGRENOK_GITHUB_REPO', '')  # напр. 'github_pages' (относительный путь)


def _sha256(s):
    return hashlib.sha256(s.encode('utf-8')).hexdigest()


def _verify_pass(pw):
    if not pw:
        return False
    if _admin_pass_sha:
        return _sha256(pw) == str(_admin_pass_sha).lower()
    if _admin_pass:
        return pw == _admin_pass
    return False


def load_cities():
    if not os.path.exists(CITIES_FILE):
        return {'cities': []}
    with open(CITIES_FILE, encoding='utf-8') as f:
        return json.load(f)


def list_photos(city_id):
    d = os.path.join(PHOTOS_DIR, city_id)
    if not os.path.isdir(d):
        return []
    # по манифесту, если есть, иначе по расширению
    man = os.path.join(d, 'manifest.json')
    if os.path.isfile(man):
        try:
            with open(man, encoding='utf-8') as f:
                return json.load(f).get('files', [])
        except (OSError, ValueError):
            pass
    files = [f for f in os.listdir(d)
             if f.lower().endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'))]
    files.sort()
    return files


def safe_join(root, *paths):
    target = os.path.abspath(os.path.join(root, *paths))
    root_abs = os.path.abspath(root)
    if target != root_abs and not target.startswith(root_abs + os.sep):
        return None
    return target


MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
}


def mime(path):
    return MIME.get(os.path.splitext(path)[1].lower(), 'application/octet-stream')


def send_file(self, path):
    if not os.path.isfile(path):
        self.send_error(404)
        return
    with open(path, 'rb') as f:
        data = f.read()
    self.send_response(200)
    self.send_header('Content-Type', mime(path))
    self.send_header('Content-Length', str(len(data)))
    self.send_header('Cache-Control', 'no-cache')
    self.end_headers()
    self.wfile.write(data)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def read_json_body(self):
        length = int(self.headers.get('Content-Length', 0) or 0)
        if length > 0:
            raw = self.rfile.read(length)
            try:
                return json.loads(raw.decode('utf-8'))
            except (ValueError, UnicodeDecodeError):
                return None
        return None

    def json_resp(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def get_session_token(self):
        cookie = self.headers.get('Cookie', '')
        for part in cookie.split(';'):
            part = part.strip()
            if part.startswith('ligrenok_session='):
                return part[len('ligrenok_session='):]
        return None

    def is_auth(self):
        token = self.get_session_token()
        if not token:
            return False
        try:
            with open(SESSION_FILE, encoding='utf-8') as f:
                data = json.load(f)
            return data.get('token') == token
        except (OSError, ValueError):
            return False

    def do_GET(self):
        path = unquote(urlparse(self.path).path)

        if path == '/api/session':
            return self.json_resp({'ok': self.is_auth(), 'user': ADMIN_USER if self.is_auth() else None})
        if path == '/api/cities':
            # добавим к каждому городу список фото
            data = load_cities()
            for c in data['cities']:
                c['photos'] = list_photos(c['id'])
            return self.json_resp(data)

        # статика
        if path == '/' or path == '/index.html':
            rel = 'index.html'
        elif path == '/app.js':
            rel = 'app.js'
        else:
            rel = path.lstrip('/')
        target = safe_join(BASE_DIR, rel)
        if target and os.path.isfile(target):
            return send_file(self, target)
        self.send_error(404)

    def do_POST(self):
        path = unquote(urlparse(self.path).path)
        if path == '/api/login':
            return self.api_login()
        if path == '/api/logout':
            return self.api_logout()
        if path == '/api/upload':
            return self.api_upload()
        self.send_error(404)

    def api_login(self):
        body = self.read_json_body()
        if not body:
            return self.json_resp({'ok': False, 'error': 'bad request'}, 400)
        if body.get('user') == ADMIN_USER and _verify_pass(body.get('pass')):
            token = secrets.token_hex(24)
            with open(SESSION_FILE, 'w', encoding='utf-8') as f:
                json.dump({'token': token, 'user': ADMIN_USER}, f)
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Set-Cookie', 'ligrenok_session=' + token + '; Path=/; HttpOnly; SameSite=Lax')
            self.end_headers()
            self.wfile.write(json.dumps({'ok': True, 'token': token}, ensure_ascii=False).encode('utf-8'))
        else:
            return self.json_resp({'ok': False, 'error': 'неверный логин или пароль'}, 401)

    def api_logout(self):
        token = self.get_session_token()
        try:
            with open(SESSION_FILE, encoding='utf-8') as f:
                data = json.load(f)
            if token and data.get('token') == token:
                data['token'] = None
                with open(SESSION_FILE, 'w', encoding='utf-8') as f:
                    json.dump(data, f)
        except (OSError, ValueError):
            pass
        self.send_response(200)
        self.send_header('Set-Cookie', 'ligrenok_session=; Path=/; Max-Age=0')
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps({'ok': True}).encode('utf-8'))

    def api_upload(self):
        if not self.is_auth():
            return self.json_resp({'ok': False, 'error': 'unauthorized'}, 401)
        content_type = self.headers.get('Content-Type', '')
        if 'boundary=' not in content_type:
            return self.json_resp({'ok': False, 'error': 'need multipart/form-data'}, 400)
        boundary = content_type.split('boundary=', 1)[1].strip().strip('"')
        boundary_bytes = b'--' + boundary.encode('utf-8')
        length = int(self.headers.get('Content-Length', 0) or 0)
        raw = self.rfile.read(length)
        parts = raw.split(boundary_bytes)
        fields = {}
        fileblob = None
        filename = None
        for part in parts:
            if not part or part in (b'\r\n', b'', b'--'):
                continue
            if part.startswith(b'\r\n'):
                part = part[2:]
            if part.endswith(b'\r\n'):
                part = part[:-2]
            hdr_end = part.find(b'\r\n\r\n')
            if hdr_end == -1:
                continue
            header = part[:hdr_end].decode('utf-8', 'ignore')
            body = part[hdr_end + 4:]
            if 'name="' not in header:
                continue
            name = header.split('name="', 1)[1].split('"', 1)[0]
            if 'filename="' in header:
                fname = header.split('filename="', 1)[1].split('"', 1)[0]
                fileblob = body
                filename = fname
            else:
                fields[name] = body.decode('utf-8', 'ignore')
        if fileblob is None:
            return self.json_resp({'ok': False, 'error': 'no file'}, 400)

        city_id = (fields.get('city') or '').strip()
        if not city_id:
            return self.json_resp({'ok': False, 'error': 'city is required'}, 400)
        # безопасный id города
        city_id = ''.join(c for c in city_id if c.isalnum() or c in '_-').strip()
        if not city_id:
            return self.json_resp({'ok': False, 'error': 'city invalid'}, 400)

        # расширение файла
        ext = os.path.splitext(filename or '')[1].lower()
        if ext not in ('.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'):
            return self.json_resp({'ok': False, 'error': 'неподдерживаемый формат'}, 400)

        city_dir = safe_join(PHOTOS_DIR, city_id)
        if not city_dir:
            return self.json_resp({'ok': False, 'error': 'city invalid'}, 400)
        os.makedirs(city_dir, exist_ok=True)

        # уникальное имя
        fname = 'photo_' + secrets.token_hex(8) + ext
        dest = os.path.join(city_dir, fname)
        with open(dest, 'wb') as f:
            f.write(fileblob)

        # обновить манифест
        files = list_photos(city_id)
        with open(os.path.join(city_dir, 'manifest.json'), 'w', encoding='utf-8') as f:
            json.dump({'files': files}, f, ensure_ascii=False, indent=2)

        # опционально — push в GitHub
        if GITHUB_REPO:
            try:
                repo = GITHUB_REPO
                import subprocess
                rel = os.path.relpath(BASE_DIR, os.getcwd())
                # коммит только файлов лигренка
                subprocess.run(['git', '-C', repo, 'add', os.path.relpath(DATA_DIR, repo)], check=True, capture_output=True)
                subprocess.run(['git', '-C', repo, 'commit', '-m', 'Лигренок: добавлено фото', '--no-verify'], check=True, capture_output=True)
                subprocess.run(['git', '-C', repo, 'push', 'origin', 'main'], check=True, capture_output=True)
            except Exception:
                pass

        return self.json_resp({'ok': True, 'file': fname, 'city': city_id})


def run(port):
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    print('Лигренок запущен: http://localhost:%d/' % port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    server.server_close()


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8741)
    ns = ap.parse_args()
    run(ns.port)
