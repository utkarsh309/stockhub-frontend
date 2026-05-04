import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  userId: number | null = null;
  loading = false;
  saving = false;
  errorMsg = '';
  successMsg = '';
  showPw = false;

  private roleDescriptions: Record<string, string> = {
    STAFF: 'Warehouse Staff can perform stock operations: add/deduct/transfer stock, receive goods, and view movements and alerts.',
    MANAGER: 'Inventory Managers oversee products, stock, warehouses, reports and can approve or reject purchase orders.',
    OFFICER: 'Purchase Officers manage suppliers and the full purchase order lifecycle including submission and cancellation.',
    ADMIN: 'Administrators have full access to all modules including user management, all reports, and system configuration.'
  };

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEdit = !!this.userId;

    this.form = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: [this.isEdit ? '' : '', this.isEdit ? [] : [Validators.required, Validators.minLength(6)]],
      phone: [''],
      department: [''],
      role: ['', Validators.required]
    });

    if (this.isEdit) {
      this.loading = true;
      this.auth.getAllUsers().subscribe({
        next: (users) => {
          const u = users.find(x => x.userId === this.userId);
          if (u) this.form.patchValue(u);
          this.loading = false;
        },
        error: () => { this.errorMsg = 'Failed to load user.'; this.loading = false; }
      });
    }
  }

  get f() { return this.form.controls; }

  getRoleDescription(role: string): string {
    return this.roleDescriptions[role] || '';
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMsg = '';
    const data = { ...this.form.value };
    if (this.isEdit && !data.password) delete data.password;

    const req = this.isEdit
      ? this.auth.updateUser(this.userId!, data)
      : this.auth.registerUser(data);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.successMsg = `User ${this.isEdit ? 'updated' : 'created'} successfully!`;
        setTimeout(() => this.router.navigate(['/admin/users']), 1200);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Failed to save user. Please try again.';
      }
    });
  }
}
