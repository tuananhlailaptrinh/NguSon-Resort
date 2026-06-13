# PROJECT_PLAN - Ngũ Sơn Resort & Spa Project Plan

This document outlines the roadmap, phases, milestones, team organization, and plan of execution for the project.

---

## 1. Project Overview
Ngũ Sơn Resort & Spa is a comprehensive resort and wellness management system. It aims to integrate lodging booking, spa and wellness scheduling, food dietary request tracking, shifts management, and financial reporting into a unified system.

## 2. Development Team Organization
* **Phạm Anh Tuấn** (HE198000) - Team Leader
* **Nguyễn Minh Hiếu** (HE181421) - Developer
* **Lê Xuân Dũng** (HE176556) - Developer
* **Phạm Duy Nghĩa** (HE191437) - Developer
* **Hoàng Tuấn Anh** (HE191619) - Developer

## 3. Project Roadmap and Milestones

### Phase 1: Frontend Design and Prototypes
* **Objective:** Design user interface mockups, interactive forms, and dashboards with rich aesthetics.
* **Key Tasks:**
  * Component-driven layout using React & Tailwind.
  * Integration of mock data for testing UI states.
  * Setup pages for receptionist, chef, specialist, and administrator roles.
* **Status:** Completed.

### Phase 2: Backend Development & REST API Integration
* **Objective:** Develop Java Spring Boot micro-services, secure endpoints, and wire them to frontend components.
* **Key Tasks:**
  * Define REST controllers, business services, and repositories.
  * Setup Spring Security and JWT authentication mechanisms.
  * Externalize configurations (database, payments, origins) to environment variables.
* **Status:** In Progress.

### Phase 3: Database Integration, Payments & Production Deployment
* **Objective:** Connect to SQL Server, integrate external APIs (like VNPay), and deploy.
* **Key Tasks:**
  * SQL Server database setup and schema creation.
  * Integrate VNPay sandbox environment.
  * Fix all configuration pathways and run system/automated test suites.
* **Status:** Planned.
