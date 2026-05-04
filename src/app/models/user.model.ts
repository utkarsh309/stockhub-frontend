export interface User {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'MANAGER' | 'OFFICER' | 'STAFF';
  department?: string;
  isActive: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  email: string;
  role: string;
  fullName: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
  role: string;
}
