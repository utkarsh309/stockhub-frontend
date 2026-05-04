import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../models/product.model';

function normalizeProduct(p: any): Product {
  return {
    ...p,
    isActive: p.isActive !== undefined ? p.isActive : p.active,
    costPrice: parseFloat(p.costPrice) || 0,
    sellingPrice: parseFloat(p.sellingPrice ?? p.sellPrice) || 0,
  };
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private base = 'http://localhost:8080/api/products';
  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<any[]>(this.base).pipe(map(list => list.map(normalizeProduct)));
  }
  getById(id: number): Observable<Product> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(map(normalizeProduct));
  }
  searchByName(name: string): Observable<Product[]> {
    return this.http.get<any[]>(`${this.base}/search?name=${name}`).pipe(map(list => list.map(normalizeProduct)));
  }
  getByCategory(cat: string): Observable<Product[]> {
    return this.http.get<any[]>(`${this.base}/category/${cat}`).pipe(map(list => list.map(normalizeProduct)));
  }
  getLowStock(): Observable<Product[]> {
    return this.http.get<any[]>(`${this.base}/low-stock`).pipe(map(list => list.map(normalizeProduct)));
  }
  create(data: Partial<Product>): Observable<Product> {
    return this.http.post<any>(this.base, data).pipe(map(normalizeProduct));
  }
  update(id: number, data: Partial<Product>): Observable<Product> {
    return this.http.put<any>(`${this.base}/${id}`, data).pipe(map(normalizeProduct));
  }
  deactivate(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/deactivate`, {}, { responseType: 'text' }); }
  activate(id: number): Observable<any> { return this.http.put(`${this.base}/${id}/activate`, {}, { responseType: 'text' }); }
}
