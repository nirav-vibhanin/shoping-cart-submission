# Shopping Cart Application

A full-stack e-commerce application built with React, Redux Toolkit, NestJS, and PostgreSQL.

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd test-demo
```

### 2. Backend Setup

```bash
cd back-end
npm install
```

Create `.env` file in `back-end` directory:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=shopping_cart
JWT_SECRET=your-secret-key
PORT=3000
```

Create PostgreSQL database:
```bash
createdb shopping_cart
```

Start the backend server:
```bash
npm run start:dev
```

Backend will be available at: `http://localhost:3000`
API Documentation: `http://localhost:3000/api/docs`

### 3. Frontend Setup

```bash
cd front-end
npm install
```

Start the frontend server:
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## Default Login Credentials

**Admin User:**
- Email: `admin@example.com`
- Password: `admin123`

**Customer User:**
- Email: `testing@yopmail.com`
- Password: `testing123`

## Project Structure

```
test-demo/
├── back-end/          # NestJS Backend
├── front-end/         # React Frontend
└── README.md
```

## Available Scripts

### Backend
- `npm run start:dev` - Start development server
- `npm run build` - Build for production
- `npm run start:prod` - Start production server

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build