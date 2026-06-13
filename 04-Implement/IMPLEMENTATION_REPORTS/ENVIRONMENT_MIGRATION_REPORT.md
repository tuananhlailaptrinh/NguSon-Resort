# Environment Migration Report

This report documents the standardization and externalization of system configurations to environment variables.

---

## 1. Frontend Configuration Migration

### 1.1 Files Modified
* **[.env.example](file:///d:/ResortProject/su26-swp391-se2023-g3/05-Development/frontend/.env.example):** Created a template configuration file with local defaults.
* **[axiosClient.js](file:///d:/ResortProject/su26-swp391-se2023-g3/05-Development/frontend/src/api/axiosClient.js):** Updated the client initialization to dynamically resolve the gateway URL.

### 1.2 Configuration Diff
```diff
- baseURL: "http://localhost:8080/api",
+ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
```

---

## 2. Backend Configuration Migration

### 2.1 Files Modified
* **[.env.example](file:///d:/ResortProject/su26-swp391-se2023-g3/05-Development/backend/.env.example):** Created a template containing server context-paths, SQL database connections, VNPay credentials, and CORS settings.
* **[application.properties](file:///d:/ResortProject/su26-swp391-se2023-g3/05-Development/backend/src/main/resources/application.properties):** Standardized property parameters using Spring's placeholder resolution:
  * `server.port=${SERVER_PORT:8080}`
  * `server.servlet.context-path=${CONTEXT_PATH:/api}`
  * `spring.datasource.url=${DB_URL:...}`
  * `spring.datasource.username=${DB_USERNAME:sa}`
  * `spring.datasource.password=${DB_PASSWORD:123}`
  * `payment.vnpay.tmn-code=${VNPAY_TMN_CODE:...}`
  * `payment.vnpay.hash-secret=${VNPAY_HASH_SECRET:...}`
  * `app.cors.allowed-origins=${CORS_ALLOWED_ORIGINS:...}`
* **[SecurityConfig.java](file:///d:/ResortProject/su26-swp391-se2023-g3/05-Development/backend/src/main/java/fu/se/smms/config/SecurityConfig.java):** Enabled dynamic loading of allowed origins from Spring context:
  ```java
  @Value("${app.cors.allowed-origins}")
  private String allowedOrigins;
  ```

---

## 3. Risks & Verification
* **Risk:** Misconfigurations or syntax errors in property resolution could throw container failures.
* **Verification:** Spring Context loads successfully and both local unit tests and integration tests compile without issues.
