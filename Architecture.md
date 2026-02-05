# Architecture & Design Decisions

## Overview

This document explains the key architectural decisions and design patterns used in this NestJS production application.

## 1. Project Architecture

### Modular Architecture

The application follows a **feature-based modular architecture** where each feature is encapsulated in its own module:

```
modules/
├── auth/       # Authentication & authorization
├── user/       # User management
└── blog/       # Blog management
```

**Benefits:**

- **Scalability**: Easy to add new features without affecting existing ones
- **Maintainability**: Clear boundaries between features
- **Testability**: Each module can be tested in isolation
- **Team Collaboration**: Different teams can work on different modules

### Layered Architecture

Within each module, we follow a layered approach:

```
Module
├── Controller Layer    # HTTP routing & request handling
├── Service Layer      # Business logic
├── DTO Layer         # Data validation & transformation
└── Entity Layer      # Domain models
```

**Responsibilities:**

- **Controllers**: Handle HTTP requests, call services, return responses
- **Services**: Contain business logic, interact with database
- **DTOs**: Validate input, transform data
- **Entities**: Represent domain models (though with Prisma, these are auto-generated)

## 2. Database Layer Design

### Prisma ORM

We chose Prisma for several reasons:

**Advantages:**

- Type-safe database access
- Auto-generated types from schema
- Excellent migration system
- Great developer experience with Prisma Studio
- Built-in connection pooling
- Query optimization

### PrismaService Pattern

We created a centralized `PrismaService` that:

- Extends `PrismaClient`
- Implements lifecycle hooks (`OnModuleInit`, `OnModuleDestroy`)
- Handles graceful shutdown
- Configures logging based on environment
- Is registered as a **global module** for easy access

**Why Global?**

```typescript
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

This eliminates the need to import `PrismaModule` in every feature module.

### Database Schema Design

#### User Model

```prisma
model User {
  id        String   @id @default(uuid()) @db.Uuid
  email     String   @unique
  password  String
  role      Role     @default(USER)
  // ... other fields
}
```

**Key Decisions:**

- **UUID for IDs**: More secure than auto-incrementing integers
- **Unique email**: Enforced at database level
- **Role enum**: Type-safe role management
- **Indexes**: Added on frequently queried fields (email, authorId, slug)
- **Cascade deletes**: Automatically clean up related data

#### Refresh Token Strategy

We store refresh tokens in the database for:

- **Revocation support**: Can invalidate tokens
- **Audit trail**: Track token usage
- **Security**: Detect token reuse attacks

## 3. Authentication & Security

### JWT Strategy

We implement a **dual-token system**:

1. **Access Token** (15 minutes)
   - Used for API authentication
   - Short-lived for security
   - Contains user ID, email, role

2. **Refresh Token** (7 days)
   - Used to obtain new access tokens
   - Stored in database
   - Can be revoked
   - Contains user ID and token ID

**Flow:**

```
Login → Access Token + Refresh Token
Access Token Expires → Use Refresh Token → New Access Token + New Refresh Token
```

### Password Security

```typescript
// Hashing with bcrypt (10 rounds in dev, 12 in production)
const hashedPassword = await HashUtil.hashPassword(password, rounds);
```

**Why 10 rounds?**

- Balance between security and performance
- ~100ms to hash (acceptable for login)
- Sufficient protection against brute force

### Guards Pattern

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
async adminOnlyRoute() { }
```

**Guard Chain:**

1. `JwtAuthGuard`: Validates JWT and attaches user to request
2. `RolesGuard`: Checks if user has required role

## 4. Validation Strategy

### Class-Validator with DTOs

Every input is validated using DTOs:

```typescript
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

### Global Validation Pipe

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true, // Strip unknown properties
    forbidNonWhitelisted: true, // Throw error on unknown properties
    transform: true, // Auto-transform to DTO instances
  }),
);
```

**Benefits:**

- Automatic validation on every request
- Type transformation
- Protection against mass assignment attacks

## 5. Error Handling

### Multi-Layer Error Handling

#### 1. HTTP Exception Filter

Handles all `HttpException` instances:

```typescript
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    // Format and return error response
  }
}
```

#### 2. Prisma Exception Filter

Handles database-specific errors:

```typescript
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: PrismaClientKnownRequestError, host: ArgumentsHost) {
    // P2002: Unique constraint → 409 Conflict
    // P2025: Record not found → 404 Not Found
  }
}
```

**Why Separate Filters?**

- Specific handling for database errors
- Cleaner error messages for users
- Easier to maintain

