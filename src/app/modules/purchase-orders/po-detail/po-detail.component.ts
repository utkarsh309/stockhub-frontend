import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PurchaseService } from '../../../services/purchase.service';
import { AuthService } from '../../../core/services/auth.service';
import { PurchaseOrder } from '../../../models/purchase-order.model';

@Component({
  selector: 'app-po-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, DatePipe],
  templateUrl: './po-detail.component.html',
  styleUrls: ['./po-detail.component.css']
})
export class PoDetailComponent implements OnInit {
  po: PurchaseOrder | null = null;
  loading = true;
  errorMsg = '';
  successMsg = '';
  savingReceive = false;
  receiveQty: number[] = [];

  canCreate = false;
  canApprove = false;
  canReceive = false;

  constructor(
    private purchaseSvc: PurchaseService,
    private auth: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.canCreate = this.auth.hasRole('ADMIN', 'OFFICER');
    this.canApprove = this.auth.hasRole('ADMIN', 'MANAGER');
    this.canReceive = this.auth.hasRole('ADMIN', 'MANAGER', 'STAFF');
    const id = +this.route.snapshot.params['id'];
    this.purchaseSvc.getById(id).subscribe({
      next: (d) => {
        this.po = d;
        this.receiveQty = (d.lineItems || []).map(i => i.receivedQty || 0);
        this.loading = false;
      },
      error: () => { this.errorMsg = 'Failed to load purchase order.'; this.loading = false; }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      DRAFT: 'badge-grey', PENDING: 'badge-warning',
      APPROVED: 'badge-info', RECEIVED: 'badge-success', CANCELLED: 'badge-danger'
    };
    return map[status] || 'badge-grey';
  }

  submit(): void {
    if (!this.po || !confirm('Submit this PO for approval?')) return;
    this.purchaseSvc.submit(this.po.poId).subscribe({
      next: () => { this.po!.status = 'PENDING'; this.successMsg = 'PO submitted for approval.'; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed.'; }
    });
  }

  approve(): void {
    if (!this.po || !confirm('Approve this PO?')) return;
    this.purchaseSvc.approve(this.po.poId).subscribe({
      next: () => { this.po!.status = 'APPROVED'; this.successMsg = 'PO approved.'; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed.'; }
    });
  }

  reject(): void {
    if (!this.po) return;
    const reason = prompt('Rejection reason (optional):');
    this.purchaseSvc.reject(this.po.poId, reason || '').subscribe({
      next: () => { this.po!.status = 'CANCELLED'; this.successMsg = 'PO rejected.'; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed.'; }
    });
  }

  cancel(): void {
    if (!this.po || !confirm('Cancel this PO?')) return;
    this.purchaseSvc.cancel(this.po.poId).subscribe({
      next: () => { this.po!.status = 'CANCELLED'; this.successMsg = 'PO cancelled.'; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed.'; }
    });
  }

  receiveGoods(): void {
    if (!this.po) return;
    this.purchaseSvc.receive(this.po.poId, []).subscribe({
      next: () => { this.po!.status = 'RECEIVED'; this.successMsg = 'Goods received.'; },
      error: (e) => { this.errorMsg = e.error?.message || 'Failed.'; }
    });
  }

  receiveWithQty(): void {
    if (!this.po) return;
    this.savingReceive = true;
    const lineItems = (this.po.lineItems || []).map((item, i) => ({
      lineItemId: item.lineItemId,
      receivedQty: this.receiveQty[i] || 0
    }));
    this.purchaseSvc.receive(this.po.poId, lineItems).subscribe({
      next: () => {
        this.savingReceive = false;
        this.po!.status = 'RECEIVED';
        this.successMsg = 'Goods received successfully!';
      },
      error: (e) => {
        this.savingReceive = false;
        this.errorMsg = e.error?.message || 'Failed to record receipt.';
      }
    });
  }
}
