# TaskPro API

Backend for the TaskPro board app: users, boards, columns and cards.

- Live API: set after deploy
- Swagger docs: `/api-docs`

## Run locally

```
npm install
cp .env.template .env   # fill in the values
npm run dev
```

## Environment variables

See `.env.template`. `MONGODB_URL` and `JWT_SECRET` are required. Cloudinary
variables are needed for avatars, SMTP variables for the help e-mail.

## Main endpoints

| Method | Path | Description |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | Auth |
| GET | /api/users/current | Current user |
| PATCH | /api/users/profile, /theme, /avatar | Profile, theme, avatar |
| POST | /api/users/help | Help request |
| GET/POST | /api/boards | Boards |
| GET/PATCH/DELETE | /api/boards/:id | One board with columns and cards |
| POST | /api/boards/:boardId/columns | Add column |
| PATCH/DELETE | /api/columns/:id | Edit, delete column |
| POST | /api/columns/:columnId/cards | Add card |
| PATCH/DELETE | /api/cards/:id | Edit, delete card |
| PATCH | /api/cards/:id/move | Move card to another column |

## Live
- API: https://goit-taskpro-backend.onrender.com
- Swagger docs: https://goit-taskpro-backend.onrender.com/api-docs
- Frontend: https://nnesrineekinci.github.io/goit-taskpro-frontend/

The API runs on the free Render plan, so the first request after a pause can take up to a minute.
