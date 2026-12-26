# Friendlies — Sprint 5

A creative collaboration platform with separate user and administrator experiences.

## Account roles

Friendlies has exactly two account roles: `user` and `admin`. Creative project roles such as editor, writer or producer are project-specific collaborator roles, not account roles.

## Local setup

1. Create a PostgreSQL database and configure `backend/.env` (use the existing database settings from your local setup):

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=friendlies
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
PORT=8000
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=admin123
```

2. Install and start the backend:

```bash
cd backend
npm install
npm run dev
```

3. Install and start the frontend in another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Administrator access

Open `http://localhost:5173/admin/login`.

- Email: `admin@gmail.com`
- Password: `admin123`

The development seed account is initialized on backend startup. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before deploying. Change the default development password before exposing the application to the internet. The seed currently enforces the configured account's admin role and password on startup.

## User access

- User login: `/login`
- Register: `/register` (a JPG, PNG or WebP profile image is required; maximum 3 MB)
- Discover projects and apply for open roles.
- Create, edit and delete projects you own.
- Submit a report against a project.
- Update your profile name or profile image through `PATCH /api/auth/profile`.

## Administrator capabilities

- Platform overview and registration activity.
- Search members, suspend/reactivate accounts and delete non-admin accounts.
- View, edit and remove all project listings.
- Review and resolve member-submitted project reports.
- Access to administrator endpoints is protected by backend authentication and role checks; hiding the admin UI alone is not used as security.

## File uploads

Profile images are accepted as base64 data URLs by the registration and profile endpoints, validated as JPG/PNG/WebP, limited to 3 MB, stored under `backend/uploads`, and served from `/uploads`. Do not commit the uploads folder or production secrets.

## API testing

Import `Postman/Friendlies-Sprint5.postman_collection.json` into Postman. Log in first to establish the cookie session. The collection includes user and admin routes; admin requests should return `403` when called as a normal user.

## Notes

- The database is initialized when the backend starts. Existing projects and users are retained; new columns and moderation tables are added if missing.
- Legacy seed projects may have no owner. Administrators can still manage them; users can only edit/delete projects whose `owner_id` matches their account.
- Update the Sprint 5 board in the campus portal separately; this repository does not have access to that portal.
