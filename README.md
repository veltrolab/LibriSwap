# LibriSwap

A full-stack peer-to-peer book collector marketplace built with React, Tailwind CSS v4, Express, and MongoDB.

## Project Structure

- `frontend/` — React + Vite + Tailwind CSS v4 client application
- `server/` — Express + Mongoose REST API backend

## Setup

### 1. Backend (`server/`)

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set your `MONGODB_URI` and `JWT_SECRET`, then seed sample data and start the API server:

```bash
npm run seed
npm start
```

### 2. Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

## Health Check

Verify API and database connectivity at `http://localhost:5000/api/health`.
