# Сервіс інвентаризації десертів

Лабораторна робота №7 з дисципліни «Веб програмування на стороні сервера».
Веб-сервіс на Express.js 5, PostgreSQL і Docker для обліку десертів: назва, опис і фото.

## Вимоги

- Docker Desktop (Docker Compose v2)
- Git

## Запуск

```bash
git clone https://github.com/Sheremetka/lab7-dessert-inventory.git
cd lab7-dessert-inventory
cp .env.sample .env
docker compose up --build
```

У файлі `.env` замініть `POSTGRES_PASSWORD` на власний пароль.

Після запуску сервер доступний за адресою `http://localhost:3000`.

## Аргументи командного рядка

| Параметр | Опис |
|---|---|
| `-H, --host <host>` | адреса сервера (обов'язковий) |
| `-p, --port <port>` | порт сервера (обов'язковий) |
| `-d, --dir <path>` | директорія для фото (обов'язковий) |

У контейнері значення беруться зі змінних `HOST`, `PORT` і `PHOTO_DIR` файлу `.env`.

## Зупинка

```bash
docker compose down
```

Дані в базі та фото зберігаються після перезапуску.
`docker compose down --volumes` видаляє базу даних.