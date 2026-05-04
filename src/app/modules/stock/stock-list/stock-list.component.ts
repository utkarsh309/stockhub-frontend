import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService } from '../../../services/stock.service';
import { WarehouseService } from '../../../services/warehouse.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../services/product.service';
import { StockLevel } from '../../../models/stock.model';
import { Warehouse } from '../../../models/warehouse.model';
import { Product } from '../../../models/product.model';
import { StockOperationsComponent } from '../stock-operations/stock-operations.component';

@Component({
  selector: 'app-stock-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, StockOperationsComponent],
  templateUrl: './stock-list.component.html',
  styleUrls: ['./stock-list.component.css']
})
export class StockListComponent implements OnInit {
  activeTab = 'stock';
  warehouses: Warehouse[] = [];
  stockLevels: StockLevel[] = [];
  lowStockItems: StockLevel[] = [];
  selectedWarehouseId: any = '';
  loading = false;
  loadingLow = false;
  canOperate = false;
  productMap: Record<number, Product | undefined> = {};

  constructor(
    private stockSvc: StockService,
    private warehouseSvc: WarehouseService,
    private auth: AuthService,
    private productSvc: ProductService
  ) {}

  ngOnInit(): void {
    this.canOperate = this.auth.hasRole('ADMIN', 'MANAGER', 'STAFF');
    this.warehouseSvc.getAll().subscribe({ next: d => this.warehouses = d, error: () => {} });
    this.productSvc.getAll().subscribe({
      next: (products) => {
        this.productMap = {};
        products.forEach(p => this.productMap[p.productId] = p);
      },
      error: () => {}
    });
  }

  loadStock(): void {
    if (!this.selectedWarehouseId) return;
    this.loading = true;
    this.stockSvc.getByWarehouse(+this.selectedWarehouseId).subscribe({
      next: (d) => { this.stockLevels = d; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  loadLowStock(): void {
    this.loadingLow = true;
    this.stockSvc.getLowStock().subscribe({
      next: (d) => { this.lowStockItems = d; this.loadingLow = false; },
      error: () => { this.loadingLow = false; }
    });
  }
}