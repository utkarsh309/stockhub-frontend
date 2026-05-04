import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PurchaseOrder } from '../models/purchase-order.model';

function toNum(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') return parseFloat(val) || 0;
  if (typeof val === 'object') {
    if (val.value !== undefined) return parseFloat(val.value) || 0;
    if (val.amount !== undefined) return parseFloat(val.amount) || 0;
    return parseFloat(String(val)) || 0;
  }
  return 0;
}

function normalizePO(po: any): PurchaseOrder {
  return {
    ...po,
    totalAmount: toNum(po.totalAmount),
    lineItems: (po.lineItems || []).map((item: any) => ({
      ...item,
      unitCost: toNum(item.unitCost),
      totalCost: toNum(item.totalCost),
    }))
  };
}

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private base = 'http://localhost:8080/api/purchase-orders';
  constructor(private http: HttpClient) {}

  getAll(): Observable<PurchaseOrder[]> {
    return this.http.get<any[]>(this.base).pipe(map(list => list.map(normalizePO)));
  }
  getById(id: number): Observable<PurchaseOrder> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(normalizePO));
  }
  getByStatus(status: string): Observable<PurchaseOrder[]> {
    return this.http.get<any[]>(`${this.base}/status/${status}`).pipe(map(list => list.map(normalizePO)));
  }
  getBySupplier(supplierId: number): Observable<PurchaseOrder[]> {
    return this.http.get<any[]>(`${this.base}/supplier/${supplierId}`).pipe(map(list => list.map(normalizePO)));
  }
  create(data: Partial<PurchaseOrder>): Observable<PurchaseOrder> {
    return this.http.post<any>(this.base, data).pipe(map(normalizePO));
  }
  submit(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/submit`, {}, { responseType: 'text' }); }
  approve(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/approve`, {}, { responseType: 'text' }); }
  reject(id: number, reason?: string): Observable<any> { return this.http.put(`${this.base}/${id}/reject`, { reason }, { responseType: 'text' }); }
  cancel(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/cancel`, {}, { responseType: 'text' }); }
  receive(id: number, lineItems: any[]): Observable<any> { return this.http.put(`${this.base}/${id}/receive`, lineItems, { responseType: 'text' }); }
}
