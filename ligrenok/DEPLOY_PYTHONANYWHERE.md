ПУБЛИКАЦИЯ ПОРТАЛА «ЛИГРЕНОК» НА PYTHONANYWHERE (бесплатно)
============================================================

ПОРТАЛ:  github_pages/ligrenok/
- index.html   — карта мира с городами, галерея, ПКМ-меню, вход
- app.js       — логика (карта, точки, превью, галерея, загрузка фото)
- vendor/      — локальный Leaflet
- data/cities.json  — 194 города с координатами
- data/photos/      — фото по городам (папка <city_id>, внутри manifest.json)
- server.py    — бэкенд: раздача статики + авторизация + POST /api/upload

ВАЖНО: это НЕ статичный сайт, а Python-бэкенд, поэтому он загружается
на PythonAnywhere и запускается через WSGI. Статический хостинг
(GitHub Pages / Netlify / Vercel) НЕ принимает загрузку фото —
на него публикуется только статика (см. пункт про GitHub ниже).

---
ШАГ 1. Регистрация
  Откройте https://www.pythonanywhere.com/ и зарегистрируйтесь
  (бесплатный тариф „Beginner“).
  Запомните ваш username — он будет в адресе сайта:  <username>.pythonanywhere.com

---
ШАГ 2. Загрузка файлов (Web-интерфейс, панель «Files»)
  Директория по умолчанию:  /home/<username>/
  В панели Files (https://www.pythonanywhere.com/user/<username>/files/) создайте
  каталог  project  (полный путь /home/<username>/project).

  Загрузите туда содержимое папки  github_pages/ligrenok/  (index.html, app.js,
  server.py, vendor/, data/). Проще всего: положить файлы в одну папку
  /home/<username>/project/ligrenok/  и загрузить их по одному через Files,
  либо открыть Bash console и собрать/распаковать.

  Итоговая структура на сервере:

      /home/<username>/project/
        ligrenok/
          index.html
          app.js
          server.py
          vendor/     (leaflet.js, leaflet.css, marker-иконки)
          data/
            cities.json
            photos/<city_id>/
              photo_*.jpg   (загруженные фото)
              manifest.json

---
ШАГ 3. Создание Web-приложения (WSGI)
  В панели «Web» (https://www.pythonanywhere.com/user/<username>/webapps/):
   1. «Add a new web app» -> «Next» -> «Manual configuration» -> выберите
      последнюю версию Python (например 3.10+).
   2. Появится страница вашего приложения. Найдите раздел
      «Code» -> «WSGI configuration file» (обычно /var/www/<username>_pythonanywhere_com_wsgi.py).
   3. Откройте его (кнопка «Edit») и ЗАМЕНИТЕ содержимое на:

      import os
      import sys

      # корень проекта
      sys.path.insert(0, '/home/<username>/project/ligrenok')

      from server import application

      os.chdir('/home/<username>/project/ligrenok')

   4. Сохраните файл.

  server.py уже содержит WSGI-функцию application(environ, start_response),
  поэтому ничего дополнительно писать не нужно.

---
ШАГ 4. Перезапуск приложения
  На странице Web-приложения нажмите «Reload» (кнопка Reload в верхней части
  или «Reload <username>.pythonanywhere.com»).

---
ШАГ 5. Проверка
  Откройте в браузере:  https://<username>.pythonanywhere.com/
  Должна открыться карта мира с городами.
  Проверьте также:
    - https://<username>.pythonanywhere.com/api/cities   -> JSON со списком городов
    - https://<username>.pythonanywhere.com/data/cities.json -> статический JSON

  ВХОД АДМИНИСТРАТОРА: логин  avd5  пароль  57945
  (пароль хранится как SHA-256 хэш в server.py; при желании переопределить
   через переменные окружения LIGRENOK_ADMIN_USER / LIGRENOK_ADMIN_PASS_SHA256).

  ЗАГРУЗКА ФОТО: на карте ПКМ по условному знаку города -> «Загрузить фотографию»
  (только после входа админа). Файл сохраняется в data/photos/<city_id>/.

---
ВАЖНЫЕ ОСОБЕННОСТИ PYTHONANYWHERE
 1. Запись файлов: бесплатный тариф PythonAnywhere разрешает запись только
    в /home/<username>/. Поэтому каталог data/ и файл session.json должны
    находиться в /home/<username>/project/ligrenok/data/ — это правильно.

 2. Сессия: server.py пишет data/session.json при входе админа;
    cookie ligrenok_session проверяется на авторизованность при загрузке.
    Не публикуйте data/session.json в Git (уже добавлен в .gitignore).

 3. Авто-push в GitHub: в server.py зарезервирована переменная окружения
    LIGRENOK_GITHUB_REPO. На PythonAnywhere git-доступа к вашему репозиторию
    обычно нет, поэтому фото хранятся и отдаются только с PythonAnywhere.
    GitHub (avd5-beep/avd5) используется как статическая/отладочная площадка.

 4. Если после «Reload» появляется ошибка 500 — откройте в панели Web
    вкладку „Error log“ и посмотрите текст. Чаще всего: неверный путь
    к /home/<username>/project/ligrenok или незагруженный vendor/.

---
ГИТХАБ (СТАТИКА / ОТЛАДКА)
  Статическая часть уже опубликована в репозитории  avd5-beep/avd5
  и доступна по адресу:
      https://avd5-beep.github.io/avd5/ligrenok/
  Там работают карта, точки городов, превью и галерея; загрузка фото
  недоступна (GitHub Pages не выполняет Python) — для неё нужен PythonAnywhere.

---
ЧЕК-ЛИСТ ПОДКЛЮЧЕНИЯ
  [ ] Шаг 1: зарегистрировались, знаете username
  [ ] Шаг 2: загрузили ligrenok/ в /home/<username>/project/ligrenok
  [ ] Шаг 3: WSGI-файл указывает на /home/<username>/project/ligrenok и импортирует server.application
  [ ] Шаг 4: Reload приложения
  [ ] Шаг 5: https://<username>.pythonanywhere.com/ открывается; вход avd5/57945;
             ПКМ по городу -> загрузка фото работает
