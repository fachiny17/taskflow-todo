# Taskflow

A simple to-do list web app where people create their own lists, add tasks and tick them off, on any phone or computer.

## What we built
- Sign up, log in and log out
- Create, rename and delete lists
- Add, edit, tick off and delete items
- Each list shows how many items are still open
- Every user sees only their own lists, on any device

## Live links
- Website: https://taskflow-todo-azure.vercel.app/

## Tech stack
| Part | Tool |
|---|---|
| Front end | Next.js, TypeScript, Tailwind |
| Back end | Python (FastAPI) |
| Login and database | Supabase |
| Hosting | Vercel |
| Code | GitHub |

## Team
- Favour - Team lead and back end
- Joshua - Front end
- Florence - Documentation
- Nestor - Documentation

## Known issues
- None at the moment

## Screenshots
![Login page](design/taskflow-todo_user_signed_in.jpg)
![Home page](design/taskflow-todo_homepage.jpg)

## Run it locally
You need Git, Node.js 20+ and Python 3.10+.

```bash
git clone https://github.com/<owner>/taskflow-todo.git
cd taskflow-todo
```

**Front end**
```bash
cd frontend
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```
Open http://localhost:3000

**Back end**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then fill in the values
uvicorn main:app --reload
```
Open http://localhost:8000/docs

## Environment variables
**frontend/.env.local**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_API_URL`

**backend/.env**
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `FRONTEND_URL`

Ask the team lead for the values. Never commit real keys.

## Database setup
Run the SQL for the `lists` and `items` tables in the Supabase SQL editor. (Paste the SQL from the team guide here.)

## Project structure
- `frontend/`: the website (Next.js)
- `backend/`: the API (FastAPI)
- `design/`: screen designs
- `docs/`: screenshots and notes

## API overview
| Action | Endpoint |
|---|---|
| View or create lists | `GET`, `POST /lists` |
| Rename or delete a list | `PATCH`, `DELETE /lists/{id}` |
| View or add items | `GET`, `POST /lists/{id}/items` |
| Edit, tick or delete an item | `PATCH`, `DELETE /items/{id}` |

All endpoints need a logged-in user. Full docs: https://taskflow-todo-api.vercel.app/docs

## Contributing
1. Clone the repository.
2. Create a branch: `git checkout -b feature/your-change`
3. Make your changes and commit them.
4. Push the branch and open a pull request.
5. Wait for review. Don't push directly to `main`.
