import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Warehouse } from '../models/warehouse.model';

function normalizeWarehouse(w: any): Warehouse {
  return {
    ...w,
    isActive: w.isActive !== undefined ? w.isActive : w.active,
  };
}

@Injectable({ providedIn: 'root' })
export class WarehouseService {
  private base = 'http://localhost:8080/api/warehouses';
  constructor(private http: HttpClient) {}

  getAll(): Observable<Warehouse[]> {
    return this.http.get<any[]>(this.base).pipe(map(list => list.map(normalizeWarehouse)));
  }
  getById(id: number): Observable<Warehouse> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(normalizeWarehouse));
  }
  create(data: Partial<Warehouse>): Observable<Warehouse> {
    return this.http.post<any>(this.base, data).pipe(map(normalizeWarehouse));
  }
  update(id: number, data: Partial<Warehouse>): Observable<Warehouse> {
    return this.http.put<any>(`${this.base}/${id}`, data).pipe(map(normalizeWarehouse));
  }
  deactivate(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/deactivate`, {}, { responseType: 'text' }); }
}
