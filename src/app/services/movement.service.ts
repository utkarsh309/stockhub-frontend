import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movement } from '../models/movement.model';

@Injectable({ providedIn: 'root' })
export class MovementService {
  private base = 'http://localhost:8080/api/movements';
  constructor(private http: HttpClient) {}

  getAll(): Observable<Movement[]> { return this.http.get<Movement[]>(this.base); }
  getByProduct(productId: number): Observable<Movement[]> { return this.http.get<Movement[]>(`${this.base}/product/${productId}`); }
  getByWarehouse(warehouseId: number): Observable<Movement[]> { return this.http.get<Movement[]>(`${this.base}/warehouse/${warehouseId}`); }
  getByType(type: string): Observable<Movement[]> { return this.http.get<Movement[]>(`${this.base}/type/${type}`); }
}