### Consistent Error Response Format

```json
{
  "statusCode": 404,
  "message": "User not found",
  "error": "Not Found",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/users/123"
}
```

## 6. Response Transformation

### Transform Interceptor

Wraps all successful responses in a consistent format:

```typescript
{
  "success": true,
  "data": { /* actual response */ },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Benefits:**

- Consistent API responses
- Easy to parse on frontend
- Clear success indicators

## 7. Logging Strategy

### Logging Interceptor

Logs every request/response:

```typescript
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const { method, url } = context.switchToHttp().getRequest();
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - now;
        this.logger.log(`${method} ${url} - ${responseTime}ms`);
      }),
    );
  }
}
```

**Features:**

- Request/response timing
- Sanitized logging (passwords redacted)
- Environment-based log levels
- Structured logging for easier parsing

## 8. Configuration Management

### Environment-Based Configuration

```typescript
ConfigModule.forRoot({
  isGlobal: true,
  load: [configuration, jwtConfig, databaseConfig],
  envFilePath: `.env.${process.env.NODE_ENV}`,
});
```

**Benefits:**

- Type-safe configuration access
- Environment-specific configs
- No hardcoded values
- Easy to test with mock configs

## 9. Testing Strategy

### Unit Tests

Each service and controller has unit tests:

- Mock dependencies using Jest
- Test business logic in isolation
- Test error scenarios
- High code coverage goal (>80%)

### Integration Tests

Test complete flows:

- API endpoint testing
- Database interaction testing
- Authentication flow testing

**Mocking Prisma:**

```typescript
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};
```

## 10. Performance Considerations

### Database Query Optimization

- **Indexes**: Added on frequently queried fields
- **Select specific fields**: Don't select all columns
- **Pagination**: Implement offset/limit for large datasets (not shown in basic example)

### Connection Pooling

Prisma handles connection pooling automatically:

```typescript
// Configure in DATABASE_URL
postgresql://user:password@localhost:5432/db?connection_limit=5
```

### Async Operations

All operations are async to prevent blocking:

```typescript
async create(dto: CreateUserDto): Promise<User> {
  const user = await this.prisma.user.create({ data: dto });
  return user;
}
```

## 11. Code Quality

### Strict TypeScript

```json
{
  "strict": true,
  "noImplicitAny": true,
  "strictNullChecks": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true
}
```

**Why?**

- Catch errors at compile time
- Better IDE support
- Self-documenting code
- Easier refactoring

### ESLint + Prettier

- Enforces consistent code style
- Catches common mistakes
- Auto-formatting on save
- Pre-commit hooks with Husky

## 12. Scalability Considerations

### Horizontal Scaling

The application is stateless and can be horizontally scaled:

- No in-memory sessions (JWT tokens)
- Database handles concurrency
- Refresh tokens in database (not memory)

### Vertical Scaling

- Efficient queries
- Connection pooling
- Async operations
- No CPU-intensive operations in request handlers

### Future Enhancements

For high-scale scenarios, consider:

- Redis for caching
- Message queues (Bull, RabbitMQ)
- Rate limiting (Throttler module)
- API documentation (Swagger/OpenAPI)
- Health checks
- Metrics (Prometheus)
- Distributed tracing (Jaeger)

## 13. Security Best Practices

### Implemented

✅ Password hashing with bcrypt  
✅ JWT for stateless authentication  
✅ Token expiration  
✅ Refresh token rotation  
✅ CORS configuration  
✅ Input validation  
✅ SQL injection prevention (Prisma)  
✅ Password never exposed in responses  
✅ Role-based access control

### Additional Recommendations

- Rate limiting (implement with @nestjs/throttler)
- Helmet.js for security headers
- HTTPS in production
- Environment variables validation
- Security audits (npm audit)

## 14. Development Experience

### Hot Reload

```bash
npm run start:dev
```

Watches for file changes and automatically reloads.

### Database GUI

```bash
npm run prisma:studio
```

Visual interface for database management.

### Type Safety

Full type safety from database to API:

```
Database Schema (Prisma) → TypeScript Types → DTOs → API Response
```

## Conclusion

This architecture provides:

- **Maintainability**: Clear structure, easy to understand
- **Scalability**: Can handle growth in features and traffic
- **Security**: Multiple layers of protection
- **Developer Experience**: Great tooling and type safety
- **Production Ready**: Error handling, logging, testing

The patterns and practices used here are industry-standard and battle-tested in production environments.
