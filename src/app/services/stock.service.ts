import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockLevel, StockOperationRequest, TransferRequest } from '../models/stock.model';

@Injectable({ providedIn: 'root' })
export class StockService {
  private base = 'http://localhost:8080/api/stock';
  constructor(private http: HttpClient) {}

  getByWarehouse(warehouseId: number): Observable<StockLevel[]> {
    return this.http.get<StockLevel[]>(`${this.base}/warehouse/${warehouseId}`);
  }
  getStock(warehouseId: number, productId: number): Observable<StockLevel> {
    return this.http.get<StockLevel>(`${this.base}/${warehouseId}/${productId}`);
  }
  getLowStock(): Observable<StockLevel[]> {
    return this.http.get<StockLevel[]>(`${this.base}/low-stock`);
  }
  addStock(req: StockOperationRequest): Observable<any> {
    return this.http.post(`${this.base}/add`, req);
  }
  deductStock(req: StockOperationRequest): Observable<any> {
    return this.http.put(`${this.base}/deduct`, req);
  }
  transferStock(req: TransferRequest): Observable<any> {
  return this.http.post(`${this.base}/transfer`, req, { responseType: 'text' });
  }
  adjustAdd(req: StockOperationRequest): Observable<any> {
    return this.http.post(`${this.base}/adjust/add`, req);
  }
  adjustDeduct(req: StockOperationRequest): Observable<any> {
    return this.http.post(`${this.base}/adjust/deduct`, req);
  }
  writeOff(req: StockOperationRequest): Observable<any> {
    return this.http.post(`${this.base}/write-off`, req);
  }
}
