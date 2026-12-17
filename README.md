# Галерея фотографий (альбомы и теги)
Лабораторная работа 8, вариант 11: галерея с альбомами и тегами. CRUD альбомов и фото, фильтрация по альбому/тегу, сортировка по дате добавления, пагинация, модальные окна и табы.

## Основные возможности
- CRUD альбомов (создать, переименовать, удалить каскадно)
- CRUD фото (добавить, просмотреть, редактировать, удалить)
- Фильтр по альбому, поиск по тегу, сортировка по дате
- Пагинация по 8 фото
- Табы "Галерея" и "Альбомы", модальные окна
- Адаптивная вёрстка

## Стек
**Сервер:** Node.js, Express.js  
**БД:** SQLite (better-sqlite3)  
**Фронтенд:** HTML5, CSS3, Vanilla JavaScript (ES6+)

## Маршруты
- GET	/api/albums	- список альбомов
- POST	/api/albums	- создать альбом
- PUT	/api/albums/:id	- переименовать альбом
- DELETE	/api/albums/:id -	удалить альбом
- GET	/api/photos -	список фото
- GET	/api/photos/:id -	одно фото
- POST	/api/photos -	добавить фото
- PUT	/api/photos/:id -	изменить фото
- DELETE	/api/photos/:id -	удалить фото

## ER-диаграмма в нотации баркера
<img width="580" height="204" alt="8 лаба" src="https://github.com/user-attachments/assets/42d2a1dc-0ded-4ae8-a66c-92271000b128" />

## Демонстрация работы
Первая страница
<img width="1077" height="795" alt="Screenshot_1" src="https://github.com/user-attachments/assets/5dde77b6-c776-46b7-8c80-c7db35486b65" />  
Вторая страница
<img width="1072" height="515" alt="Screenshot_2" src="https://github.com/user-attachments/assets/e9e98fb8-5410-4619-8b2d-3097cbec4b2c" />  
Использование фильтра и тегов
<img width="1076" height="516" alt="Screenshot_5" src="https://github.com/user-attachments/assets/caa9877c-deeb-41a2-81e8-82e7264fe8f7" />  
Использование сортировки
<img width="1079" height="786" alt="Screenshot_6" src="https://github.com/user-attachments/assets/4286fb5e-edcb-4996-863b-5869ee638f4f" />  
Страница с альбомами
<img width="1080" height="480" alt="Screenshot_3" src="https://github.com/user-attachments/assets/a2e050aa-e7f9-4a68-854a-ce197bf344ef" />  
Модальное окно добавления фото
<img width="1073" height="814" alt="Screenshot_4" src="https://github.com/user-attachments/assets/41dfb3ac-0950-4280-aa13-ea6b2d1ce967" />  

## Как запустить проект
1. Установите Node.js
2. Установите зависимости (пакеты):
   ```bash
   npm install
3. Запустите сервер:
   ```bash
   npm start
4. Откройте браузер и перейдите по адресу:
   http://localhost:8000

## Структура проекта
```
web-lab-8/
├── server.js              # Express + SQLite + маршруты
├── package.json
├── package-lock.json
└── public/
    ├── index.html
    ├── css/style.css
    └── js/
        ├── api.js         # fetch-обёртка (объект DB)
        ├── ui.js          # отображение (объект UI)
        └── app.js         # контроллер событий
