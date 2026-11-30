# InventreXX — MERN Inventory & Warehouse Management

This source package connects the React client to the Express/Mongoose API. It includes role-based Admin/Staff workspaces, inventory and stock movements, warehouse transfers, task scheduling, GS1 identifier fields and lookup, barcode/QR camera lookup (where the browser supports `BarcodeDetector`), audit logs, low-stock/expiry alerts, OpenAI assistant integration, and TOTP-based Google Authenticator sign-in.

## Requirements
- Node.js **20.19+** (recommended Node 22 LTS) and npm
- MongoDB Atlas cluster (Atlas free/shared clusters are suitable for development)
- OpenAI API key for chatbot responses

## 1. MongoDB Atlas setup
1. Sign in at https://cloud.mongodb.com and create a project and cluster.
2. In **Database Access**, create a database user with a strong password and `readWrite` access to the `inventrexx` database. Do not use your Atlas account password.
3. In **Network Access**, add your current public IP. For a deployed backend, add the backend host's outbound IP range. Avoid `0.0.0.0/0` except for short, controlled testing.
4. Open **Connect → Drivers → Node.js**, copy the connection string, replace the username/password placeholders, and append `/inventrexx?retryWrites=true&w=majority`. URL-encode reserved characters in the database password (for example `@` becomes `%40`).

## 2. Configure and start the backend (Terminal 1)
From the extracted project root in PowerShell:

```powershell
cd server
Copy-Item .env.example .env
notepad .env
npm install
```

Set these values in `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/inventrexx?retryWrites=true&w=majority
JWT_SECRET=PASTE_A_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
JWT_EXPIRES_IN=1d
TOTP_ENCRYPTION_KEY=PASTE_A_DIFFERENT_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
OPENAI_MODEL=gpt-4o-mini
```

Generate strong secrets in PowerShell (run twice and use different values):

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Create the first admin and default warehouse (each command connects to Atlas):

```powershell
npm run seed:admin
npm run seed:warehouse
npm run dev
```

The admin seed script prompts for name, email and password. Passwords are hashed with bcrypt. The default warehouse uses code `MAIN`.

Backend health check: http://localhost:5000/api/health

## 3. Configure and start the frontend (Terminal 2)
Open a second terminal at the project root:

```powershell
cd client
Copy-Item .env.example .env
notepad .env
npm install --include=optional
npm run dev
```

`client/.env` should contain:

```env
VITE_API_URL=http://localhost:5000/api
```

Open http://localhost:5173 and sign in with the admin credentials created in step 2. Create staff accounts from **Team**.

## 4. Enable Google Authenticator
1. Sign in and open **Security**.
2. Select **Set up Google Authenticator**.
3. In Google Authenticator, choose **Enter a setup key** (manual entry).
4. Account name: `InventreXX` (or the displayed account label); key: the manual setup key shown by the app; type: time-based.
5. Enter the six-digit code to verify and enable 2FA.
6. Next login requires password and the current six-digit authenticator code.

The TOTP secret is encrypted at rest using `TOTP_ENCRYPTION_KEY`. Keep that key safe: rotating it without re-encrypting stored secrets will make existing 2FA secrets unreadable. Recovery codes are not included in this build.

## 5. Main functions
- **Admin:** create/edit/archive products, add warehouses, stock IN/OUT/adjustment, transfer stock, create/assign tasks, manage users, view audit logs and reports.
- **Staff:** view catalogue and stock, record stock OUT, scan/lookup products, update assigned tasks, and use the AI assistant.
- **Inventory:** opening quantities create an opening-stock movement. Stock movements are recorded with user, date, warehouse and type.
- **Alerts:** dashboard and reports calculate low-stock and products expiring within 30 days from MongoDB records.
- **OpenAI assistant:** sends a bounded recent chat history plus a read-only inventory summary to OpenAI. It cannot perform database mutations.
- **GS1:** product records can store GTIN, barcode, lot/batch, serial and expiry. Lookup parses common GS1 AIs `(01)`, `(17)`, `(10)`, `(21)`; it is not a complete GS1 standards certification/parser.

## 6. Tests and build
Backend syntax checks and GS1 parser tests are included:

```powershell
cd server
npm test
```

Frontend production build:

```powershell
cd client
npm run build
```

Camera access requires localhost or HTTPS. Native browser barcode format support varies; manual barcode/SKU lookup is provided as a fallback.

## 7. MongoDB notes
- Stock IN/OUT and warehouse transfer use MongoDB transactions. MongoDB Atlas supports transactions on replica-set deployments. A standalone local MongoDB server may not.
- Do not delete or rename collections manually after the app is in use. Back up the Atlas database before schema/index changes.
- Existing product `sku` is globally unique. Warehouse transfer creates a destination-specific SKU and records the original SKU in `sourceSku`.

## 8. Deployment
Deploy `server/` to a Node host (Render, Railway, or similar) and `client/` to Vercel/Netlify. Set backend environment variables on the host; never commit `.env`. Set `CLIENT_URL` to the deployed frontend origin and frontend `VITE_API_URL` to the deployed backend `/api` URL. Use HTTPS, restrict Atlas Network Access, configure backups, monitor logs, and rotate credentials if any were ever committed or shared.

## Known production hardening still required
This package is an integrated development release, not a certified production deployment. Before handling real warehouse operations, add and test recovery codes, password reset/email verification, formal automated integration tests against a staging Atlas replica set, a complete GS1-128/GS1 DataMatrix scanner compatibility matrix, backup/restore drills, and external monitoring. No real Atlas or OpenAI credentials are included.
