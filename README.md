# NestJS Production Application

A production-ready NestJS application built with TypeScript, Prisma ORM, and PostgreSQL. This application demonstrates clean architecture principles, industry-standard best practices, and comprehensive security measures.

## 🚀 Features

- **Modern Stack**: NestJS, TypeScript, Prisma, PostgreSQL
- **Authentication & Authorization**: JWT-based auth with access & refresh tokens
- **Role-Based Access Control (RBAC)**: User and Admin roles
- **Clean Architecture**: Modular design with clear separation of concerns
- **Security**: Password hashing with bcrypt, JWT guards, CORS configuration
- **Validation**: Class-validator for DTO validation
- **Error Handling**: Global exception filters with Prisma-specific error handling
- **Logging**: Structured logging with request/response tracking
- **Testing**: Unit tests with Jest
- **Code Quality**: ESLint, Prettier, and strict TypeScript configuration
- **Database Migrations**: Prisma migrations for version-controlled schema changes

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd nestjs-production-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.development
   ```

   Update `.env.development` with your database credentials:

   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nestjs_dev?schema=public
   JWT_ACCESS_SECRET=your-super-secret-access-key
   JWT_REFRESH_SECRET=your-super-secret-refresh-key
   ```

4. **Set up the database**

   ```bash
   # Generate Prisma Client
   npm run prisma:generate

   # Run migrations
   npm run prisma:migrate

   # (Optional) Seed the database
   npm run prisma:seed
   ```

## 🏃 Running the Application

### Development Mode

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

### Debug Mode

```bash
npm run start:debug
```

The application will be available at `http://localhost:3000/api`

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/signup

Register a new user.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### POST /api/auth/login

Login with existing credentials.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### POST /api/auth/refresh

Refresh access token using refresh token.

**Headers:**

```
Authorization: Bearer <refresh_token>
```

#### POST /api/auth/logout

Logout and revoke refresh token.

**Headers:**

```
Authorization: Bearer <refresh_token>
```

#### GET /api/auth/me

Get current user profile (protected route).

**Headers:**

```
Authorization: Bearer <access_token>
```

### User Endpoints

All user endpoints require authentication.

#### GET /api/users

Get all users.

#### GET /api/users/:id

Get user by ID.

#### POST /api/users

Create new user (Admin only).

#### PATCH /api/users/:id

Update user.

#### DELETE /api/users/:id

Delete user (Admin only).

### Blog Endpoints

#### GET /api/blogs

Get all blogs. Optional query parameter: `?published=true`

#### GET /api/blogs/:id

Get blog by ID.

#### GET /api/blogs/slug/:slug

Get blog by slug.

#### GET /api/blogs/author/:authorId

Get blogs by author.

#### POST /api/blogs

Create new blog (requires authentication).

**Request Body:**

```json
{
  "title": "My First Blog",
  "content": "This is the content...",
  "slug": "my-first-blog",
  "published": true
}
```

#### PATCH /api/blogs/:id

Update blog (author only).

#### DELETE /api/blogs/:id

Delete blog (author only).

## 🧪 Testing

### Run unit tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Generate test coverage

```bash
npm run test:cov
```

### Run e2e tests

```bash
npm run test:e2e
```

## 🗄️ Database Management

### Generate Prisma Client

```bash
npm run prisma:generate
```

### Create a new migration

```bash
npm run prisma:migrate
```

### Deploy migrations to production

```bash
npm run prisma:migrate:deploy
```

### Open Prisma Studio (Database GUI)

```bash
npm run prisma:studio
```

### Reset database

```bash
npm run db:reset
```

## 📁 Project Structure

```
src/
├── common/                 # Shared utilities
│   ├── decorators/        # Custom decorators
│   ├── filters/           # Exception filters
│   ├── guards/            # Guards
│   └── interceptors/      # Interceptors
├── config/                # Configuration files
├── database/              # Database layer (Prisma)
├── modules/               # Feature modules
│   ├── auth/             # Authentication module
│   ├── user/             # User module
│   └── blog/             # Blog module
└── utils/                # Utility functions
```

## 🔒 Security Features

- **Password Hashing**: Bcrypt with 10 rounds
- **JWT Authentication**: Access tokens (15min) and refresh tokens (7 days)
- **Token Rotation**: Refresh tokens are rotated on each refresh
- **CORS Protection**: Configurable CORS settings
- **Input Validation**: Class-validator for all DTOs
- **SQL Injection Protection**: Prisma ORM with parameterized queries
- **Rate Limiting**: Can be added via throttler module
- **Password Never Exposed**: Passwords excluded from all API responses

## 🎯 Best Practices Implemented

1. **Dependency Injection**: All services use DI pattern
2. **Async/Await**: All database operations are async
3. **Error Handling**: Centralized error handling with custom filters
4. **Logging**: Structured logging with context
5. **Validation**: Global validation pipe with DTO validation
6. **Type Safety**: Strict TypeScript configuration
7. **Code Quality**: ESLint and Prettier configured
8. **Testing**: Comprehensive test examples
9. **Environment Configuration**: Separate configs per environment
10. **Database Migrations**: Version-controlled schema changes

## 🚀 Deployment

### Environment Variables for Production

Create a `.env.production` file:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_ACCESS_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<strong-random-secret>
BCRYPT_ROUNDS=12
LOG_LEVEL=warn
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Build for Production

```bash
npm run build
```

### Run in Production

```bash
NODE_ENV=production npm run start:prod
```

### Docker Deployment

You can containerize this application using Docker. Example `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build
RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
```

## 🔧 Configuration

The application uses environment-based configuration:

- `.env.development` - Development environment
- `.env.staging` - Staging environment
- `.env.production` - Production environment

All configuration is type-safe and accessed through `ConfigService`.

## 📊 Monitoring & Logging

- Request/Response logging via `LoggingInterceptor`
- Structured error logging
- Environment-based log levels
- Sanitized logs (passwords are redacted)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Author

Your Name - [your-email@example.com]

## 🙏 Acknowledgments

- NestJS Team for the amazing framework
- Prisma Team for the excellent ORM
- The Node.js community

---

**Note**: Remember to change all secret keys and passwords before deploying to production!
