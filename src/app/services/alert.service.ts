import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Alert } from '../models/alert.model';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private base = 'http://localhost:8080/api/alerts';
  constructor(private http: HttpClient) {}

  getByRecipient(id: number): Observable<Alert[]> {
    return this.http.get<any[]>(`${this.base}/recipient/${id}`).pipe(
      map(list => list.map(a => ({
        ...a,
        isRead: a.isRead ?? a.read ?? false,
        isAcknowledged: a.isAcknowledged ?? a.acknowledged ?? false
      })))
    );
  }

  getUnread(id: number): Observable<Alert[]> {
    return this.http.get<any[]>(`${this.base}/unread/${id}`).pipe(
      map(list => list.map(a => ({
        ...a,
        isRead: a.isRead ?? a.read ?? false,
        isAcknowledged: a.isAcknowledged ?? a.acknowledged ?? false
      })))
    );
  }

  getUnreadCount(id: number): Observable<number> { return this.http.get<number>(`${this.base}/count/${id}`); }
  markRead(alertId: number): Observable<any> { return this.http.put(`${this.base}/${alertId}/read`, {}, { responseType: 'text' }); }
  markAllRead(recipientId: number): Observable<any> { return this.http.put(`${this.base}/read-all/${recipientId}`, {}, { responseType: 'text' }); }
  acknowledge(alertId: number): Observable<any> { return this.http.put(`${this.base}/${alertId}/acknowledge`, {}, { responseType: 'text' }); }
}