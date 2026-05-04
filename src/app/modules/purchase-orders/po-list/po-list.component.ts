import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseService } from '../../../services/purchase.service';
import { AuthService } from '../../../core/services/auth.service';
import { PurchaseOrder } from '../../../models/purchase-order.model';

@Component({
  selector: 'app-po-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, DatePipe],
  templateUrl: './po-list.component.html',
  styleUrls: ['./po-list.component.css']
})
export class PoListComponent implements OnInit {
  orders: PurchaseOrder[] = [];
  filtered: PurchaseOrder[] = [];
  selectedStatus = '';
  loading = true;
  errorMsg = '';
  successMsg = '';

  canCreate = false;
  canApprove = false;
  canReceive = false;

  constructor(private purchaseSvc: PurchaseService, private auth: AuthService) {}

  ngOnInit(): void {
    this.canCreate = this.auth.hasRole('ADMIN', 'OFFICER');
    this.canApprove = this.auth.hasRole('ADMIN', 'MANAGER');
    this.canReceive = this.auth.hasRole('ADMIN', 'MANAGER', 'STAFF');
    this.load();
  }

  load(): void {
    this.loading = true;
    this.purchaseSvc.getAll().subscribe({
      next: (d) => { this.orders = d; this.filtered = d; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to load purchase orders.'; this.loading = false; }
    });
  }

  applyFilter(): void {
    this.filtered = this.selectedStatus
      ? this.orders.filter(o => o.status === this.selectedStatus)
      : [...this.orders];
  }

  clearFilter(): void { this.selectedStatus = ''; this.filtered = [...this.orders]; }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      DRAFT: 'badge-grey',
      PENDING: 'badge-warning',
      APPROVED: 'badge-info',
      RECEIVED: 'badge-success',
      CANCELLED: 'badge-danger'
    };
    return map[status] || 'badge-grey';
  }

  submit(po: PurchaseOrder): void {
    if (!confirm('Submit this PO for approval?')) return;
    this.purchaseSvc.submit(po.poId).subscribe({
      next: () => { po.status = 'PENDING'; this.successMsg = `PO #${po.poId} submitted for approval.`; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed to submit PO.'; }
    });
  }

  approve(po: PurchaseOrder): void {
    if (!confirm('Approve this purchase order?')) return;
    this.purchaseSvc.approve(po.poId).subscribe({
      next: () => { po.status = 'APPROVED'; this.successMsg = `PO #${po.poId} approved.`; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed to approve PO.'; }
    });
  }

  reject(po: PurchaseOrder): void {
    const reason = prompt('Enter rejection reason (optional):');
    this.purchaseSvc.reject(po.poId, reason || '').subscribe({
      next: () => { po.status = 'CANCELLED'; this.successMsg = `PO #${po.poId} rejected.`; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed to reject PO.'; }
    });
  }

  receiveGoods(po: PurchaseOrder): void {
    if (!confirm('Mark this PO as goods received?')) return;
    this.purchaseSvc.receive(po.poId, []).subscribe({
      next: () => { po.status = 'RECEIVED'; this.successMsg = `PO #${po.poId} marked as received.`; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed to receive goods.'; }
    });
  }

  cancel(po: PurchaseOrder): void {
    if (!confirm('Cancel this purchase order?')) return;
    this.purchaseSvc.cancel(po.poId).subscribe({
      next: () => { po.status = 'CANCELLED'; this.successMsg = `PO #${po.poId} cancelled.`; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed to cancel PO.'; }
    });
  }
}
