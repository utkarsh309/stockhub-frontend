import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { AlertService } from '../../../services/alert.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  pageTitle = 'Dashboard';
  userName = '';
  userRole = '';
  userInitial = '';
  unreadCount = 0;

  private routeTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/products': 'Products',
    '/warehouses': 'Warehouses',
    '/stock': 'Stock Management',
    '/suppliers': 'Suppliers',
    '/purchase-orders': 'Purchase Orders',
    '/movements': 'Stock Movements',
    '/alerts': 'Alerts',
    '/reports': 'Reports & Analytics',
    '/admin/users': 'User Management'
  };

  constructor(
    private auth: AuthService,
    private alertSvc: AlertService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.userName = user.name;
      this.userRole = this.formatRole(user.role);
      this.userInitial = user.name.charAt(0).toUpperCase();
      this.loadAlertCount(user.userId);
    }

    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      const url = e.urlAfterRedirects.split('?')[0];
      const match = Object.keys(this.routeTitles).find(k => url.startsWith(k));
      this.pageTitle = match ? this.routeTitles[match] : 'StockHub';
    });

    // Set initial title
    const current = this.router.url.split('?')[0];
    const match = Object.keys(this.routeTitles).find(k => current.startsWith(k));
    this.pageTitle = match ? this.routeTitles[match] : 'StockHub';
  }

  loadAlertCount(userId: number): void {
    this.alertSvc.getUnreadCount(userId).subscribe({
      next: c => this.unreadCount = c,
      error: () => this.unreadCount = 0
    });
  }

  logout(): void { this.auth.logout(); }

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
