import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from '../app/core/services/auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  // ── isLoggedIn ──────────────────────────────────────────────────────────────
  describe('isLoggedIn()', () => {
    it('returns false when no token exists', () => {
      expect(service.isLoggedIn()).toBe(false);
    });

    it('returns true when a token is stored', () => {
      localStorage.setItem('token', 'abc123');
      expect(service.isLoggedIn()).toBe(true);
    });
  });

  // ── getToken ────────────────────────────────────────────────────────────────
  describe('getToken()', () => {
    it('returns null when no token stored', () => {
      expect(service.getToken()).toBeNull();
    });

    it('returns the stored token', () => {
      localStorage.setItem('token', 'my-token');
      expect(service.getToken()).toBe('my-token');
    });
  });

  // ── getRole ─────────────────────────────────────────────────────────────────
  describe('getRole()', () => {
    it('returns empty string when no role stored', () => {
      expect(service.getRole()).toBe('');
    });

    it('returns the stored role', () => {
      localStorage.setItem('userRole', 'ADMIN');
      expect(service.getRole()).toBe('ADMIN');
    });
  });

  // ── hasRole ─────────────────────────────────────────────────────────────────
  describe('hasRole()', () => {
    beforeEach(() => localStorage.setItem('userRole', 'MANAGER'));

    it('returns true when the user has the specified role', () => {
      expect(service.hasRole('MANAGER')).toBe(true);
    });

    it('returns true when one of the supplied roles matches', () => {
      expect(service.hasRole('ADMIN', 'MANAGER')).toBe(true);
    });

    it('returns false when the user does not have any supplied role', () => {
      expect(service.hasRole('ADMIN', 'OFFICER')).toBe(false);
    });
  });

  // ── getUserId ───────────────────────────────────────────────────────────────
  describe('getUserId()', () => {
    it('returns 0 when no userId stored', () => {
      expect(service.getUserId()).toBe(0);
    });

    it('returns the stored userId as a number', () => {
      localStorage.setItem('userId', '42');
      expect(service.getUserId()).toBe(42);
    });
  });

  // ── getCurrentUser ──────────────────────────────────────────────────────────
  describe('getCurrentUser()', () => {
    it('returns null when not logged in', () => {
      expect(service.getCurrentUser()).toBeNull();
    });

    it('returns user object with stored values', () => {
      localStorage.setItem('token', 'tok');
      localStorage.setItem('userId', '7');
      localStorage.setItem('userEmail', 'john@example.com');
      localStorage.setItem('userRole', 'STAFF');
      localStorage.setItem('userName', 'John Doe');

      expect(service.getCurrentUser()).toEqual({
        userId: 7,
        email: 'john@example.com',
        role: 'STAFF',
        name: 'John Doe',
      });
    });
  });

  // ── login ───────────────────────────────────────────────────────────────────
  describe('login()', () => {
    const mockResponse = {
      token: 'jwt-token',
      userId: 1,
      email: 'admin@test.com',
      role: 'ADMIN',
      fullName: 'Admin User',
    };

    it('stores token and user info in localStorage on success', () => {
      service.login('admin@test.com', 'pass').subscribe();

      const req = http.expectOne('http://localhost:8080/api/auth/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'admin@test.com', password: 'pass' });
      req.flush(mockResponse);

      expect(localStorage.getItem('token')).toBe('jwt-token');
      expect(localStorage.getItem('userId')).toBe('1');
      expect(localStorage.getItem('userEmail')).toBe('admin@test.com');
      expect(localStorage.getItem('userRole')).toBe('ADMIN');
      expect(localStorage.getItem('userName')).toBe('Admin User');
    });

    it('emits the login response', (done) => {
      service.login('admin@test.com', 'pass').subscribe((res) => {
        expect(res).toEqual(mockResponse);
        done();
      });
      http.expectOne('http://localhost:8080/api/auth/login').flush(mockResponse);
    });
  });

  // ── logout ──────────────────────────────────────────────────────────────────
  describe('logout()', () => {
    it('clears localStorage', () => {
      localStorage.setItem('token', 'tok');
      localStorage.setItem('userRole', 'ADMIN');
      service.logout();
      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('userRole')).toBeNull();
    });
  });

  // ── getAllUsers ─────────────────────────────────────────────────────────────
  describe('getAllUsers()', () => {
    it('normalises the "active" field to "isActive"', (done) => {
      const raw = [{ userId: 1, fullName: 'Jane', email: 'j@j.com', role: 'STAFF', active: true }];
      service.getAllUsers().subscribe((users) => {
        expect(users[0].isActive).toBe(true);
        done();
      });
      http.expectOne('http://localhost:8080/api/auth/users').flush(raw);
    });

    it('preserves existing isActive field', (done) => {
      const raw = [{ userId: 2, isActive: false }];
      service.getAllUsers().subscribe((users) => {
        expect(users[0].isActive).toBe(false);
        done();
      });
      http.expectOne('http://localhost:8080/api/auth/users').flush(raw);
    });
  });
});
