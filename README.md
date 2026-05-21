# Backend - StockFlow MVP

Node.js/Express server for inventory management API.

## Quick Start

```bash
npm install
npm run db:init  # Initialize PostgreSQL database
npm run dev      # Start development server
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/stockflow_mvp
JWT_SECRET=your_jwt_secret_key_change_in_production
```

## Database Setup

### Create PostgreSQL Database

```bash
createdb stockflow_mvp
```

### Run Initialization Script

```bash
npm run db:init
```

This creates tables for: organizations, users, products, settings

## API Routes

### Auth Routes (`/api/auth`)
- `POST /signup` - Register new account
- `POST /login` - Login with email/password

### Products Routes (`/api/products`)
- `GET /` - List products for organization
- `POST /` - Create new product
- `PUT /:id` - Update product
- `DELETE /:id` - Delete product

### Dashboard Routes (`/api/dashboard`)
- `GET /` - Get inventory summary and low-stock items

### Settings Routes (`/api/settings`)
- `GET /` - Get organization settings
- `PUT /` - Update default low-stock threshold

## Testing API

### Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "organization_name": "My Store"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Architecture

```
src/
├── index.js              # Express app setup
├── controllers/          # Business logic
├── routes/              # Route definitions
├── middleware/          # Auth middleware
└── db/                  # Database configuration
```

## Dependencies

- **express**: Web framework
- **pg**: PostgreSQL client
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT auth
- **cors**: CORS support
- **dotenv**: Environment variables

## Error Handling

All endpoints return JSON errors:

```json
{ "error": "Error message" }
```

HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not found
- `409`: Conflict (duplicate SKU)
- `500`: Server error
