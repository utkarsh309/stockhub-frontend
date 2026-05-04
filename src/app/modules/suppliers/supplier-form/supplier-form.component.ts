import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { SupplierService } from '../../../services/supplier.service';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './supplier-form.component.html',
  styleUrls: ['./supplier-form.component.css']
})
export class SupplierFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  supplierId: number | null = null;
  loading = false;
  saving = false;
  errorMsg = '';
  successMsg = '';

  constructor(
    private fb: FormBuilder,
    private supplierSvc: SupplierService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      contactPerson: [''],
      email: ['', Validators.email],
      phone: [''],
      city: [''],
      country: [''],
      paymentTerms: [''],
      leadTimeDays: [0]
    });

    this.supplierId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEdit = !!this.supplierId;

    if (this.isEdit) {
      this.loading = true;
      this.supplierSvc.getById(this.supplierId!).subscribe({
        next: (s) => { this.form.patchValue(s); this.loading = false; },
        error: () => { this.errorMsg = 'Failed to load supplier.'; this.loading = false; }
      });
    }
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMsg = '';
    const req = this.isEdit
      ? this.supplierSvc.update(this.supplierId!, this.form.value)
      : this.supplierSvc.create(this.form.value);
    req.subscribe({
      next: () => {
        this.saving = false;
        this.successMsg = `Supplier ${this.isEdit ? 'updated' : 'created'} successfully!`;
        setTimeout(() => this.router.navigate(['/suppliers']), 1200);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Failed to save supplier.';
      }
    });
  }
}
