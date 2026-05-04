import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  productId: number | null = null;
  loading = false;
  saving = false;
  errorMsg = '';
  successMsg = '';

  constructor(
    private fb: FormBuilder,
    private productSvc: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      sku: ['', Validators.required],
      name: ['', Validators.required],
      category: ['', Validators.required],
      brand: [''],
      unitOfMeasure: [''],
      description: [''],
      costPrice: [0, [Validators.required, Validators.min(0)]],
      sellingPrice: [0, [Validators.required, Validators.min(0)]],
      reorderLevel: [0, [Validators.required, Validators.min(0)]],
      maxStockLevel: [0, [Validators.required, Validators.min(0)]]
    });

    this.productId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEdit = !!this.productId;

    if (this.isEdit) {
      this.loading = true;
      this.productSvc.getById(this.productId!).subscribe({
        next: (p) => { this.form.patchValue(p); this.loading = false; },
        error: () => { this.errorMsg = 'Failed to load product.'; this.loading = false; }
      });
    }
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMsg = '';
    const data = this.form.value;
    const req = this.isEdit
      ? this.productSvc.update(this.productId!, data)
      : this.productSvc.create(data);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.successMsg = `Product ${this.isEdit ? 'updated' : 'created'} successfully!`;
        setTimeout(() => this.router.navigate(['/products']), 1200);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Failed to save product.';
      }
    });
  }
}
