import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoginRequest, LoginResponse, User } from '../../models/user.model';

function normalizeUser(u: any): User {
  return {
    ...u,
    isActive: u.isActive !== undefined ? u.isActive : u.active,
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password } as LoginRequest).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('userId', res.userId.toString());
        localStorage.setItem('userEmail', res.email);
        localStorage.setItem('userRole', res.role);
        localStorage.setItem('userName', res.fullName);
      })
    );
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): { userId: number; email: string; role: string; name: string } | null {
    const token = this.getToken();
    if (!token) return null;
    return {
      userId: Number(localStorage.getItem('userId')),
      email: localStorage.getItem('userEmail') || '',
      role: localStorage.getItem('userRole') || '',
      name: localStorage.getItem('userName') || ''
    };
  }

  getRole(): string {
    return localStorage.getItem('userRole') || '';
  }

  getUserId(): number {
    return Number(localStorage.getItem('userId'));
  }

  hasRole(...roles: string[]): boolean {
    return roles.includes(this.getRole());
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`).pipe(map(list => list.map(normalizeUser)));
  }

  registerUser(data: any): Observable<User> {
    return this.http.post<any>(`${this.apiUrl}/register`, data).pipe(map(normalizeUser));
  }

  updateUser(id: number, data: any): Observable<User> {
    return this.http.put<any>(`${this.apiUrl}/users/${id}/profile`, data).pipe(map(normalizeUser));
  }

  deactivateUser(id: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/users/${id}/deactivate`, {}, { responseType: 'text' });
}

activateUser(id: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/users/${id}/activate`, {}, { responseType: 'text' });
}
}
