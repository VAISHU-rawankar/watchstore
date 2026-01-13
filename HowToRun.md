# How to Run WatchSite

This project consists of a **Frontend** (React/Vite) and a **Backend** (Node/Express).

## 1. Start the Backend (with Database)
The backend handles the API and database. We have a "Standalone" mode that includes a built-in temporary database, so you don't need to install MongoDB separately.

1. Open a terminal.
2. Go to the backend folder:
   ```bash
   cd backend
   ```
3. Run the standalone server:
   ```bash
   npm run standalone
   ```
   *You should see "MongoDB Connected (InMemory)" and "Server running on port 5000".*

## 2. Start the Frontend
The frontend is the user interface.

1. Open a **new** terminal window (keep the backend running!).
2. Go to the project root folder (if not already there).
3. Run the development server:
   ```bash
   npm run dev
   ```
   *You should see "Local: http://localhost:5173/"*

## 3. Open the App
- Open your browser and go to: **[http://localhost:5173](http://localhost:5173)**

---

### Login Credentials
To test features like the Cart or Admin Panel, use these pre-created accounts:

| Role | Email | Password |
|------|-------|----------|
| **User** | `user@example.com` | `password123` |
| **Admin** | `admin@example.com` | `password123` |

### Troubleshooting
- **Port 5000 in use?**: If the backend fails saying "Address in use", stop any other running node processes or restart your terminal.
- **Data missing?**: Every time you restart `npm run standalone`, the database resets to the initial clean state.
