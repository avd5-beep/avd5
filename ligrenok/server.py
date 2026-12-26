# -*- coding: utf-8 -*-
"""Лигренок — бэкенд: раздача портала, авторизация админа, загрузка фото.

Работает и локально (python server.py --port 8741), и на PythonAnywhere
(через WSGI: в конфигурации веб-приложения указать application = server.py:application).
Логин админа: avd5 / 57945 (пароль хранится SHA-256).
Фото сохраняются в ligrenok/data/photos/<city>/ и отдаются как статика.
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

# опционально: авто-push в GitHub (только при наличии git и доступа)
GITHUB_REPO = os.environ.get('LIGRENOK_GITHUB_REPO', '')

ALLOWED_EXT = ('.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp')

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
    man = os.path.join(d, 'manifest.json')
    if os.path.isfile(man):
        try:
            with open(man, encoding='utf-8') as f:
                return json.load(f).get('files', [])
        except (OSError, ValueError):
            pass
    files = [f for f in os.listdir(d) if f.lower().endswith(ALLOWED_EXT)]
    files.sort()
    return files


def safe_join(root, *paths):
    target = os.path.abspath(os.path.join(root, *paths))
    root_abs = os.path.abspath(root)
    if target != root_abs and not target.startswith(root_abs + os.sep):
        return None
    return target


def mime(path):
    return MIME.get(os.path.splitext(path)[1].lower(), 'application/octet-stream')


def read_file_bytes(path):
    if not os.path.isfile(path):
        return None
    with open(path, 'rb') as f:
        return f.read()


# ---------- авторизация (без привязки к self) ----------
def _get_session_token(hdrs):
    for k, v in hdrs.items():
        if k == 'cookie':
            for part in v.split(';'):
                part = part.strip()
                if part.startswith('ligrenok_session='):
                    return part[len('ligrenok_session='):]
    return None


def _is_auth(hdrs):
    token = _get_session_token(hdrs)
    if not token:
        return False
    try:
        with open(SESSION_FILE, encoding='utf-8') as f:
            data = json.load(f)
        return data.get('token') == token
    except (OSError, ValueError):
        return False


# ---------- разбор тела ----------
def _read_json_body(body):
    if not body:
        return None
    try:
        return json.loads(body.decode('utf-8'))
    except (ValueError, UnicodeDecodeError):
        return None


def _parse_multipart(content_type, raw):
    if 'boundary=' not in content_type:
        return None, None, None
    boundary = content_type.split('boundary=', 1)[1].strip().strip('"')
    boundary_bytes = b'--' + boundary.encode('utf-8')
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
            fileblob = body
            filename = header.split('filename="', 1)[1].split('"', 1)[0]
        else:
            fields[name] = body.decode('utf-8', 'ignore')
    return fields, fileblob, filename


# ---------- общий обработчик запроса ----------
def _resp(status, headers, body):
    has_cl = any(k.lower() == 'content-length' for k, v in headers)
    if not has_cl:
        headers = headers + [('Content-Length', str(len(body)))]
    return (status, headers, body)


def _json_resp(obj, status=200):
    body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
    return _resp(status, [('Content-Type', 'application/json; charset=utf-8')], body)


def _git_push(city_id):
    if not GITHUB_REPO:
        return
    try:
        import subprocess
        repo = GITHUB_REPO
        subprocess.run(['git', '-C', repo, 'add', os.path.relpath(DATA_DIR, repo)], check=True, capture_output=True)
        subprocess.run(['git', '-C', repo, 'commit', '-m', 'Лигренок: добавлено фото', '--no-verify'], check=True, capture_output=True)
        subprocess.run(['git', '-C', repo, 'push', 'origin', 'main'], check=True, capture_output=True)
    except Exception:
        pass


def _handle_request(method, path, headers, body):
    path = unquote(urlparse(path).path)
    hdrs = {}
    for k, v in (headers.items() if hasattr(headers, 'items') else headers):
        hdrs[k.lower()] = v

    if method == 'GET':
        if path == '/api/session':
            auth = _is_auth(hdrs)
            return _json_resp({'ok': auth, 'user': ADMIN_USER if auth else None})
        if path == '/api/cities':
            # добавим к каждому городу список фото
            data = load_cities()
            for c in data['cities']:
                c['photos'] = list_photos(c['id'])
            return _json_resp(data)
        # статика
        if path == '/' or path == '/index.html':
            rel = 'index.html'
        elif path == '/app.js':
            rel = 'app.js'
        else:
            rel = path.lstrip('/')
        target = safe_join(BASE_DIR, rel)
        data = read_file_bytes(target) if target else None
        if data is not None:
            return _resp(200, [('Content-Type', mime(target)), ('Cache-Control', 'no-cache')], data)
        return _resp(404, [('Content-Type', 'text/plain; charset=utf-8')], b'not found')

    if method == 'POST':
        if path == '/api/login':
            payload = _read_json_body(body)
            if not payload:
                return _json_resp({'ok': False, 'error': 'bad request'}, 400)
            if payload.get('user') == ADMIN_USER and _verify_pass(payload.get('pass')):
                token = secrets.token_hex(24)
                with open(SESSION_FILE, 'w', encoding='utf-8') as f:
                    json.dump({'token': token, 'user': ADMIN_USER}, f)
                return _resp(200, [('Content-Type', 'application/json; charset=utf-8'),
                                   ('Set-Cookie', 'ligrenok_session=' + token + '; Path=/; HttpOnly; SameSite=Lax')],
                             json.dumps({'ok': True, 'token': token}, ensure_ascii=False).encode('utf-8'))
            return _json_resp({'ok': False, 'error': 'неверный логин или пароль'}, 401)
        if path == '/api/logout':
            token = _get_session_token(hdrs)
            try:
                with open(SESSION_FILE, encoding='utf-8') as f:
                    data = json.load(f)
                if token and data.get('token') == token:
                    data['token'] = None
                    with open(SESSION_FILE, 'w', encoding='utf-8') as f:
                        json.dump(data, f)
            except (OSError, ValueError):
                pass
            return _resp(200, [('Set-Cookie', 'ligrenok_session=; Path=/; Max-Age=0'),
                               ('Content-Type', 'application/json; charset=utf-8')],
                         json.dumps({'ok': True}).encode('utf-8'))
        if path == '/api/upload':
            if not _is_auth(hdrs):
                return _json_resp({'ok': False, 'error': 'unauthorized'}, 401)
            content_type = hdrs.get('content-type', '')
            if 'boundary=' not in content_type:
                return _json_resp({'ok': False, 'error': 'need multipart/form-data'}, 400)
            fields, fileblob, filename = _parse_multipart(content_type, body)
            if fileblob is None:
                return _json_resp({'ok': False, 'error': 'no file'}, 400)
            city_id = (fields.get('city') or '').strip()
            if not city_id:
                return _json_resp({'ok': False, 'error': 'city is required'}, 400)
            # безопасный id города
            city_id = ''.join(c for c in city_id if c.isalnum() or c in '_-').strip()
            if not city_id:
                return _json_resp({'ok': False, 'error': 'city invalid'}, 400)
            ext = os.path.splitext(filename or '')[1].lower()
            if ext not in ALLOWED_EXT:
                return _json_resp({'ok': False, 'error': 'неподдерживаемый формат'}, 400)
            city_dir = safe_join(PHOTOS_DIR, city_id)
            if not city_dir:
                return _json_resp({'ok': False, 'error': 'city invalid'}, 400)
            os.makedirs(city_dir, exist_ok=True)
            fname = 'photo_' + secrets.token_hex(8) + ext
            dest = os.path.join(city_dir, fname)
            with open(dest, 'wb') as f:
                f.write(fileblob)
            files = list_photos(city_id)
            with open(os.path.join(city_dir, 'manifest.json'), 'w', encoding='utf-8') as f:
                json.dump({'files': files}, f, ensure_ascii=False, indent=2)
            _git_push(city_id)
            return _json_resp({'ok': True, 'file': fname, 'city': city_id})
        return _resp(404, [('Content-Type', 'text/plain; charset=utf-8')], b'not found')

    return _resp(405, [('Content-Type', 'text/plain; charset=utf-8')], b'method not allowed')


# ---------- локальный запуск (BaseHTTPRequestHandler) ----------
class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _read_body(self):
        length = int(self.headers.get('Content-Length', 0) or 0)
        if length > 0:
            return self.rfile.read(length)
        return b''

    def _respond(self, status, headers, body):
        self.send_response(status)
        for k, v in headers:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        status, headers, body = _handle_request('GET', self.path, self.headers, b'')
        self._respond(status, headers, body)

    def do_POST(self):
        body = self._read_body()
        status, headers, body = _handle_request('POST', self.path, self.headers, body)
        self._respond(status, headers, body)


# ---------- WSGI (для PythonAnywhere) ----------
_REASON = {
    200: 'OK', 400: 'Bad Request', 401: 'Unauthorized', 404: 'Not Found', 405: 'Method Not Allowed',
}


def application(environ, start_response):
    method = environ.get('REQUEST_METHOD', 'GET')
    path = environ.get('PATH_INFO', '/') or '/'
    headers = []
    for k, v in environ.items():
        if k.startswith('HTTP_'):
            headers.append((k[5:].replace('_', '-').lower(), v))
    if environ.get('CONTENT_TYPE'):
        headers.append(('content-type', environ['CONTENT_TYPE']))
    if environ.get('CONTENT_LENGTH'):
        headers.append(('content-length', environ['CONTENT_LENGTH']))
    try:
        length = int(environ.get('CONTENT_LENGTH', 0) or 0)
    except ValueError:
        length = 0
    body = environ['wsgi.input'].read(length) if length else b''
    status, resp_headers, resp_body = _handle_request(method, path, headers, body)
    status_text = '{} {}'.format(status, _REASON.get(status, ''))
    start_response(status_text, resp_headers)
    return [resp_body]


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
