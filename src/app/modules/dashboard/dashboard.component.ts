import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProductService } from '../../services/product.service';
import { WarehouseService } from '../../services/warehouse.service';
import { PurchaseService } from '../../services/purchase.service';
import { AlertService } from '../../services/alert.service';
import { SupplierService } from '../../services/supplier.service';
import { StockService } from '../../services/stock.service';
import { StockLevel } from '../../models/stock.model';
import { Product } from '../../models/product.model';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  loading = true;
  userName = '';
  today = new Date();
  timeOfDay = '';
  lowStockItems: StockLevel[] = [];
  productMap: Record<number, Product | undefined> = {};

  stats = {
    totalProducts: 0,
    totalWarehouses: 0,
    lowStockItems: 0,
    pendingPOs: 0,
    unreadAlerts: 0,
    myPOs: 0,
    totalSuppliers: 0
  };

  constructor(
    private auth: AuthService,
    private productSvc: ProductService,
    private warehouseSvc: WarehouseService,
    private purchaseSvc: PurchaseService,
    private alertSvc: AlertService,
    private supplierSvc: SupplierService,
    private stockSvc: StockService
  ) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    this.userName = user?.name?.split(' ')[0] || 'User';
    const h = new Date().getHours();
    this.timeOfDay = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';

    const role = this.auth.getRole();
    const userId = this.auth.getUserId();

    // Load product map for name/SKU enrichment
    this.productSvc.getAll().subscribe({
      next: (products) => {
        this.productMap = {};
        products.forEach(p => this.productMap[p.productId] = p);
      },
      error: () => {}
    });

    if (role === 'ADMIN' || role === 'MANAGER') this.loadAdminManagerStats(userId);
    else if (role === 'OFFICER') this.loadOfficerStats(userId);
    else this.loadStaffStats(userId);
  }

  hasRole(...roles: string[]): boolean { return this.auth.hasRole(...roles); }

  private loadAdminManagerStats(userId: number): void {
    forkJoin({
      products: this.productSvc.getAll().pipe(catchError(() => of([]))),
      warehouses: this.warehouseSvc.getAll().pipe(catchError(() => of([]))),
      lowStock: this.stockSvc.getLowStock().pipe(catchError(() => of([]))),
      pendingPOs: this.purchaseSvc.getByStatus('PENDING').pipe(catchError(() => of([]))),
      alertCount: this.alertSvc.getUnreadCount(userId).pipe(catchError(() => of(0)))
    }).subscribe(({ products, warehouses, lowStock, pendingPOs, alertCount }) => {
      this.stats.totalProducts = (products as any[]).length;
      this.stats.totalWarehouses = (warehouses as any[]).length;
      this.stats.lowStockItems = (lowStock as any[]).length;
      this.lowStockItems = lowStock as StockLevel[];
      this.stats.pendingPOs = (pendingPOs as any[]).length;
      this.stats.unreadAlerts = alertCount as number;
      this.loading = false;
    });
  }

  private loadOfficerStats(userId: number): void {
    forkJoin({
      allPOs: this.purchaseSvc.getAll().pipe(catchError(() => of([]))),
      pendingPOs: this.purchaseSvc.getByStatus('PENDING').pipe(catchError(() => of([]))),
      suppliers: this.supplierSvc.getAll().pipe(catchError(() => of([])))
    }).subscribe(({ allPOs, pendingPOs, suppliers }) => {
      this.stats.myPOs = (allPOs as any[]).length;
      this.stats.pendingPOs = (pendingPOs as any[]).length;
      this.stats.totalSuppliers = (suppliers as any[]).length;
      this.loading = false;
    });
  }

  private loadStaffStats(userId: number): void {
    forkJoin({
      alertCount: this.alertSvc.getUnreadCount(userId).pipe(catchError(() => of(0))),
      lowStock: this.stockSvc.getLowStock().pipe(catchError(() => of([])))
    }).subscribe(({ alertCount, lowStock }) => {
      this.stats.unreadAlerts = alertCount as number;
      this.stats.lowStockItems = (lowStock as any[]).length;
      this.lowStockItems = lowStock as StockLevel[];
      this.loading = false;
    });
  }
}