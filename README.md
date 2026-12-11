# ELEVATE-SDE-Task-2 — CredVault

Certificate Issuing & Verification Platform frontend prototype built for the ELEVATE SDE Internship Task 2.

## Features
- Home page with navigation to citizen services
- Certificate request form with validation and generated Application ID
- Application tracking by Application ID
- Public certificate verification by Certificate ID
- Demo admin login (`admin` / `admin`)
- Admin application table with Issue and Reject actions
- Admin certificate table with Revoke action
- LocalStorage persistence (no backend/database required)
- Responsive layout for desktop and mobile

## Tech stack
React, Vite, React Router, CSS, Lucide React, browser LocalStorage.

## Run locally
1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Open Terminal and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite (usually http://localhost:5173).

## Demo data
- Application IDs: `APP-0001`, `APP-0002`, `APP-0003`
- Certificate ID: `CERT-0001`
- Admin username: `admin`
- Admin password: `admin`

## Screenshots
After running the project, take screenshots of all seven routes and add them here:
- Home `/`
- Request `/request`
- Track `/track`
- Verify `/verify`
- Admin Login `/admin/login`
- Applications `/admin/applications`
- Certificates `/admin/certificates`

## Important
This is a frontend-only internship prototype. Demo records are stored in the current browser's LocalStorage. The admin credentials are intentionally simple because the task specifies a demo login; do not use this authentication approach for a real production system.
