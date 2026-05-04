import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertService } from '../../../services/alert.service';
import { AuthService } from '../../../core/services/auth.service';
import { Alert } from '../../../models/alert.model';

@Component({
  selector: 'app-alert-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './alert-list.component.html',
  styleUrls: ['./alert-list.component.css']
})
export class AlertListComponent implements OnInit {
  alerts: Alert[] = [];
  filtered: Alert[] = [];
  filterRead = '';
  filterSeverity = '';
  loading = true;
  errorMsg = '';
  successMsg = '';
  userId = 0;

  get unreadCount(): number { return this.alerts.filter(a => !a.isRead).length; }
  get hasUnread(): boolean { return this.unreadCount > 0; }

  constructor(private alertSvc: AlertService, private auth: AuthService) {}

  ngOnInit(): void {
    this.userId = this.auth.getUserId();
    if (!this.userId) {
      this.errorMsg = 'Session expired. Please login again.';
      this.loading = false;
      return;
    }
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMsg = '';
    this.alertSvc.getByRecipient(this.userId).subscribe({
      next: (d) => {
        this.alerts = d.sort((a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        this.applyFilter();
        this.loading = false;
      },
      error: () => { this.errorMsg = 'Failed to load alerts.'; this.loading = false; }
    });
  }

  applyFilter(): void {
    let list = [...this.alerts];
    if (this.filterRead === 'unread') list = list.filter(a => !a.isRead);
    else if (this.filterRead === 'read') list = list.filter(a => a.isRead);
    if (this.filterSeverity) list = list.filter(a => a.severity === this.filterSeverity);
    this.filtered = list;
  }

  clearFilter(): void { this.filterRead = ''; this.filterSeverity = ''; this.applyFilter(); }

  markRead(a: Alert): void {
    this.alertSvc.markRead(a.alertId).subscribe({
      next: () => {
        a.isRead = true;
        this.successMsg = 'Alert marked as read.';
        setTimeout(() => this.successMsg = '', 3000);
        this.applyFilter();
      },
      error: () => {
        this.errorMsg = 'Failed to mark as read.';
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }

  markAllRead(): void {
    this.alertSvc.markAllRead(this.userId).subscribe({
      next: () => {
        this.alerts.forEach(a => a.isRead = true);
        this.successMsg = 'All alerts marked as read.';
        setTimeout(() => this.successMsg = '', 3000);
        this.applyFilter();
      },
      error: () => {
        this.errorMsg = 'Failed to mark all as read.';
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }

  acknowledge(a: Alert): void {
    this.alertSvc.acknowledge(a.alertId).subscribe({
      next: () => {
        a.isAcknowledged = true;
        a.isRead = true;
        this.successMsg = 'Alert acknowledged.';
        setTimeout(() => this.successMsg = '', 3000);
        this.applyFilter();
      },
      error: () => {
        this.errorMsg = 'Failed to acknowledge.';
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }

  getSeverityClass(severity: string): string {
    const map: Record<string, string> = { INFO: 'badge-info', WARNING: 'badge-warning', CRITICAL: 'badge-danger' };
    return map[severity] || 'badge-grey';
  }

  getSeverityBarClass(severity: string): string {
    const map: Record<string, string> = { INFO: 'bar-info', WARNING: 'bar-warning', CRITICAL: 'bar-critical' };
    return map[severity] || '';
  }

  getSeverityIcon(severity: string): string {
    const map: Record<string, string> = {
      INFO: 'bi-info-circle-fill',
      WARNING: 'bi-exclamation-triangle-fill',
      CRITICAL: 'bi-exclamation-octagon-fill'
    };
    return map[severity] || 'bi-bell-fill';
  }
}