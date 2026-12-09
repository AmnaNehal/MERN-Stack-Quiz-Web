# Deploy the MERN quiz on Vercel

Keep the existing Vercel frontend project so the CV URL stays the same. Create a second Vercel project for Express.

1. Rotate the previously exposed MongoDB Atlas database user password. Use a fresh JWT secret, which you can generate locally with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Current login tokens will expire after the secret changes.
2. Copy the updated source into the existing GitHub repo, preserving the frontend and backend folder names. Commit and push. If the existing repo tracks dependencies, remove them from the Git index with `git rm -r --cached --ignore-unmatch backend/node_modules frontend/node_modules`. The ZIP includes a root ignore file.
3. In Vercel choose **Add New → Project** and import the same GitHub repo. Give the project a different name from the existing frontend. Select `backend` as its Root Directory and **Express** as its framework preset. Use Node.js 22.x or 24.x. Keep the default build settings.
4. Add the following production environment variables to the backend Vercel project.

| Name | Value |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string with the rotated credentials and the existing `QuizWeb` database |
| `JWT_SECRET` | Newly generated server-side secret |
| `FRONTEND_ORIGIN` | `https://mern-stack-quiz-web.vercel.app` |

5. Allow connections from the backend deployment in Atlas Network Access. Configure an appropriate access list for the network your backend uses. If using dynamic egress without a fixed address and you choose a broad allowlist for this demo, use a strong, dedicated database user with access restricted to the quiz database. Confirm the cluster is active.
6. Deploy the backend. Visit its production URL plus `/api/health`. It should return `{"success":true}`. A 503 means the backend configuration or database connection still needs attention. Check the deployment's runtime logs and the Atlas project.
7. Open the **existing frontend** Vercel project's Settings, confirm its Root Directory is `frontend`, and add `VITE_API_BASE_URL` to Production. Set the value to the production backend origin with no path. Redeploy the frontend using the updated commit.
8. Open the existing CV URL in a private browser window. Complete a quiz as a guest. Open `/signup` directly, register a test account, then log out and log back in. Complete another quiz and confirm it appears under **My Result**.

For local development, copy both `.env.example` files to `.env`, fill the backend values, run `npm ci` in each folder, and run `npm run dev` in each folder in separate terminals. Local defaults use frontend port 5173 and API port 4000.

Keep the MongoDB URI and JWT secret in the backend environment only. The frontend variable contains a public URL.
