# Sirat

Bilingual (English / Arabic) Islamic education app. The site is a React app, and a Node API stores content in MySQL.

## Local development

Requirements: Node.js 20+ and MySQL 8.

```sh
cp .env.example .env
npm ci
npm run db:setup
npm run dev
```

The site runs at http://localhost:8080 and the API at http://localhost:4000.

`npm run db:setup` creates the schema and loads starter content, including an admin user (`admin` / `admin123`). Run it only on a fresh database. Seeding again deletes existing content.

## Deploy

See [docs/DEPLOY-CONTABO-AAPANEL.md](docs/DEPLOY-CONTABO-AAPANEL.md) for Contabo with aaPanel.
