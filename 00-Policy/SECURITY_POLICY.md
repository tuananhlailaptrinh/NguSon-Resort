# Security Policy

## 1. Authentication

- JWT-based stateless authentication
- Tokens must have expiration (default 24 hours)
- Refresh tokens not implemented yet
- Passwords hashed with BCrypt
- Login rate limiting recommended

## 2. Authorization

- Role-based access control (RBAC)
- Roles: `GUEST`, `STAFF`, `CHEF`, `SPA`, `YOGA`, `PHYSIO`, `THERAPIST`, `ADMIN`
- `GUEST` - Default role for customers, can access public endpoints + their own data
- `ADMIN` - Full access to admin endpoints
- All endpoints default to `.authenticated()` unless explicitly `.permitAll()`

## 3. Data Protection

- Sensitive data (passport/ID) encrypted with AES-256
- Medical profile data treated as sensitive under Decree 356/2025/ND-CP
- Explicit consent required before processing health data
- CORS configured for specific frontend origins only

## 4. VNPay Payment Security

- All VNPay callbacks verified with HMAC-SHA512 signature
- Amount verification on callback to prevent tampering
- Idempotency checks to prevent duplicate payment processing
- IPN endpoints handle server-to-server communication

## 5. Environment Security

- No secrets in source code
- `.env` files in `.gitignore`
- `application.properties` references env vars via `${VAR:default}`
- All credentials configurable via environment

## 6. API Security

- CSRF disabled for stateless JWT API
- Session management set to STATELESS
- CORS locked to specific frontend origins (localhost:5173-5179)
- Allowed headers: Authorization, Content-Type only

## 7. Dependencies

- Regular dependency updates recommended
- Known vulnerabilities should be patched
- Spring Boot security auto-configuration used