import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupplierService } from '../../../services/supplier.service';
import { AuthService } from '../../../core/services/auth.service';
import { Supplier } from '../../../models/supplier.model';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './supplier-list.component.html',
  styleUrls: ['./supplier-list.component.css']
})
export class SupplierListComponent implements OnInit {
  suppliers: Supplier[] = [];
  filtered: Supplier[] = [];
  searchTerm = '';
  loading = true;
  errorMsg = '';
  successMsg = '';
  isAdmin = false;
  ratingSupplier: Supplier | null = null;
  selectedRating = 0;

  constructor(private supplierSvc: SupplierService, private auth: AuthService) {}

  ngOnInit(): void {
    this.isAdmin = this.auth.hasRole('ADMIN');
    this.load();
  }

  load(): void {
    this.loading = true;
    this.supplierSvc.getAll().subscribe({
      next: (d) => { this.suppliers = d; this.filtered = d; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to load suppliers.'; this.loading = false; }
    });
  }

  onSearch(): void {
    const t = this.searchTerm.toLowerCase();
    this.filtered = this.suppliers.filter(s =>
      s.name.toLowerCase().includes(t) ||
      (s.city || '').toLowerCase().includes(t) ||
      (s.country || '').toLowerCase().includes(t)
    );
  }

  clearFilters(): void { this.searchTerm = ''; this.filtered = [...this.suppliers]; }

  openRating(s: Supplier): void { this.ratingSupplier = s; this.selectedRating = Math.round(s.rating || 0); }
  closeRating(): void { this.ratingSupplier = null; this.selectedRating = 0; }

  submitRating(): void {
    if (!this.ratingSupplier || this.selectedRating === 0) return;
    this.supplierSvc.rate(this.ratingSupplier.supplierId, this.selectedRating).subscribe({
      next: () => { this.successMsg = 'Rating submitted!'; this.closeRating(); this.load(); },
      error: () => { this.errorMsg = 'Failed to submit rating.'; this.closeRating(); }
    });
  }

  deactivate(s: Supplier): void {
    if (!confirm(`Deactivate supplier "${s.name}"?`)) return;
    this.supplierSvc.deactivate(s.supplierId).subscribe({
      next: () => { s.isActive = false; this.successMsg = 'Supplier deactivated.'; },
      error: () => { this.errorMsg = 'Failed to deactivate.'; }
    });
  }
  activate(s: Supplier): void {
  if (!confirm(`Activate supplier "${s.name}"?`)) return;
  this.supplierSvc.activate(s.supplierId).subscribe({
    next: () => { s.isActive = true; this.successMsg = 'Supplier activated.'; },
    error: () => { this.errorMsg = 'Failed to activate.'; }
  });
  }

}
