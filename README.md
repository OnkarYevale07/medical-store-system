# 🏥 MediStore — Medical Store Management System

🌐 Live Demo

🚀 View Live Application

The application is currently deployed on Vercel and is under active development. The current version focuses on the Angular frontend, with .NET Web API and database integration planned for a future phase.

Live Demo: https://medical-store-system-mocha.vercel.app

> **Development Note:** This application was designed and developed in approximately **3–4 hours** using **Angular** and **Antigravity IDE**, with a focus on modern frontend architecture, reusable components, responsive UI, and production-ready coding practices.

## 🚀 About the Project

**MediStore** is a modern Medical Store Management System frontend designed to support the day-to-day operations of a pharmacy/medical store.

The application is currently focused on the **frontend implementation**. Backend APIs and database integration will be developed as a subsequent phase.

The project is being developed with a scalable architecture so that the frontend can later be seamlessly integrated with a **.NET Web API backend**.

## ⚡ Development Approach

This project was built as an accelerated development exercise using **Antigravity IDE** as an AI-assisted development environment.

Despite the short initial development window of approximately **3–4 hours**, the project follows structured frontend engineering principles rather than being a simple prototype.

The focus was on:

* Feature-based Angular architecture
* Reusable UI components
* Strong TypeScript typing
* Responsive design
* Maintainable code structure
* API-ready service architecture
* Modern Angular patterns
* Scalable application structure
* Consistent UI/UX
* Clean separation of concerns

> **Note:** The 3–4 hour timeline refers to the initial frontend development/build phase. The application is an ongoing project and will continue to evolve with additional features, testing, backend integration, security, and deployment improvements.

## 🛠️ Technology Stack

### Frontend

* **Angular** — Modern component-based frontend framework
* **TypeScript** — Strongly typed application development
* **Tailwind CSS** — Utility-first responsive styling
* **RxJS** — Reactive programming and asynchronous data handling
* **Angular Signals** — Reactive state management where appropriate
* **Angular Router** — Feature-based routing and lazy loading
* **Angular Reactive Forms** — Typed and validated forms
* **Angular Material** — Selected UI components where appropriate
* **Lucide Icons** — Modern icon system

### Development

* **Antigravity IDE** — AI-assisted development environment
* **Git & GitHub** — Version control and source management
* **Vercel** — Frontend deployment

## 🧩 Planned Modules

The application is being designed around the following modules:

* 📊 Dashboard
* 💊 Medicine Management
* 📦 Inventory Management
* 🏷️ Batch Management
* ⏰ Expiry Management
* ⚠️ Low Stock Alerts
* 🏭 Supplier Management
* 🛒 Purchase Orders
* 🧾 POS / Store Billing
* 💰 Sales Management
* 🔄 Sales Returns
* 👥 Customer Management
* 🛍️ Online Customer Orders
* 📋 Prescription Management
* 🔔 Notifications
* 📈 Reports & Analytics
* 👤 User Management
* 🔐 Roles & Permissions
* ⚙️ Application Settings

## 🏗️ Architecture

The frontend follows a **feature-based Angular architecture** with clear separation between UI, state, services, and domain models.

```text
Angular Application
│
├── Core
│   ├── Authentication
│   ├── Guards
│   ├── Interceptors
│   ├── Services
│   └── Models
│
├── Shared
│   ├── UI Components
│   ├── Directives
│   ├── Pipes
│   └── Validators
│
├── Layout
│   ├── Header
│   ├── Sidebar
│   └── Application Shell
│
└── Features
    ├── Dashboard
    ├── Medicines
    ├── Inventory
    ├── Purchases
    ├── POS
    ├── Sales
    ├── Customers
    ├── Orders
    ├── Notifications
    └── Reports
```

## 🔌 API-Ready Architecture

Although the backend is not implemented yet, the frontend is structured to support future API integration.

Current:

```text
Component
    ↓
Facade / State
    ↓
Service
    ↓
Mock Data
```

Future:

```text
Component
    ↓
Facade / State
    ↓
API Service
    ↓
.NET Web API
    ↓
Database
```

This approach allows the frontend to be developed independently while keeping the architecture ready for the future backend implementation.

## 🎯 Future Backend Stack

The planned backend will be developed using:

* ASP.NET Core Web API
* C#
* Clean Architecture
* Entity Framework Core
* SQL Server
* JWT Authentication
* Role-Based Authorization
* FluentValidation
* Serilog
* Redis
* Background Jobs
* Swagger / OpenAPI

The backend will eventually provide the authoritative business rules for inventory, batches, FEFO, sales, orders, authentication, authorization, and other domain operations.

## 📌 Project Status

**Current Status: 🚧 Frontend Development**

| Area                | Status |
| ------------------- | ------ |
| Angular Setup       | ✅      |
| Tailwind CSS        | ✅      |
| Application Shell   | ✅      |
| Responsive UI       | ✅      |
| Dashboard           | 🚧     |
| Medicine Management | 🚧     |
| Inventory           | 🚧     |
| POS                 | 🚧     |
| Online Orders       | 🚧     |
| Notifications       | 🚧     |
| Reports             | 🚧     |
| Backend API         | 🔜     |
| Database            | 🔜     |
| Authentication API  | 🔜     |
| Automated Testing   | 🔜     |
| CI/CD               | 🔜     |

## 💡 Why This Project?

This project is being developed as a practical demonstration of building a **real-world enterprise-style Angular application** rather than a collection of isolated CRUD screens.

The primary goals are to demonstrate:

* Modern Angular development
* Frontend architecture
* TypeScript best practices
* Component design
* State management
* Responsive UI development
* API integration patterns
* Scalable feature organization
* Enterprise application patterns

---

### ⚡ Built Fast. Designed to Scale.

**Initial frontend development:** ~3–4 hours
**Technology:** Angular + TypeScript + Tailwind CSS
**AI-assisted development:** Antigravity IDE
**Deployment:** Vercel

> This project is actively evolving. The current implementation represents the frontend foundation, with backend APIs, database integration, authentication, testing, and additional enterprise capabilities planned for subsequent development phases.
