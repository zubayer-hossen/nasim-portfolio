# Nasim Uddin — Full-stack Portfolio & CMS

A deployable MERN portfolio with a React + Vite + Tailwind frontend and Express + MongoDB backend.
The public website and its content are driven by the API. Admin users can edit the site without coding.

## Stack
- Frontend: React (JavaScript), Vite, Tailwind CSS v4, Framer Motion, Three.js / React Three Fiber
- Backend: Node.js, Express, MongoDB / Mongoose, JWT, bcrypt
- Media: Cloudinary
- Contact email: Brevo transactional email API

## 1. Requirements
- Node.js 20+
- MongoDB Atlas (or local MongoDB)
- Cloudinary account
- Brevo account and API key

## 2. Install
Open two terminals:

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5001  
Admin: http://localhost:5173/admin

Before running the seed command, add these values to `server/.env` (use your own email and a strong password):

```env
SEED_ADMIN_NAME=Nasim Admin
SEED_ADMIN_EMAIL=your-admin-email@example.com
SEED_ADMIN_PASSWORD=use-a-unique-password-at-least-12-characters
```

Run `npm run seed` once. It creates the first admin only when the database has no admin account; running it again will not overwrite or reset credentials. There is no hard-coded default admin password. The same seed command also inserts starter portfolio content without overwriting existing content.

### Forgot password
The admin sign-in page has a **Forgot password?** flow. It sends a 6-digit recovery code to the admin email using Brevo. The code expires after 10 minutes. Configure `BREVO_SENDER_NAME`, `BREVO_SENDER_EMAIL`, and `BREVO_API_KEY` in the server environment, and verify the sender in Brevo. The admin email must be able to receive mail.

## 3. Environment
See `server/.env.example` and `client/.env.example`.
Never put server secrets in the frontend environment. Do not commit `.env`.

Required server variables:
- `MONGODB_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `BREVO_SENDER_NAME`
- `BREVO_SENDER_EMAIL`
- `BREVO_API_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Brevo uses its transactional email HTTP API. Verify the sender address in Brevo first.
Cloudinary uploads are performed by the backend using signed server credentials.

## 4. Deploy
### Backend — Render
1. Create a Web Service from this repository.
2. Set Root Directory to `server`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all server environment variables in Render.
6. Set `CLIENT_URL` to your deployed Vercel URL.
7. Set `NODE_ENV=production` and the three `SEED_ADMIN_*` variables in Render.
8. After the first deploy, open the Render Shell in the service and run `npm run seed` once. This creates the first admin and starter content. Do not run this with a weak password.

### Frontend — Vercel
1. Import the repository.
2. Set Root Directory to `client`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`
6. Redeploy after setting the environment variable.

Update the backend `CLIENT_URL` to the Vercel domain. For preview deployments, add allowed origins to `CLIENT_URL` as a comma-separated list.

## 5. CMS
Sign in at `/admin`. The dashboard supports editing:
- Site settings / branding
- Hero profile and CTA
- Carousel slides
- About content and stats
- Education
- Skills
- Projects
- Gallery
- Experience
- Achievements
- Testimonials
- Social links
- Contact messages

For a simple CMS workflow, each content area has a JSON editor. This keeps the admin flexible while still requiring no code changes to the website. Use valid JSON arrays/objects as shown in the placeholder examples. Upload media through the Media Upload panel and paste the returned URL into the relevant content item.

## Security notes
- Admin routes require a signed JWT.
- Passwords are hashed with bcrypt.
- Login is rate-limited.
- Helmet, CORS allow-list, and request size limits are enabled.
- Cloudinary and Brevo credentials stay on the server.
- Contact submissions are validated and rate-limited.
- No browser-only solution can prevent screenshots or external screen recording.

## Important
This is a strong production-oriented starter, but before public launch:
- Replace the starter bio, photos, academic dates, skills and social links with verified information from Nasim.
- Change the seeded admin password.
- Configure a real MongoDB Atlas database, Cloudinary account, and verified Brevo sender.
- Test contact email delivery and uploads on the deployed domains.

## 6. CMS save troubleshooting (important)

The Admin editor writes content to MongoDB through `PUT /api/content/:section` and then reads it back to verify the write. The editor displays the exact API base URL beside the CMS heading.

### Local development

Make sure `client/.env` contains exactly:

```env
VITE_API_URL=http://localhost:5001/api
```

If you previously used port `5000`, remove the old value or replace it with `5001`. Restart the Vite dev server after changing any `VITE_` environment variable. Start the backend separately from `server/` with `npm run dev`.

Open `http://localhost:5001/api/health` first. It should return JSON with `status: "ok"`. If this URL does not load, the backend is not running or the port is already in use.

### Production deployment

In Vercel → Project → Settings → Environment Variables, set:

```env
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

Redeploy the frontend after changing it. In Render, set `CLIENT_URL` to the exact deployed Vercel origin (for example `https://your-site.vercel.app`, without a trailing slash). Also confirm that the MongoDB Atlas database user has **readWrite** permission on the portfolio database and that Atlas Network Access allows the Render service to connect.

### What a successful save means

The Admin CMS shows **Saved and verified in the database** only after the API confirms the MongoDB write and a fresh read returns the exact saved JSON. If saving fails, the message now includes the backend/API error rather than showing a false success.
