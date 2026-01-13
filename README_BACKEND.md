# WatchSite Backend

## Setup

1. **Prerequisites**:
   - Node.js installed.
   - **MongoDB**: Optional. If you don't have MongoDB installed, use the "Standalone" mode.

2. **Install Dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Running the Server**:

   ### Option A: I don't have MongoDB (Recommended for Testing)
   Run this command to start an **In-Memory MongoDB**, Seed Data, and Start the API Server all in one go.
   *Note: Data is reset when you stop the server.*
   ```bash
   npm run standalone
   ```

   ### Option B: I have local MongoDB
   1. Ensure `mongod` is running.
   2. Seed database: `node seeder.js`
   3. Start server: `npm run dev`

## API Endpoints

- **Auth**: `/api/auth/register`, `/api/auth/login`
- **Watches**: `/api/watches` (GET, POST), `/api/watches/:id` (DELETE)
- **Cart**: `/api/cart/:userId` (GET, POST items, DELETE items)
- **Orders**: `/api/orders` (POST, GET)

## Default Users

- **Admin**: `admin@example.com` / `password123`
- **User**: `user@example.com` / `password123`
