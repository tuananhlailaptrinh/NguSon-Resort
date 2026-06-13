# Coding Standards

## 1. Backend (Spring Boot / Java)

### 1.1 Package Structure
- `controller/` - REST API endpoints (thin, delegates to service)
- `service/` - Business logic interface
- `service/impl/` - Business logic implementation
- `repository/` - Data access (JPA repositories)
- `entity/` - JPA entities (database models)
- `dto/` - Data Transfer Objects (request/response)
- `config/` - Spring configuration classes
- `exception/` - Custom exceptions and global handler

### 1.2 Naming Conventions
- Classes: `PascalCase` (e.g., `BookingServiceImpl`)
- Methods: `camelCase` (e.g., `createBooking`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `VNPAY_DATE_FORMAT`)
- Packages: lowercase with dots (e.g., `fu.se.smms.service.impl`)

### 1.3 Best Practices
- Use constructor injection (not `@Autowired` on fields)
- Use `@Transactional` on service methods that modify data
- Use `@Valid` for request validation
- Return `ResponseEntity<?>` from controllers
- Handle exceptions globally with `@ControllerAdvice`
- Use Lombok `@Data`, `@Builder` for DTOs
- Use `Optional<>` for repository find methods

## 2. Frontend (React / Vite)

### 2.1 File Structure
- `pages/` - Route-level components
- `components/` - Reusable UI components
- `api/` - API client and interceptors
- `assets/` - Static assets (images, fonts)
- `styles/` - Global styles and design system
- `layouts/` - Layout wrapper components

### 2.2 Naming Conventions
- Components: `PascalCase` (e.g., `BookingPage.jsx`)
- Hooks: `camelCase` with `use` prefix (e.g., `useAuth`)
- API functions: `camelCase` (e.g., `createBooking`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `BASE_URL`)

### 2.3 Best Practices
- Use functional components with hooks
- Use `useEffect` for side effects
- Use `useState` for local state
- Extract API calls to dedicated `api/` files
- Use `axiosClient` for authenticated requests (auto-attach JWT)
- Use environment variables for configuration (`import.meta.env.VITE_*`)
- Handle loading, error, and empty states in every component

## 3. Database (SQL Server)

### 3.1 Naming Conventions
- Tables: `snake_case`, plural or descriptive (e.g., `retreat_packages`)
- Columns: `snake_case` (e.g., `package_id`, `full_name`)
- Primary keys: `id` or `{entity}_id` (e.g., `booking_id`)
- Foreign keys: `{referenced_table}_id` (e.g., `customer_id`)

### 3.2 Best Practices
- Use `NVARCHAR` for Vietnamese text
- Use `VARCHAR(MAX)` for encrypted fields
- Use `IDENTITY` for auto-increment primary keys
- Add appropriate indexes for frequently queried columns
- Use foreign key constraints

## 4. General

### 4.1 Error Handling
- Backend: Throw custom `BusinessException` with error codes
- Frontend: Display user-friendly error messages
- Log errors server-side with appropriate levels

### 4.2 Comments
- Write comments for complex business logic
- Use JSDoc for utility functions
- Use JavaDoc for public API methods
- Do not comment obvious code

### 4.3 Code Quality
- No unused imports
- No console.log in production (use proper logging)
- No commented-out code in commits
- Use consistent indentation (4 spaces for Java, 2 spaces for JS/JSX)