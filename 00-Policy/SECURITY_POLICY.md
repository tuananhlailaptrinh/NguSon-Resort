# SECURITY_POLICY - Project Security and Protection Standards

This document defines security rules and guidelines for protecting system data, credentials, and configurations.

---

## 1. Secrets Management
* **Zero Hardcoded Credentials:** Never write API keys, database passwords, JWT secrets, payment sandbox keys, or environment-specific hosts directly into code or configuration files that are checked into source control (e.g. `application.properties`, code constants).
* **Environment Variables:** All application secrets must be loaded dynamically using environment variables or a `.env` file.
* **Env Templates:** Provide a `.env.example` file detailing all configuration keys needed without actual secret values.

## 2. Sensitive Data Encryption
* **Data at Rest:** Highly sensitive fields, including:
  * Guest identification (Passport/CCCD numbers)
  * Confidential medical files / physiotherapy session health records
  Must be encrypted using AES-256 before insertion into the SQL Server database.
* **Data in Transit:** All APIs transferring sensitive data must use secure protocols (HTTPS).

## 3. Log Masking
* **No Plaintext Logging:** Never write sensitive information to log outputs.
* **Masked Parameters:** Password fields, JWT strings, payment credentials, and encrypted records must be masked or completely omitted from logs.

## 4. Authentication and Access Control
* **Backend Authorization:** Role-based access control (RBAC) must be enforced at the API level (Controller methods and/or Spring Security configurations). Hiding elements in the user interface (frontend) is insufficient.
* **Token Lifetime:** JWT authentication tokens should have a sensible expiration window.
