# Taskflow frontend

A Next.js dashboard for managing task lists and tasks.

## Run locally

From the repository root in PowerShell

```powershell
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API connection

Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local` to the backend address, for example `https://taskflow-todo-api.vercel.app`. Restart the development server after changing it. Keep your local environment file out of Git.

The dashboard loads lists and their tasks from the API and sends list and task changes to the documented endpoints. It shows a loading state while connecting and retains the current view if a save fails. Live deletions require confirmation and cannot be undone in this frontend.

The deployed API currently returns a sign-in requirement for list requests. This data layer is not connected to a sign-in flow. Until that integration is available, the dashboard clearly labels its sample workspace and offers a retry. Sample changes reset on refresh and never reach the backend. No additional API key is needed for the data layer itself.

API reference [https://taskflow-todo-api.vercel.app/docs/](https://taskflow-todo-api.vercel.app/docs/).

## Checks

```powershell
npm test
npx tsc --noEmit
npm run lint -- .
npm run build
```

The API tests use mock responses and do not modify the shared backend.
