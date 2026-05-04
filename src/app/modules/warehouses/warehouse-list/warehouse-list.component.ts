import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { WarehouseService } from '../../../services/warehouse.service';
import { AuthService } from '../../../core/services/auth.service';
import { Warehouse } from '../../../models/warehouse.model';

@Component({
  selector: 'app-warehouse-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './warehouse-list.component.html',
  styleUrls: ['./warehouse-list.component.css']
})
export class WarehouseListComponent implements OnInit {
  warehouses: Warehouse[] = [];
  loading = true;
  errorMsg = '';
  successMsg = '';
  isAdmin = false;

  constructor(private warehouseSvc: WarehouseService, private auth: AuthService) {}

  ngOnInit(): void {
    this.isAdmin = this.auth.hasRole('ADMIN');
    this.load();
  }

  load(): void {
    this.loading = true;
    this.warehouseSvc.getAll().subscribe({
      next: (data) => { this.warehouses = data; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to load warehouses.'; this.loading = false; }
    });
  }

  deactivate(w: Warehouse): void {
    if (!confirm(`Deactivate warehouse "${w.name}"?`)) return;
    this.warehouseSvc.deactivate(w.warehouseId).subscribe({
      next: () => { w.isActive = false; this.successMsg = 'Warehouse deactivated.'; },
      error: () => { this.errorMsg = 'Failed to deactivate warehouse.'; }
    });
  }
}
