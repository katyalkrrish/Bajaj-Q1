# Frontend

This folder contains the React UI for the hierarchy challenge. It lets you paste node pairs, call the API, and review the parsed hierarchies on screen.

## Run it locally

```bash
npm install
npm run dev
```

If the backend is running locally, the frontend will use the Vite proxy for `/bfhl`. For a deployed API, set `VITE_API_BASE_URL` in the frontend environment.
