import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AlertService } from '../../../services/alert.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  @Input() collapsed = false;
  userName = '';
  userRole = '';
  userInitial = '';
  unreadCount = 0;

  constructor(private auth: AuthService, private alertSvc: AlertService) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.userName = user.name;
      this.userRole = this.formatRole(user.role);
      this.userInitial = user.name.charAt(0).toUpperCase();
      this.loadAlertCount(user.userId);
    }
  }

  loadAlertCount(userId: number): void {
    this.alertSvc.getUnreadCount(userId).subscribe({
      next: count => this.unreadCount = count,
      error: () => this.unreadCount = 0
    });
  }

  hasRole(...roles: string[]): boolean {
    return this.auth.hasRole(...roles);
  }

  logout(): void {
    this.auth.logout();
  }

  private formatRole(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'Administrator',
      MANAGER: 'Inv. Manager',
      OFFICER: 'Purchase Officer',
      STAFF: 'Warehouse Staff'
    };
    return map[role] || role;
  }
}
