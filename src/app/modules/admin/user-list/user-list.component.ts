import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, DatePipe],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  filtered: User[] = [];
  searchTerm = '';
  filterRole = '';
  loading = true;
  errorMsg = '';
  successMsg = '';

  constructor(private auth: AuthService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.auth.getAllUsers().subscribe({
      next: (d) => { this.users = d; this.filtered = d; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to load users.'; this.loading = false; }
    });
  }

  applyFilter(): void {
    let list = [...this.users];
    if (this.searchTerm.trim()) {
      const t = this.searchTerm.toLowerCase();
      list = list.filter(u => u.fullName.toLowerCase().includes(t) || u.email.toLowerCase().includes(t));
    }
    if (this.filterRole) list = list.filter(u => u.role === this.filterRole);
    this.filtered = list;
  }

  clearFilter(): void { this.searchTerm = ''; this.filterRole = ''; this.filtered = [...this.users]; }

  toggleStatus(u: User): void {
  this.errorMsg = '';   //  clear any previous error before each attempt
  this.successMsg = '';

  const action = u.isActive
    ? this.auth.deactivateUser(u.userId)
    : this.auth.activateUser(u.userId);

  action.subscribe({
    next: () => {
      u.isActive = !u.isActive;
      this.successMsg = `User ${u.isActive ? 'activated' : 'deactivated'} successfully.`;
      setTimeout(() => this.successMsg = '', 3000);
    },
    error: () => {
      this.errorMsg = 'Failed to update user status.';
      setTimeout(() => this.errorMsg = '', 3000);  //  also auto-clear the error
    }
  });
}

  getRoleLabel(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'Administrator', MANAGER: 'Inv. Manager',
      OFFICER: 'Purchase Officer', STAFF: 'Warehouse Staff'
    };
    return map[role] || role;
  }

  getRoleClass(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'badge-danger', MANAGER: 'badge-primary',
      OFFICER: 'badge-warning', STAFF: 'badge-secondary'
    };
    return map[role] || 'badge-grey';
  }
}
