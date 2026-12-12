# Deploy Sirat on a Contabo server with aaPanel

Sirat is two processes behind one domain:

- The **website** is a Vite/React app. `npm run build` writes static files to `dist/`. Nginx serves those files.
- The **API** is Node.js (`server/index.js`) on port **4000**. It uses MySQL and writes share images to `server/uploads/`.

The browser calls `/api` on the same domain. Nginx forwards `/api`, `/uploads`, and `/share` to the API. Do not publish port 4000 or MySQL port 3306 on the internet.

Leave `VITE_API_URL` unset. The production build then uses `/api` on the same host.

## What you need

- A Contabo VPS with **Ubuntu 22.04 or 24.04**
- A domain whose **A record** points at the VPS public IP
- SSH access as `root` (password or key from the Contabo welcome email)

Node.js **20** is enough. The API uses Express 5, which requires Node 18 or newer.

## 1. Open the right ports

In the Contabo customer panel, if a firewall is enabled for this VPS, allow:

| Port | Use |
| --- | --- |
| 22 | SSH |
| 80 | HTTP (also used by Let's Encrypt) |
| 443 | HTTPS |
| aaPanel port | Printed at the end of the aaPanel install (often `7800`) |

Do **not** open `3306` or `4000`.

## 2. Install aaPanel

SSH into the server:

```bash
ssh root@YOUR_SERVER_IP
```

Update packages, then install aaPanel. Use the current English installer from [aapanel.com](https://www.aapanel.com/new/download.html) if the command below has changed:

```bash
apt update && apt upgrade -y
URL=https://www.aapanel.com/script/install_7.0_en.sh
curl -ksSO "$URL"
bash install_7.0_en.sh aapanel
```

The installer prints a panel URL, username, and password. Save them. Example:

```text
https://YOUR_SERVER_IP:7800/random-path
```

Open that URL in a browser and log in. On first login, install the recommended stack when asked, or install these from **App Store**:

- **Nginx**
- **MySQL 8.0** (or the MySQL version the store offers)
- **Node.js version manager** — install **Node 20**
- **PM2 manager**

You do not need PHP for this project.

In aaPanel go to **Security** (or **Firewall**) and allow the same ports as above: `22`, `80`, `443`, and the panel port.

## 3. Put the project on the server

Pick a directory. This guide uses `/www/wwwroot/sirat` and the domain `example.com`. Replace both with your real path and domain.

### Option A — upload a zip

On your computer, zip the project **without** `node_modules`, `dist`, and `.env`.

In aaPanel open **Files**, go to `/www/wwwroot`, upload the zip, and extract it so the files land in `/www/wwwroot/sirat` (`package.json` and the `server` folder must be directly inside that folder).

### Option B — git

In the aaPanel terminal, or over SSH:

```bash
cd /www/wwwroot
git clone YOUR_REPO_URL sirat
cd sirat
```

## 4. Install Node dependencies and build the site

In the aaPanel terminal:

```bash
cd /www/wwwroot/sirat
node -v
npm -v
```

`node -v` should show v20.x. If `node` is not found, open **App Store → Node.js version manager**, install Node 20, and set it as the default. You may need to open a new terminal afterward.

```bash
cd /www/wwwroot/sirat
npm ci
npm run build
```

`npm run build` creates `/www/wwwroot/sirat/dist`. If the build is killed on a very small VPS, add swap and run it again:

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
```

## 5. Create the MySQL database

`server/schema.sql` always creates and uses a database named **`sirat`**. Keep that name. The schema uses `utf8mb4`, which is required for Arabic text.

1. In aaPanel open **Databases → Add database**.
2. Database name: `sirat`
3. Username: `sirat` (or another name you choose)
4. Password: a long random password
5. Access: **localhost**
6. Encoding: `utf8mb4`

Copy the **MySQL root password** from **Databases → Root password**. The first migration runs `CREATE DATABASE`, so it needs the root account. The running API should use the dedicated `sirat` user afterward.

## 6. Create the environment file

On the server:

```bash
cd /www/wwwroot/sirat
cp .env.example .env
nano .env
```

First, use the **root** account so migration can create the database:

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=PASTE_AAPANEL_MYSQL_ROOT_PASSWORD
MYSQL_DATABASE=sirat

PORT=4000
JWT_SECRET=paste-a-long-random-string-here
PUBLIC_URL=https://example.com
```

`JWT_SECRET` signs admin login tokens. Use a long random value and do not reuse the example from `.env.example`.

`PUBLIC_URL` is the public site URL with no trailing slash. Share links (`/share/...`) are built from it.

Apply the schema and load the starter content **once**:

```bash
cd /www/wwwroot/sirat
npm run db:setup
```

You should see the schema apply and a line like `Admin login → username: admin | password: admin123`.

Then edit `.env` again and switch the API to the dedicated user:

```env
MYSQL_USER=sirat
MYSQL_PASSWORD=THE_DEDICATED_USER_PASSWORD
```

`npm run db:setup` runs the seed, and the seed **deletes existing content** and resets the admin password to `admin123`. Run it only on the first install. Later updates should use `npm run migrate` when the schema changes, and should not run `npm run seed`.

Check the database:

```bash
cd /www/wwwroot/sirat
node server/index.js
```

Stop it with Ctrl+C after you see `Sirat API running on http://localhost:4000`. If it exits with a MySQL error, the user, password, or database name in `.env` does not match aaPanel.

## 7. Keep the API running with PM2

Still in `/www/wwwroot/sirat`:

```bash
pm2 start server/index.js --name sirat-api
pm2 save
pm2 startup
```

Run the command `pm2 startup` prints, then run `pm2 save` again. That starts the API after a reboot.

Useful checks:

```bash
pm2 status
pm2 logs sirat-api --lines 50
curl http://127.0.0.1:4000/api/health
```

A healthy API returns `{"ok":true,"service":"sirat-api","database":"mysql"}`.

You can also add the process in **App Store → PM2 manager**:

- Project path: `/www/wwwroot/sirat`
- Startup file: `server/index.js`
- Name: `sirat-api`

Turn on boot startup in that screen if you use the panel instead of the commands above.

The API must be able to write `server/uploads`. If PM2 runs as `www`:

```bash
chown -R www:www /www/wwwroot/sirat
```

## 8. Add the site in aaPanel

1. Open **Website → Add site**.
2. Domain: `example.com` (add `www.example.com` too if you use it).
3. You do not need a database or PHP for this site. The MySQL database was created in step 5.
4. After the site exists, open it → **Site directory** (or **Root directory**) and set the running directory to:

```text
/www/wwwroot/sirat/dist
```

5. Open **Conf** / **Config file** for that site.

Set `root` to the `dist` folder. Remove any `include ... enable-php ...` line.

**Also delete aaPanel's default static-file blocks** — the ones that look like `location ~ .*\.(gif|jpg|jpeg|png|bmp|swf)$ { expires 30d; ... }` and `location ~ .*\.(js|css)?$ { ... }`. Nginx gives regex locations priority over plain prefixes, so those blocks catch `/uploads/*.png` and look for the file in `dist/`, which returns 404. The `^~` prefixes below also stop that from happening.

Inside the `server { ... }` block, set the upload limit and forward API paths to Node. `proxy_pass` must **not** have a trailing slash or a path, or Nginx will strip `/api` and the API will 404.

```nginx
client_max_body_size 8m;
server_tokens off;

# Security headers for every response from this site.
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(self)" always;

# ^~ = no regex location may override these.
location ^~ /api/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;
}

location ^~ /uploads/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;
}

location ^~ /share/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;
}

# Hashed build files never change: cache them for a year.
location ^~ /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header X-Content-Type-Options "nosniff" always;
    try_files $uri =404;
}

# The service worker and manifest must always be re-checked.
location = /sw.js {
    add_header Cache-Control "no-cache";
    try_files $uri =404;
}
location = /manifest.webmanifest {
    default_type application/manifest+json;
    add_header Cache-Control "no-cache";
    try_files $uri =404;
}

# The old forum address now points at the private notes page.
location = /forum { return 301 /notes; }

# Routes with a path parameter, and the admin, use the app shell.
location ^~ /kids/  { try_files $uri $uri/index.html /app.html; }
location ^~ /quran/ { try_files $uri $uri/index.html /app.html; }
location ^~ /admin  { try_files $uri $uri/index.html /app.html; }

# Every other page is pre-rendered at build time (dist/<route>/index.html).
# Anything else is a real 404: the app still renders its not-found page.
location / {
    add_header Cache-Control "no-cache";
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    try_files $uri $uri/index.html =404;
}
error_page 404 /404.html;
```

`npm run build` writes one HTML file per page (each with its own title and description), `app.html`, `404.html`, `sitemap.xml` and `robots.txt`. A page added to `src/App.tsx` must also be added to `src/lib/routeMeta.ts`, or it will 404 on a direct visit. `client_max_body_size 8m` leaves room above the API's 2 MB share-image limit (the default Nginx limit is 1 MB).

Set `PUBLIC_URL` in `.env` before building: the sitemap, canonical links and share links use it.

Save, then test and reload Nginx:

```bash
nginx -t && nginx -s reload
```

Or use **Website → example.com → Service → Reload** in the panel.

## 9. Turn on HTTPS

1. Confirm the domain's A record points at this server (`ping example.com`).
2. Open **Website → example.com → SSL**.
3. Choose **Let's Encrypt**, select the domain, and apply.
4. Turn on **Force HTTPS**.

After the certificate is installed, confirm `.env` contains:

```env
PUBLIC_URL=https://example.com
```

Restart the API so share links use HTTPS:

```bash
pm2 restart sirat-api
```

## 10. Check the live site

- `https://example.com` loads the Sirat home page.
- Refresh a client route such as `https://example.com/quran`. It should stay on the app, not show a Nginx 404.
- `https://example.com/api/health` returns `"ok": true`.
- `https://example.com/admin` opens the login page.

The seeded admin account is:

- Username: `admin`
- Password: `admin123`

Change that password immediately. There is no password screen in the admin UI. From `/www/wwwroot/sirat` on the server:

```bash
node --input-type=module -e "
import bcrypt from 'bcryptjs';
import { upsertAdmin, closePool } from './server/db.js';
const hash = await bcrypt.hash('YOUR_NEW_PASSWORD', 10);
await upsertAdmin('admin', hash);
await closePool();
console.log('admin password updated');
"
```

Replace `YOUR_NEW_PASSWORD` before you run it.

## Updating the site later

On the server:

```bash
cd /www/wwwroot/sirat
git pull
npm ci
npm run build
pm2 restart sirat-api
```

If you uploaded a zip instead of using git, upload the new files (still without `node_modules` and without overwriting `.env`), then run `npm ci`, `npm run build`, and `pm2 restart sirat-api`.

Run `npm run migrate` only when `server/schema.sql` changed. Do not run `npm run seed` or `npm run db:setup` on a site that already has content.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Panel URL does not open | Contabo firewall and aaPanel firewall both allow the panel port. The path in the URL is required. |
| `npm run build` or `node` not found | Node 20 is installed in the Node.js version manager and the terminal was reopened. |
| `db:setup` says Access denied or CREATE command denied | `.env` is using the MySQL **root** password from the Databases page for this step. |
| API log says `ECONNREFUSED` or `ER_ACCESS_DENIED` | MySQL is running. `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE=sirat` match the database you created. Then `pm2 restart sirat-api`. |
| Homepage works, `/api/health` is 404 | The proxy locations are in the site config and `proxy_pass` is exactly `http://127.0.0.1:4000` with no path. `pm2 status` shows `sirat-api` online. |
| Refreshing `/quran` or `/admin` returns 404 | `root` is `.../sirat/dist`, `npm run build` finished (so `dist/quran/index.html` and `dist/app.html` exist), and the `location` blocks match step 8. |
| Shared ayah images 404 | aaPanel's default `location ~ .*\.(gif|jpg|jpeg|png...)$` block is still in the site config. Delete it, or make sure `/uploads/` uses `location ^~`. |
| Share or upload fails with 413 | `client_max_body_size 8m;` is inside the server block, then Nginx was reloaded. |
| Share image URL uses `http://127.0.0.1:4000` | `PUBLIC_URL=https://example.com` is set and `pm2 restart sirat-api` was run. The proxy sends `X-Forwarded-Proto` and `X-Forwarded-Host`. |
| Arabic text is stored as `?` | The database encoding is `utf8mb4`. Recreate `sirat` with that encoding only if it is still empty, then run `npm run db:setup` again. |
