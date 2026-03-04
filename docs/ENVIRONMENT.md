# Environment Variables

This document describes all environment variables used throughout the CoDeveloper application.

## Backend Environment Variables

Backend environment variables are configured in `apps/backend/.env`. See `apps/backend/.env.example` for a template.

### Database

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `DATABASE_URL` | string | `file:./codeveloper.db` | SQLite database connection string. For production, consider using PostgreSQL. |

### Server

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `NODE_ENV` | string | `development` | Application environment. Use `production` for production builds. |
| `PORT` | number | `3001` | Port number for the backend API server. |
| `LOG_LEVEL` | string | - | Logging verbosity level. Valid values: `error`, `warn`, `info`, `debug`, `verbose`. |

### Redis

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `REDIS_HOST` | string | `localhost` | Redis server hostname for caching and job queues. |
| `REDIS_PORT` | number | `6379` | Redis server port. |

### AI Provider API Keys

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `ANTHROPIC_API_KEY` | string | - | API key for Anthropic Claude (required for AI features). |
| `OPENAI_API_KEY` | string | - | API key for OpenAI (optional, for alternative AI provider). |

---

## Frontend Environment Variables

Frontend environment variables are configured in `apps/frontend/.env`. See `apps/frontend/.env.example` for a template.

**Note:** Frontend variables must be prefixed with `VITE_` to be accessible in the Vite build process.

### API Configuration

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `VITE_API_URL` | string | `http://localhost:3001` | Base URL for the backend API server. |
| `VITE_API_BASE_URL` | string | `http://localhost:3001` | Alternative base URL for API clients (used in some API modules). |
| `VITE_SOCKET_URL` | string | `http://localhost:3001` | WebSocket server URL for real-time updates. |
| `VITE_WS_BASE_URL` | string | `http://localhost:3001` | Alternative WebSocket URL (used in some WebSocket modules). |

---

## Development Setup

### Backend

1. Copy the example environment file:
   ```bash
   cp apps/backend/.env.example apps/backend/.env
   ```

2. Edit `apps/backend/.env` and set your API keys:
   ```env
   ANTHROPIC_API_KEY=your_actual_api_key_here
   ```

3. Start the backend server:
   ```bash
   cd apps/backend
   npm run dev
   ```

### Frontend

1. Copy the example environment file:
   ```bash
   cp apps/frontend/.env.example apps/frontend/.env
   ```

2. Edit `apps/frontend/.env` if your backend runs on a different port:
   ```env
   VITE_API_URL=http://localhost:3001
   VITE_SOCKET_URL=http://localhost:3001
   ```

3. Start the frontend dev server:
   ```bash
   cd apps/frontend
   npm run dev
   ```

---

## Production Considerations

### Security

- Never commit `.env` files to version control
- Use different API keys for development and production
- Rotate API keys regularly
- Use environment-specific secrets management (e.g., AWS Secrets Manager, Azure Key Vault)

### Backend

- Use PostgreSQL instead of SQLite for production
- Set `NODE_ENV=production`
- Configure `LOG_LEVEL=error` or `warn` to reduce log verbosity
- Use a managed Redis service (e.g., AWS ElastiCache, Azure Cache for Redis)
- Set up proper CORS restrictions in production
- Enable HTTPS/TLS for all endpoints

### Frontend

- Build the frontend with `npm run build`
- Serve built files using a production web server (e.g., Nginx, AWS S3 + CloudFront)
- Set `VITE_API_URL` and `VITE_SOCKET_URL` to production endpoints

---

## Environment Variable Validation

The backend validates required environment variables on startup. Missing or invalid variables will prevent the application from starting.

Required variables:
- `DATABASE_URL`
- At least one AI provider API key (`ANTHROPIC_API_KEY` or `OPENAI_API_KEY`)

---

## Troubleshooting

### Backend fails to start

1. Check that all required environment variables are set
2. Verify the `DATABASE_URL` points to a valid database location
3. Ensure Redis is running if `REDIS_HOST` is configured
4. Check that API keys are valid and active

### Frontend cannot connect to backend

1. Verify `VITE_API_URL` and `VITE_SOCKET_URL` are correct
2. Check that the backend server is running on the expected port
3. Ensure CORS is enabled on the backend (enabled by default in development)
4. Check browser console for specific error messages

### Real-time updates not working

1. Verify `VITE_SOCKET_URL` or `VITE_WS_BASE_URL` is correct
2. Check WebSocket connection in browser Network tab
3. Ensure backend WebSocket gateway is running
4. Check for firewall/proxy issues blocking WebSocket connections

---

## Additional Resources

- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [NestJS Configuration](https://docs.nestjs.com/techniques/configuration)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Redis Documentation](https://redis.io/docs/)
