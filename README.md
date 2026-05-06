# StockHub — Frontend

**Trainee:** Utkarsh  
**Project:** StockHub Inventory Management System — Angular Frontend  
**Angular Version:** 17  
**Last Updated:** May 2026

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Getting Started](#getting-started)
5. [Application Architecture](#application-architecture)
6. [Modules & Features](#modules--features)
7. [Role-Based Access Control](#role-based-access-control)
8. [API Integration](#api-integration)
9. [Authentication & Security](#authentication--security)
10. [Data Models](#data-models)
11. [Shared Components](#shared-components)
12. [Running Tests](#running-tests)
13. [Build & Deployment](#build--deployment)
14. [Available NPM Scripts](#available-npm-scripts)

---

## Project Overview

StockHub is a full-stack inventory management system. This repository contains the **Angular 17 frontend** that communicates with a Spring Boot backend running on `http://localhost:8080`.

The application enables businesses to manage their warehouse inventory, track stock levels, handle purchase orders, monitor supplier relationships, and generate valuation reports — all from a single, role-aware interface.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Angular | ^17.0.0 | Core frontend framework |
| TypeScript | ~5.2.2 | Language |
| Bootstrap | ^5.3.2 | UI styling and layout |
| Bootstrap Icons | ^1.11.3 | Icon library |
| RxJS | ~7.8.0 | Reactive data streams |
| Angular CDK | ^17.0.0 | Component primitives |
| Jest | ^29.7.0 | Unit testing |
| jest-preset-angular | ^14.1.0 | Angular Jest integration |

---

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── app.component.ts          # Root component
│   │   ├── app.config.ts             # App-level providers
│   │   ├── app.routes.ts             # All route definitions
│   │   │
│   │   ├── core/
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts     # Route protection & role checks
│   │   │   ├── interceptors/
│   │   │   │   └── jwt.interceptor.ts # Attaches JWT to all HTTP requests
│   │   │   └── services/
│   │   │       └── auth.service.ts   # Login, logout, user session
│   │   │
│   │   ├── models/                   # TypeScript interfaces
│   │   │   ├── alert.model.ts
│   │   │   ├── movement.model.ts
│   │   │   ├── product.model.ts
│   │   │   ├── purchase-order.model.ts
│   │   │   ├── report.model.ts
│   │   │   ├── stock.model.ts
│   │   │   ├── supplier.model.ts
│   │   │   ├── user.model.ts
│   │   │   └── warehouse.model.ts
│   │   │
│   │   ├── modules/                  # Feature modules (lazy-loaded)
│   │   │   ├── admin/
│   │   │   │   ├── user-list/        # View & manage all users
│   │   │   │   └── user-form/        # Create & edit users
│   │   │   ├── alerts/
│   │   │   │   └── alert-list/       # View, read, acknowledge alerts
│   │   │   ├── auth/
│   │   │   │   └── login/            # Login page
│   │   │   ├── dashboard/            # Role-based home dashboard
│   │   │   ├── movements/
│   │   │   │   └── movement-list/    # Stock movement history
│   │   │   ├── products/
│   │   │   │   ├── product-list/     # Browse products
│   │   │   │   └── product-form/     # Add & edit products
│   │   │   ├── purchase-orders/
│   │   │   │   ├── po-list/          # All purchase orders
│   │   │   │   ├── po-form/          # Create a new PO
│   │   │   │   └── po-detail/        # View PO details & receive stock
│   │   │   ├── reports/
│   │   │   │   └── report-dashboard/ # Inventory valuation & movement reports
│   │   │   ├── stock/
│   │   │   │   ├── stock-list/       # Stock levels by warehouse
│   │   │   │   └── stock-operations/ # Add, deduct, transfer, write-off
│   │   │   ├── suppliers/
│   │   │   │   ├── supplier-list/    # Browse suppliers
│   │   │   │   └── supplier-form/    # Add & edit suppliers
│   │   │   └── warehouses/
│   │   │       ├── warehouse-list/   # View warehouses
│   │   │       └── warehouse-form/   # Add & edit warehouses
│   │   │
│   │   ├── services/                 # Feature-level HTTP services
│   │   │   ├── alert.service.ts
│   │   │   ├── movement.service.ts
│   │   │   ├── product.service.ts
│   │   │   ├── purchase.service.ts
│   │   │   ├── report.service.ts
│   │   │   ├── stock.service.ts
│   │   │   ├── supplier.service.ts
│   │   │   └── warehouse.service.ts
│   │   │
│   │   └── shared/
│   │       ├── components/
│   │       │   ├── layout/           # Main shell with sidebar & navbar
│   │       │   ├── navbar/           # Top navigation bar
│   │       │   └── sidebar/          # Collapsible side navigation
│   │       └── pipes/
│   │           └── role.pipe.ts      # Formats role strings for display
│   │
│   ├── __tests__/                    # Jest unit test files
│   │   ├── alert.service.spec.ts
│   │   ├── auth.guard.spec.ts
│   │   ├── auth.service.spec.ts
│   │   ├── jwt.interceptor.spec.ts
│   │   ├── product.service.spec.ts
│   │   ├── purchase.service.spec.ts
│   │   ├── role.pipe.spec.ts
│   │   ├── stock.service.spec.ts
│   │   ├── supplier.service.spec.ts
│   │   └── warehouse.service.spec.ts
│   │
│   ├── index.html
│   └── main.ts
│
├── angular.json
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **Angular CLI** v17 (`npm install -g @angular/cli`)
- Backend API running at `http://localhost:8080`

### Installation

```bash
# 1. Navigate into the project
cd frontend

# 2. Install all dependencies
npm install

# 3. Start the development server
npm start
```

The app will be served at **`http://localhost:4200`**.

> **Note:** The backend Spring Boot API must be running on port `8080` before you launch the frontend. All API calls target `http://localhost:8080/api/...`.

---

## Application Architecture

StockHub uses **Angular 17's standalone component architecture** — there are no NgModules. All components are declared with `standalone: true` and lazy-loaded directly from the router.

### Key patterns used:

- **Lazy-loaded routes** — Each feature component is loaded on demand using `loadComponent()` to keep the initial bundle small.
- **Functional guards** — `authGuard` is written as a `CanActivateFn` (Angular's modern functional guard API).
- **Functional interceptors** — `jwtInterceptor` is a `HttpInterceptorFn` that attaches the Bearer token to every outgoing request automatically.
- **RxJS `forkJoin`** — Used in the Dashboard to fire multiple API calls in parallel and wait for all responses before rendering.
- **`localStorage` for session** — After login, the JWT token, user ID, email, role, and name are stored in `localStorage`. These are read back on every page load to restore the session.

---

## Modules & Features

### 🏠 Dashboard (`/dashboard`)
The home screen that renders a different view depending on the logged-in user's role.

- **Admin / Manager** — Sees total products, total warehouses, pending purchase orders, unread alerts, and a live low-stock warning list.
- **Officer** — Sees total purchase orders, pending POs, and total suppliers.
- **Staff** — Sees unread alerts and low-stock item count.

### 📦 Products (`/products`)
- List all products with SKU, category, pricing, and reorder level.
- Create and edit products (Admin and Manager only).

### 🏭 Warehouses (`/warehouses`)
- List all warehouses.
- Create and edit warehouses (Admin only).

### 📊 Stock (`/stock`)
- View stock levels per warehouse, including total, reserved, and available quantities.
- **Stock Operations** — Add stock, deduct stock, transfer between warehouses, adjust quantities, or write off damaged/lost stock.

### 🚚 Suppliers (`/suppliers`)
- List, create, and edit supplier records (Admin and Officer).

### 🛒 Purchase Orders (`/purchase-orders`)
- List all purchase orders filterable by status (DRAFT, PENDING, APPROVED, RECEIVED, CANCELLED).
- Create new POs with line items (Admin and Officer).
- View PO detail — see individual line items and trigger receiving of goods.

### 🔄 Movements (`/movements`)
- Read-only log of all stock movement history across all warehouses.

### 🔔 Alerts (`/alerts`)
- View alerts directed at the logged-in user.
- Mark individual alerts as read or acknowledged.
- Mark all alerts as read in one click.
- Alerts have three severity levels: **INFO**, **WARNING**, and **CRITICAL**.

### 📈 Reports (`/reports`)
- **Inventory Valuation** — View total stock value, optionally filtered by warehouse and date.
- **Top-Moving Products** — Products with the highest movement frequency.
- **Slow-Moving Products** — Products with low activity.
- **Dead Stock** — Products with zero movement.
- Trigger a snapshot to capture current valuation state.
- Access restricted to Admin and Manager.

### 👤 Admin — User Management (`/admin/users`)
- List all registered users with their role, department, and active status.
- Create new users with a specific role assignment.
- Edit existing user profiles.
- Activate or deactivate user accounts.
- Admin only.

---

## Role-Based Access Control

The application supports four roles. Access to routes and UI elements is controlled by the `authGuard` and by conditional rendering in templates using `hasRole(...)`.

| Role | Access Level |
|---|---|
| `ADMIN` | Full access to all features including user management, warehouse management, and reports |
| `MANAGER` | Products, stock, reports, dashboard stats |
| `OFFICER` | Suppliers, purchase orders, movements |
| `STAFF` | Stock view, alerts, movement log |

Routes that require a specific role use the `data: { roles: [...] }` property on the route definition. The `authGuard` reads this and redirects unauthorized users to the dashboard.

```typescript
// Example restricted route
{
  path: 'admin/users',
  loadComponent: () => import(...),
  canActivate: [authGuard],
  data: { roles: ['ADMIN'] }
}
```

---

## API Integration

All HTTP services are located in `src/app/services/` and `src/app/core/services/`. The base API URL is `http://localhost:8080/api`.

| Service | Base Path | Responsibility |
|---|---|---|
| `AuthService` | `/api/auth` | Login, register, user CRUD, activate/deactivate |
| `ProductService` | `/api/products` | CRUD for products |
| `WarehouseService` | `/api/warehouses` | CRUD for warehouses |
| `StockService` | `/api/stock` | Stock levels, add/deduct/transfer/write-off |
| `SupplierService` | `/api/suppliers` | CRUD for suppliers |
| `PurchaseService` | `/api/purchase-orders` | PO CRUD, status updates, receiving |
| `AlertService` | `/api/alerts` | Fetch, read, acknowledge alerts |
| `MovementService` | `/api/movements` | Stock movement history |
| `ReportService` | `/api/reports` | Valuation, snapshots, top/slow/dead stock |

---

## Authentication & Security

### Login Flow
1. User submits email and password on `/login`.
2. `AuthService.login()` posts credentials to `/api/auth/login`.
3. The response contains a JWT token, user ID, email, role, and full name.
4. All values are stored in `localStorage`.
5. The user is redirected to `/dashboard`.

### JWT Interceptor
The `jwtInterceptor` intercepts every outgoing `HttpClient` request and attaches the `Authorization: Bearer <token>` header automatically. If a `401 Unauthorized` response is received, it clears `localStorage` and redirects the user to `/login`.

### Auth Guard
The `authGuard` runs before any protected route activates. It checks:
1. Is the user logged in (token present in `localStorage`)?
2. If the route has a `roles` restriction, does the user's role match?

If either check fails, the user is redirected to `/login` or `/dashboard` respectively.

### Logout
Calling `AuthService.logout()` clears all `localStorage` entries and navigates to `/login`.

---

## Data Models

All TypeScript interfaces are defined in `src/app/models/`.

### `User`
```typescript
{
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'MANAGER' | 'OFFICER' | 'STAFF';
  department?: string;
  isActive: boolean;
}
```

### `Product`
```typescript
{
  productId: number;
  sku: string;
  name: string;
  category: string;
  brand?: string;
  unitOfMeasure?: string;
  costPrice: number;
  sellingPrice: number;
  reorderLevel: number;
  maxStockLevel: number;
  isActive: boolean;
}
```

### `StockLevel`
```typescript
{
  stockId: number;
  warehouseId: number;
  productId: number;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
}
```

### `PurchaseOrder`
```typescript
{
  poId: number;
  supplierId: number;
  warehouseId: number;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'RECEIVED' | 'CANCELLED';
  totalAmount: number;
  expectedDate?: string;
  lineItems?: LineItem[];
}
```

### `Alert`
```typescript
{
  alertId: number;
  recipientId: number;
  alertType: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  isRead: boolean;
  isAcknowledged: boolean;
}
```

---

## Shared Components

### `LayoutComponent`
The outer shell that wraps all authenticated pages. It renders the `SidebarComponent` and `NavbarComponent` and provides the `<router-outlet>` where feature pages load.

### `SidebarComponent`
Collapsible left navigation panel. Renders navigation links conditionally based on the logged-in user's role using `hasRole(...)`. Also shows the live unread alert count badge fetched from the API on init.

### `NavbarComponent`
Top navigation bar with the user's name and a logout button.

### `RolePipe`
A custom Angular pipe that transforms raw role strings (`ADMIN`, `MANAGER`, etc.) into human-readable labels (`Administrator`, `Inv. Manager`, etc.) for display in templates.

---

## Running Tests

The project uses **Jest** for unit testing via `jest-preset-angular`.

### Run all tests once
```bash
npm run test:jest
```

### Run tests in watch mode (re-runs on file changes)
```bash
npm run test:jest:watch
```

### Run tests with coverage report
```bash
npm run test:jest:coverage
```

Coverage output is written to `coverage/` in HTML, LCOV, and JSON formats.

### Test files covered

| Test File | What It Tests |
|---|---|
| `auth.service.spec.ts` | Login, logout, token storage, role checks, user CRUD |
| `auth.guard.spec.ts` | Route guard logic for unauthenticated and unauthorized users |
| `jwt.interceptor.spec.ts` | Token attachment and 401 redirect behavior |
| `product.service.spec.ts` | Product CRUD API calls |
| `stock.service.spec.ts` | Stock operations (add, deduct, transfer, write-off) |
| `supplier.service.spec.ts` | Supplier CRUD API calls |
| `purchase.service.spec.ts` | Purchase order creation, status updates, receiving |
| `alert.service.spec.ts` | Fetching, marking read, and acknowledging alerts |
| `warehouse.service.spec.ts` | Warehouse CRUD API calls |
| `role.pipe.spec.ts` | Role string formatting pipe |

---

## Build & Deployment

### Development build (with file watching)
```bash
npm run watch
```

### Production build
```bash
npm run build
```

Output is placed in the `dist/` directory. Serve this folder using any static file server or configure it in your backend.

---

## Available NPM Scripts

| Script | Command | Description |
|---|---|---|
| `start` | `ng serve` | Launch dev server on port 4200 |
| `build` | `ng build` | Production build to `dist/` |
| `watch` | `ng build --watch` | Dev build with live file watching |
| `test` | `ng test` | Run tests with Karma (built-in Angular) |
| `test:jest` | `jest` | Run all Jest tests once |
| `test:jest:watch` | `jest --watch` | Run Jest in interactive watch mode |
| `test:jest:coverage` | `jest --coverage` | Run Jest and generate coverage report |

---

## Notes for Development

- The backend base URL is hardcoded to `http://localhost:8080` in each service file. To point to a different environment, update the `private base` or `private apiUrl` property in each service, or introduce Angular environment files.
- All components use the standalone pattern — if you create a new component, add `standalone: true` and import any dependencies directly in the component's `imports` array rather than in an NgModule.
- The `normalizeUser()` helper in `AuthService` exists to handle inconsistent field naming (`isActive` vs `active`) from the backend — keep this in mind if the API response shape changes.
- Bootstrap 5 classes are used throughout the templates for layout and styling. Bootstrap Icons classes (e.g., `bi bi-box`) are used for all icons.
