import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./modules/auth/login/login.component').then(m => m.LoginComponent) },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./modules/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [authGuard]
      },
      {
        path: 'products',
        loadComponent: () => import('./modules/products/product-list/product-list.component').then(m => m.ProductListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'products/new',
        loadComponent: () => import('./modules/products/product-form/product-form.component').then(m => m.ProductFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','MANAGER'] }
      },
      {
        path: 'products/edit/:id',
        loadComponent: () => import('./modules/products/product-form/product-form.component').then(m => m.ProductFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','MANAGER'] }
      },
      {
        path: 'warehouses',
        loadComponent: () => import('./modules/warehouses/warehouse-list/warehouse-list.component').then(m => m.WarehouseListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'warehouses/new',
        loadComponent: () => import('./modules/warehouses/warehouse-form/warehouse-form.component').then(m => m.WarehouseFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN'] }
      },
      {
        path: 'warehouses/edit/:id',
        loadComponent: () => import('./modules/warehouses/warehouse-form/warehouse-form.component').then(m => m.WarehouseFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN'] }
      },
      {
        path: 'stock',
        loadComponent: () => import('./modules/stock/stock-list/stock-list.component').then(m => m.StockListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'suppliers',
        loadComponent: () => import('./modules/suppliers/supplier-list/supplier-list.component').then(m => m.SupplierListComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','OFFICER'] }
      },
      {
        path: 'suppliers/new',
        loadComponent: () => import('./modules/suppliers/supplier-form/supplier-form.component').then(m => m.SupplierFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','OFFICER'] }
      },
      {
        path: 'suppliers/edit/:id',
        loadComponent: () => import('./modules/suppliers/supplier-form/supplier-form.component').then(m => m.SupplierFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','OFFICER'] }
      },
      {
        path: 'purchase-orders',
        loadComponent: () => import('./modules/purchase-orders/po-list/po-list.component').then(m => m.PoListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'purchase-orders/new',
        loadComponent: () => import('./modules/purchase-orders/po-form/po-form.component').then(m => m.PoFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','OFFICER'] }
      },
      {
        path: 'purchase-orders/:id',
        loadComponent: () => import('./modules/purchase-orders/po-detail/po-detail.component').then(m => m.PoDetailComponent),
        canActivate: [authGuard]
      },
      {
        path: 'movements',
        loadComponent: () => import('./modules/movements/movement-list/movement-list.component').then(m => m.MovementListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'alerts',
        loadComponent: () => import('./modules/alerts/alert-list/alert-list.component').then(m => m.AlertListComponent),
        canActivate: [authGuard]
      },
      {
        path: 'reports',
        loadComponent: () => import('./modules/reports/report-dashboard/report-dashboard.component').then(m => m.ReportDashboardComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN','MANAGER'] }
      },
      {
        path: 'admin/users',
        loadComponent: () => import('./modules/admin/user-list/user-list.component').then(m => m.UserListComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/users/new',
        loadComponent: () => import('./modules/admin/user-form/user-form.component').then(m => m.UserFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN'] }
      },
      {
        path: 'admin/users/edit/:id',
        loadComponent: () => import('./modules/admin/user-form/user-form.component').then(m => m.UserFormComponent),
        canActivate: [authGuard], data: { roles: ['ADMIN'] }
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
