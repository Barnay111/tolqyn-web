# Tolqyn — кабинет организатора

Сайт на React + Vite: организаторы регистрируются, заполняют профиль организации и публикуют мероприятия,
администратор модерирует. Мобильное приложение Tolqyn показывает опубликованные события.

Бэкенд — [tolqyn-backend](https://github.com/Barnay111/tolqyn-backend).

## Локально

```bash
npm install
npm run dev        # http://localhost:5173, запросы /api уходят на http://localhost:8080 (см. vite.config.ts)
```

## Деплой (Vercel)

```bash
vercel deploy --prod --yes --project tolqyn
```

`vercel.json` пересылает `/api/*` и `/legal/*` на сервер с бэкендом. Сборка ~250 КБ (JS ~75 КБ в gzip).
`Dockerfile` + `nginx.conf` — вариант без Vercel, рядом с бэкендом в docker.
