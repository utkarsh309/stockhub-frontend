import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  searchTerm = '';
  selectedCategory = '';
  loading = true;
  errorMsg = '';
  canEdit = false;

  constructor(private productSvc: ProductService, private auth: AuthService) {}

  ngOnInit(): void {
    this.canEdit = this.auth.hasRole('ADMIN', 'MANAGER');
    this.load();
  }

  load(): void {
    this.loading = true;
    this.productSvc.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.filteredProducts = data;
        this.categories = [...new Set(data.map(p => p.category).filter(Boolean))];
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = 'Failed to load products. Please try again.';
        this.loading = false;
      }
    });
  }

  onSearch(): void { this.applyFilters(); }
  onFilter(): void { this.applyFilters(); }

  applyFilters(): void {
    let list = [...this.products];
    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t));
    }
    if (this.selectedCategory) {
      list = list.filter(p => p.category === this.selectedCategory);
    }
    this.filteredProducts = list;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.filteredProducts = [...this.products];
  }

  toggleStatus(p: Product): void {
  this.errorMsg = '';                          // clear before each attempt
  const action = p.isActive
    ? this.productSvc.deactivate(p.productId)
    : this.productSvc.activate(p.productId);
  action.subscribe({
    next: () => { p.isActive = !p.isActive; }, // update UI immediately
    error: () => { this.errorMsg = 'Failed to update product status.'; 
                   setTimeout(() => this.errorMsg = '', 3000); }
  });
}
}
