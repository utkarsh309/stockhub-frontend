import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { WarehouseService } from '../../../services/warehouse.service';

@Component({
  selector: 'app-warehouse-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './warehouse-form.component.html',
  styleUrls: ['./warehouse-form.component.css']
})
export class WarehouseFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  warehouseId: number | null = null;
  loading = false;
  saving = false;
  errorMsg = '';
  successMsg = '';

  constructor(private fb: FormBuilder, private warehouseSvc: WarehouseService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      location: ['', Validators.required],
      address: [''],
      capacity: [0, [Validators.required, Validators.min(1)]],
      phone: ['']
    });
    this.warehouseId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEdit = !!this.warehouseId;
    if (this.isEdit) {
      this.loading = true;
      this.warehouseSvc.getById(this.warehouseId!).subscribe({
        next: (w) => { this.form.patchValue(w); this.loading = false; },
        error: () => { this.errorMsg = 'Failed to load warehouse.'; this.loading = false; }
      });
    }
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const req = this.isEdit
      ? this.warehouseSvc.update(this.warehouseId!, this.form.value)
      : this.warehouseSvc.create(this.form.value);
    req.subscribe({
      next: () => { this.saving = false; this.successMsg = `Warehouse ${this.isEdit ? 'updated' : 'created'}!`; setTimeout(() => this.router.navigate(['/warehouses']), 1200); },
      error: (err) => { this.saving = false; this.errorMsg = err.error?.message || 'Failed to save.'; }
    });
  }
}
