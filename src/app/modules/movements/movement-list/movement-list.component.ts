import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovementService } from '../../../services/movement.service';
import { Movement } from '../../../models/movement.model';

@Component({
  selector: 'app-movement-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './movement-list.component.html',
  styleUrls: ['./movement-list.component.css']
})
export class MovementListComponent implements OnInit {
  movements: Movement[] = [];
  filterProductId: number | null = null;
  filterWarehouseId: number | null = null;
  filterType = '';
  loading = true;
  errorMsg = '';

  constructor(private movementSvc: MovementService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.movementSvc.getAll().subscribe({
      next: (d) => { this.movements = d; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to load movements.'; this.loading = false; }
    });
  }

  applyFilter(): void {
    this.loading = true;
    if (this.filterProductId) {
      this.movementSvc.getByProduct(this.filterProductId).subscribe({
        next: (d) => { this.movements = d; this.loading = false; },
        error: () => { this.loading = false; }
      });
    } else if (this.filterWarehouseId) {
      this.movementSvc.getByWarehouse(this.filterWarehouseId).subscribe({
        next: (d) => { this.movements = d; this.loading = false; },
        error: () => { this.loading = false; }
      });
    } else if (this.filterType) {
      this.movementSvc.getByType(this.filterType).subscribe({
        next: (d) => { this.movements = d; this.loading = false; },
        error: () => { this.loading = false; }
      });
    } else {
      this.load();
    }
  }

  clearFilter(): void {
    this.filterProductId = null;
    this.filterWarehouseId = null;
    this.filterType = '';
    this.load();
  }

  isInbound(type: string): boolean {
    return ['STOCK_IN', 'TRANSFER_IN', 'RETURN', 'ADJUSTMENT'].includes(type);
  }

  getTypeClass(type: string): string {
    const map: Record<string, string> = {
      STOCK_IN: 'badge-success',
      STOCK_OUT: 'badge-danger',
      TRANSFER_IN: 'badge-info',
      TRANSFER_OUT: 'badge-warning',
      ADJUSTMENT: 'badge-secondary',
      WRITE_OFF: 'badge-danger',
      RETURN: 'badge-primary'
    };
    return map[type] || 'badge-grey';
  }
}
