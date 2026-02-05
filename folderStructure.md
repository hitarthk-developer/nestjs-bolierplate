# NestJS Production Application - Folder Structure

```
nestjs-production-app/
├── src/
│   ├── main.ts                          # Application entry point
│   ├── app.module.ts                    # Root module
│   ├── config/                          # Configuration files
│   │   ├── configuration.ts             # Main config
│   │   ├── database.config.ts           # Database config
│   │   └── jwt.config.ts                # JWT config
│   ├── common/                          # Shared utilities
│   │   ├── decorators/                  # Custom decorators
│   │   │   ├── current-user.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── filters/                     # Exception filters
│   │   │   ├── http-exception.filter.ts
│   │   │   └── prisma-exception.filter.ts
│   │   ├── guards/                      # Guards
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── interceptors/                # Interceptors
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transform.interceptor.ts
│   │   ├── pipes/                       # Custom pipes
│   │   │   └── parse-uuid.pipe.ts
│   │   └── types/                       # Shared types
│   │       └── express.d.ts
│   ├── database/                        # Database layer
│   │   ├── prisma.service.ts            # Prisma service
│   │   └── prisma.module.ts             # Prisma module
│   ├── modules/                         # Feature modules
│   │   ├── auth/                        # Authentication module
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── signup.dto.ts
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── refresh-token.dto.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── jwt-refresh.strategy.ts
│   │   │   └── types/
│   │   │       └── jwt-payload.type.ts
│   │   ├── user/                        # User module
│   │   │   ├── user.module.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   ├── update-user.dto.ts
│   │   │   │   └── user-response.dto.ts
│   │   │   └── entities/
│   │   │       └── user.entity.ts
│   │   └── blog/                        # Blog module
│   │       ├── blog.module.ts
│   │       ├── blog.controller.ts
│   │       ├── blog.service.ts
│   │       ├── dto/
│   │       │   ├── create-blog.dto.ts
│   │       │   ├── update-blog.dto.ts
│   │       │   └── blog-response.dto.ts
│   │       └── entities/
│   │           └── blog.entity.ts
│   └── utils/                           # Utility functions
│       └── hash.util.ts
├── prisma/
│   ├── schema.prisma                    # Prisma schema
│   ├── migrations/                      # Migration files
│   └── seed.ts                          # Database seed
├── test/
│   ├── app.e2e-spec.ts                 # E2E tests
│   └── jest-e2e.json                   # Jest E2E config
├── .env.example                        # Example environment variables
├── .env.development                    # Development environment
├── .env.staging                        # Staging environment
├── .env.production                     # Production environment
├── .eslintrc.js                        # ESLint configuration
├── .prettierrc                         # Prettier configuration
├── .gitignore                          # Git ignore
├── nest-cli.json                       # NestJS CLI config
├── package.json                        # Dependencies
├── tsconfig.json                       # TypeScript config
├── tsconfig.build.json                 # Build TypeScript config
└── README.md                           # Project documentation
```

## Key Design Decisions

### 1. **Modular Architecture**

- Each feature is a self-contained module
- Clear separation of concerns
- Easy to scale and maintain

### 2. **Database Layer**

- Centralized PrismaService with lifecycle hooks
- Graceful shutdown handling
- Connection pooling configuration

### 3. **Security**

- JWT with access and refresh tokens
- Password hashing with bcrypt (10 rounds)
- Guards for route protection
- Role-based access control (RBAC)

### 4. **Error Handling**

- Global exception filters
- Prisma-specific error handling
- Consistent error response format

### 5. **Configuration**

- Environment-based configuration
- Type-safe configuration using @nestjs/config
- No hardcoded secrets

### 6. **Code Quality**

- Strict TypeScript mode
- ESLint + Prettier
- Husky for pre-commit hooks
- Comprehensive test coverage
