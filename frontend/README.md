# Attendance System Frontend

React + TypeScript frontend application for the Mini Attendance System.

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client with interceptors

## Project Structure

```
src/
├── components/       # Reusable components
│   └── ProtectedRoute.tsx
├── pages/           # Page components
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   └── Reports.tsx
├── services/        # API service modules
│   ├── authService.ts
│   ├── attendanceService.ts
│   └── reportService.ts
├── types/           # TypeScript type definitions
│   └── index.ts
├── utils/           # Utility functions
│   ├── api.ts       # Axios instance with interceptors
│   └── auth.ts      # JWT token management
├── App.tsx          # Main app component with routing
├── main.tsx         # Application entry point
└── index.css        # Global styles
```

## Features

### Authentication

- JWT token storage in localStorage
- Automatic token injection via axios interceptors
- Protected routes with authentication checks
- Auto-redirect to login on 401 responses

### Routing

- `/login` - Login page
- `/dashboard` - Dashboard with check-in/check-out (protected)
- `/reports` - Attendance reports (protected)
- `/` - Redirects to dashboard

### API Integration

- Centralized axios instance with base configuration
- Request interceptor adds Authorization header
- Response interceptor handles 401 errors
- Service modules for each backend API

## Development

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Environment Configuration

The Vite config proxies API requests to the backend:

```typescript
proxy: {
  '/api': {
    target: 'http://localhost:3000',
    changeOrigin: true,
  }
}
```

## Docker Build

The frontend is containerized with a multi-stage build:

1. **Builder stage**: Installs dependencies and builds the React app
2. **Production stage**: Serves static files with Nginx

```bash
docker build -t attendance-frontend .
docker run -p 80:80 attendance-frontend
```

## Next Steps

The following pages need to be implemented:

- Task 21: Authentication UI (Login page)
- Task 22: Dashboard UI (Check-in/Check-out)
- Task 23: Reports UI (Filtering and table)
- Task 24: Export UI (CSV/JSON download)
