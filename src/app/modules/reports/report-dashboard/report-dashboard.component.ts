import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ReportService } from '../../../services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import { WarehouseService } from '../../../services/warehouse.service';
import { ProductService } from '../../../services/product.service';
import { Product } from '../../../models/product.model';

function toNumber(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') return parseFloat(val) || 0;
  if (typeof val === 'object') {
    if (val.value !== undefined) return parseFloat(val.value) || 0;
    if (val.amount !== undefined) return parseFloat(val.amount) || 0;
    return parseFloat(String(val)) || 0;
  }
  return 0;
}

@Component({
  selector: 'app-report-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './report-dashboard.component.html',
  styleUrls: ['./report-dashboard.component.css']
})
export class ReportDashboardComponent implements OnInit {
  activeTab = 'valuation';
  isAdmin = false;
  snapshotting = false;
  successMsg = '';
  errorMsg = '';

  // Valuation
  valuationDate = '';
  totalValue = 0;
  valuationRows: any[] = [];
  loadingVal = false;

  // Top Moving
  topMoving: any[] = [];
  loadingTop = false;

  // Slow Moving
  slowMoving: any[] = [];
  loadingSlow = false;

  // Dead Stock
  deadStock: any[] = [];
  loadingDead = false;

  // Product lookup map
  productMap: Record<number, Product | undefined> = {};

  constructor(
    private reportSvc: ReportService,
    private auth: AuthService,
    private warehouseSvc: WarehouseService,
    private productSvc: ProductService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.auth.hasRole('ADMIN');
    // Load product map once for name/SKU enrichment
    this.productSvc.getAll().subscribe({
      next: (products) => {
        this.productMap = {};
        products.forEach(p => this.productMap[p.productId] = p);
      },
      error: () => {}
    });
    this.loadValuation();
  }

  setTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'valuation' && this.totalValue === 0) this.loadValuation();
    if (tab === 'top' && this.topMoving.length === 0) this.loadTopMoving();
    if (tab === 'slow' && this.slowMoving.length === 0) this.loadSlowMoving();
    if (tab === 'dead' && this.deadStock.length === 0) this.loadDeadStock();
  }

  loadValuation(): void {
    this.loadingVal = true;
    this.reportSvc.getValuation(this.valuationDate || undefined).subscribe({
      next: (d: any) => {
        this.totalValue = toNumber(d?.totalValue ?? d);
        this.loadingVal = false;

        this.warehouseSvc.getAll().subscribe({
          next: (warehouses) => {
            if (warehouses.length === 0) { this.valuationRows = []; return; }
            const calls = warehouses.map(w =>
              this.reportSvc.getValuationByWarehouse(w.warehouseId, this.valuationDate || undefined)
            );
            forkJoin(calls).subscribe({
              next: (results) => {
                this.valuationRows = results.map((r: any, i: number) => ({
                  warehouseId: warehouses[i].warehouseId,
                  warehouseName: warehouses[i].name,
                  stockValue: toNumber(r?.totalValue)
                }));
              },
              error: () => { this.valuationRows = []; }
            });
          },
          error: () => { this.valuationRows = []; }
        });
      },
      error: () => { this.loadingVal = false; }
    });
  }

  loadTopMoving(): void {
    this.loadingTop = true;
    this.reportSvc.getTopMoving().subscribe({
      next: (d) => {
        this.topMoving = (d || []).map((p: any) => ({
          ...p,
          // ✅ backend field is totalMovements not totalMoved
          totalMoved: toNumber(p.totalMovements),
          // ✅ enrich with product name and SKU
          productName: this.productMap[p.productId]?.name || '—',
          sku: this.productMap[p.productId]?.sku || '—'
        }));
        this.loadingTop = false;
      },
      error: () => { this.loadingTop = false; }
    });
  }

  loadSlowMoving(): void {
    this.loadingSlow = true;
    this.reportSvc.getSlowMoving().subscribe({
      next: (d) => {
        this.slowMoving = (d || []).map((p: any) => ({
          ...p,
          totalMoved: toNumber(p.totalMovements),
          // ✅ enrich with product name and SKU
          productName: this.productMap[p.productId]?.name || '—',
          sku: this.productMap[p.productId]?.sku || '—'
        }));
        this.loadingSlow = false;
      },
      error: () => { this.loadingSlow = false; }
    });
  }

  loadDeadStock(): void {
    this.loadingDead = true;
    this.reportSvc.getDeadStock().subscribe({
      next: (d) => {
        this.deadStock = (d || []).map((p: any) => ({
          ...p,
          totalMoved: toNumber(p.totalMovements),
          // ✅ enrich with product name and SKU
          productName: this.productMap[p.productId]?.name || '—',
          sku: this.productMap[p.productId]?.sku || '—'
        }));
        this.loadingDead = false;
      },
      error: () => { this.loadingDead = false; }
    });
  }

  takeSnapshot(): void {
    this.snapshotting = true;
    this.errorMsg = '';
    this.reportSvc.takeSnapshot().subscribe({
      next: () => {
        this.snapshotting = false;
        this.successMsg = 'Inventory snapshot taken successfully!';
        setTimeout(() => this.successMsg = '', 3000);
        this.loadValuation();
      },
      error: (e) => {
        this.snapshotting = false;
        this.errorMsg = e.error?.message || 'Failed to take snapshot.';
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }
}