## Запуск проекта

### Первый запуск

```
# 1. Скопировать окружение
cp .env.example .env

# 2. Отредактировать .env (секреты, пароли)

# 3. Собрать и запустить
docker compose build --no-cache
docker compose up -d
```

### Основыне ссылки:

| Сервис       | URL / адрес                    | Описание                   |
| ------------ | ------------------------------ | -------------------------- |
| API          | http://localhost:3000/api      | REST API endpoints         |
| Swagger      | http://localhost:3000/api-docs | API документация           |
| Health Check | http://localhost:3000/status   | Проверка работоспособности |
| PostgreSQL   | localhost:5432                 | База данных                |
| Debug Port   | localhost:9229                 | debugger                   |

### Полезные команды

```
# Запуск контейнеров
docker compose up -d

# Остановка контейнеров
docker compose down

# Остановка контейнеров + удаление данных MySQL
docker compose down -v

# Логи приложения
docker compose logs -f app

# ESLint
npm run lint

# Prettier
npm run format

# TypeScript проверка
npm run typecheck
```

## Миграции

```
# Генерация prisma schema
npm run prisma:generate

# Применить миграции
npm run prisma:migrate:dev

# Откатить миграцию
prisma:migrate:reset
```

## ERD схема

## Документации

### Swagger

`http://localhost:3000/api-docs`

### АПИ Маршруты

`http://localhost:3000/api`

### Основные библиотеки

- express - фреймворк
- routing-controllers - Декораторный роутинг, DI, авторизация
- typedi для Dependency Injection
- bcrypt Хеширование паролей
- joi Валидация env-переменных
- class-validator Валидация DTO
- winston Логирование
- swagger-ui-express Swagger UI
- helmet Безопасность заголовков
- compression Gzip-сжатие ответов
- express-rate-limit - Rate limiting
