import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Supplier } from '../models/supplier.model';

function normalizeSupplier(s: any): Supplier {
  return {
    ...s,
    isActive: s.isActive !== undefined ? s.isActive : s.active,
  };
}

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private base = 'http://localhost:8080/api/suppliers';
  constructor(private http: HttpClient) {}

  getAll(): Observable<Supplier[]> {
    return this.http.get<any[]>(this.base).pipe(map(list => list.map(normalizeSupplier)));
  }
  getById(id: number): Observable<Supplier> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(normalizeSupplier));
  }
  search(name: string): Observable<Supplier[]> {
    return this.http.get<any[]>(`${this.base}/search?name=${name}`).pipe(map(list => list.map(normalizeSupplier)));
  }
  create(data: Partial<Supplier>): Observable<Supplier> {
    return this.http.post<any>(this.base, data).pipe(map(normalizeSupplier));
  }
  update(id: number, data: Partial<Supplier>): Observable<Supplier> {
    return this.http.put<any>(`${this.base}/${id}`, data).pipe(map(normalizeSupplier));
  }
  rate(id: number, rating: number): Observable<any> { return this.http.put(`${this.base}/${id}/rate`, { rating }); }
  deactivate(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/deactivate`, {}, { responseType: 'text' }); }

  
  activate(id: number): Observable<any> { 
  return this.http.put(`${this.base}/${id}/activate`, {}, { responseType: 'text' }); 
}
}
