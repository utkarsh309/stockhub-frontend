import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private base = 'http://localhost:8080/api/reports';
  constructor(private http: HttpClient) {}

  takeSnapshot(): Observable<any> { return this.http.post(`${this.base}/snapshot`, {}, { responseType: 'text' }); }
  getValuation(date?: string): Observable<any> {
    const q = date ? `?date=${date}` : '';
    return this.http.get(`${this.base}/valuation${q}`);
  }
  getValuationByWarehouse(warehouseId: number, date?: string): Observable<any> {
    const q = date ? `?date=${date}` : '';
    return this.http.get(`${this.base}/valuation/warehouse/${warehouseId}${q}`);
  }
  getTopMoving(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/top-moving`); }
  getSlowMoving(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/slow-moving`); }
  getDeadStock(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/dead-stock`); }
}