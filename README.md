# StudentPass

Единая платформа студенческих скидок на профессиональный софт и AI-сервисы.

Репозиторий: [github.com/NomosNet/studentp2](https://github.com/NomosNet/studentp2)

- **frontend** — Vue 3 + Vite
- **backend** — ASP.NET Core (ApiGateway, ServiceUsers, ServiceNotify), PostgreSQL, Redis, RabbitMQ

## Быстрый старт

### 1. Бэкенд

Нужен Docker Desktop.

```bash
cd backend
copy .env.example .env
docker compose up --build -d
```

- Gateway: http://localhost
- Swagger: http://localhost:8001/swagger
- RabbitMQ UI: http://localhost:15672 (`guest` / `guest`)

Подробнее: [backend/README.md](backend/README.md).

### 2. Фронтенд

```bash
cd frontend
npm install
npm run dev
```

Сайт: http://localhost:5173  
API в dev: `VITE_API_BASE_URL=http://localhost` (см. `frontend/.env.example`).

Подробнее: [frontend/README.md](frontend/README.md).

## Деплой на VDS

Нужны Ubuntu, Docker и Docker Compose 2.24+ (для `ports: !override` в prod-файле). Сайт и API открываются с одного адреса: nginx отдаёт фронт и проксирует `/api/` на gateway. Postgres, Redis, RabbitMQ и Swagger снаружи не публикуются. Код на почту уходит при регистрации и входе, если в `backend/.env` задан SMTP. Учебные аккаунты `admin`, `partner` и `manager` входят без письма.

```bash
sudo apt update
sudo apt install -y git docker.io docker-compose-v2
sudo usermod -aG docker $USER
# перелогиньтесь, чтобы группа docker применилась

git clone https://github.com/NomosNet/studentp2.git
cd studentp2/backend
cp .env.example .env
```

В `backend/.env` замените `POSTGRES_PASSWORD` и `JWT_SECRET_KEY` (длинная случайная строка, не короче 32 символов). Для писем с кодом заполните `SMTP_*`. `MAILTRAP_API_TOKEN` оставьте пустым, иначе письма уйдут в Mailtrap, а не через SMTP. Файл не коммитится: на сервере его правят один раз, пуш в `main` его не затирает.

Откройте порт 80 в файрволе и у хостера. Затем:

```bash
cd backend
docker compose -f docker-compose.yml -f docker-compose.vds.yml up --build -d
```

Сайт на VDS: `https://student-pass.ru`. Caddy сам получает сертификат Let's Encrypt. Локальный `docker compose up` этот файл не использует: gateway по-прежнему на порту 80, Swagger на `8001`.

Перед первым запуском с доменом направьте `student-pass.ru` на IP сервера (A-запись) и откройте порт 443:

```bash
sudo ufw allow 443/tcp
```

Сборка `ServiceNotify` качает пакет Mailtrap из GitHub Packages. В `backend/.env` на сервере заполните `GITHUB_USERNAME` и `GITHUB_PAT` (scope `read:packages`), иначе `docker compose up --build` остановится на этом образе. Туда же запишите SMTP: без него код остаётся только в логе `studentpass-notify`.

### CI/CD

Дальше сайт обновляется сам. Проверка сборки (фронт, ApiGateway, ServiceUsers) идёт на каждый push и pull request в `develop` и `main`. Выкладка на VDS — только push в `main` и ручной запуск workflow **Deploy**. Ветка `develop` на сервер не выкладывается: чтобы опубликовать работу, влейте её в `main`.

Один раз на сервере, пользователь с доступом к Docker (не обязательно root):

```bash
sudo mkdir -p /opt/studentpass
sudo chown "$USER":"$USER" /opt/studentpass
git clone https://github.com/NomosNet/studentp2.git /opt/studentpass
cd /opt/studentpass/backend
cp .env.example .env
# пароль Postgres, JWT_SECRET_KEY, GITHUB_USERNAME, GITHUB_PAT
```

Ключ для GitHub Actions, на своём компьютере:

```bash
ssh-keygen -t ed25519 -f studentpass-deploy -C "github-actions"
```

Публичную часть (`studentpass-deploy.pub`) добавьте в `~/.ssh/authorized_keys` этого пользователя на VDS. Приватный файл `studentpass-deploy` целиком — в секрет репозитория, пароль от сервера в GitHub не кладётся.

Секреты репозитория (Settings → Secrets and variables → Actions):

| Секрет | Значение |
|---|---|
| `VDS_HOST` | IP или домен сервера |
| `VDS_USER` | SSH-пользователь, который владеет `/opt/studentpass` и входит в группу `docker` |
| `VDS_SSH_KEY` | Приватный ключ целиком, вместе со строками `BEGIN` и `END` |
| `VDS_SSH_PORT` | Необязательно. Если пусто, используется `22` |
| `GITHUB_USERNAME` | Необязательно, только чтобы CI собирал `ServiceNotify` |
| `GITHUB_PAT` | Необязательно, PAT со scope `read:packages` для CI |

После того как секреты заданы и каталог `/opt/studentpass` уже склонирован, пуш в `main` запускает на сервере `deploy/vds-update.sh`: `git reset` на `origin/main` и `docker compose up --build -d`. Файл `backend/.env` в git не входит и при обновлении не затирается.

## SMTP для регистрации и авторизации

Код на почту включён. При регистрации пользователь нажимает «Получить код на почту» и вводит 6 цифр. При входе обычный пользователь сначала указывает пароль, затем код из нового письма. Сессия появляется только после верного кода.

**Чтобы письмо ушло, задайте SMTP.** Если задан `MAILTRAP_API_TOKEN`, он перехватывает отправку и SMTP не используется. Без обоих вариантов код пишется только в лог контейнера `studentpass-notify`.

Сервис кладёт письмо в очередь, `ServiceNotify` отправляет его. Для почты на хостинге Рег.ру сервер `mail.hosting.reg.ru`, порт `587` (STARTTLS). Логин — полный адрес ящика.

Скопируйте `backend/.env.example` в `backend/.env` и заполните:

```env
SMTP_SERVER=mail.hosting.reg.ru
SMTP_PORT=587
SMTP_LOGIN=noreply@student-pass.ru
SMTP_PASSWORD=your-mailbox-password
MAILTRAP_API_TOKEN=
GITHUB_USERNAME=
GITHUB_PAT=
```

| Переменная | Назначение |
|---|---|
| `SMTP_SERVER` | Адрес SMTP-сервера. Для Рег.ру: `mail.hosting.reg.ru` |
| `SMTP_PORT` | `587` (STARTTLS). Порт 465 этот сервис не использует |
| `SMTP_LOGIN` | Почта, с которой отправляются коды. Она же адрес отправителя |
| `SMTP_PASSWORD` | Пароль этого ящика |
| `MAILTRAP_API_TOKEN` | Если задан, SMTP не используется. Для Рег.ру оставьте пустым |
| `GITHUB_USERNAME` | GitHub-логин, нужен только чтобы скачать пакет `Mailtrap` при сборке |
| `GITHUB_PAT` | GitHub PAT со scope `read:packages`, нужен только при сборке |

После изменения `.env` перезапустите контейнеры:

```bash
cd backend
docker compose up -d
```

На сервере те же строки должны быть в `/opt/studentpass/backend/.env`. Пуш в `main` этот файл не перезаписывает. Если правили его после последнего деплоя, на VDS выполните `docker compose -f docker-compose.yml -f docker-compose.vds.yml up -d` из каталога `backend`.

На сайте: «Регистрация» → «Получить код на почту». Для входа уже созданным аккаунтом код приходит после верного пароля. Если письма нет:

```bash
docker logs studentpass-notify
```

Демо без почты:

- админ: `admin` / `admin`
- партнёр: `partner` / `partner`
- менеджер: `manager` / `manager`
