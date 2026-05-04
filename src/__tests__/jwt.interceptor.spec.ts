import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpRequest, HttpHandlerFn, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { jwtInterceptor } from '../app/core/interceptors/jwt.interceptor';

const TEST_URL = '/api/test';

describe('jwtInterceptor', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
    });
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  function makeRequest(url: string): HttpRequest<any> {
    return new HttpRequest('GET', url, null, { headers: new HttpHeaders() });
  }

  function runInterceptor(req: HttpRequest<any>, handlerFn: HttpHandlerFn) {
    return TestBed.runInInjectionContext(() => jwtInterceptor(req, handlerFn));
  }

  // ── Token injection ─────────────────────────────────────────────────────────
  describe('when a token exists in localStorage', () => {
    beforeEach(() => localStorage.setItem('token', 'my-jwt-token'));

    it('attaches Authorization header to outgoing requests', (done) => {
      const req = makeRequest(TEST_URL);
      const next: HttpHandlerFn = (interceptedReq: any) => {
        expect(interceptedReq.headers.get('Authorization')).toBe('Bearer my-jwt-token');
        done();
        return of({} as any);
      };
      runInterceptor(req, next).subscribe();
    });
  });

  // ── No token ────────────────────────────────────────────────────────────────
  describe('when no token exists', () => {
    it('does NOT attach an Authorization header', (done) => {
      const req = makeRequest(TEST_URL);
      const next: HttpHandlerFn = (interceptedReq: any) => {
        expect(interceptedReq.headers.has('Authorization')).toBe(false);
        done();
        return of({} as any);
      };
      runInterceptor(req, next).subscribe();
    });
  });

  // ── 401 handling ────────────────────────────────────────────────────────────
  describe('on 401 response', () => {
    beforeEach(() => {
      localStorage.setItem('token', 'expired-token');
      localStorage.setItem('userId', '1');
    });

    it('clears localStorage on 401', (done) => {
      const req = makeRequest(TEST_URL);
      const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
      const next: HttpHandlerFn = () => throwError(() => error);

      runInterceptor(req, next).subscribe({
        error: () => {
          expect(localStorage.getItem('token')).toBeNull();
          done();
        },
      });
    });

    it('navigates to /login on 401', (done) => {
      const req = makeRequest(TEST_URL);
      const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
      const next: HttpHandlerFn = () => throwError(() => error);

      runInterceptor(req, next).subscribe({
        error: () => {
          expect(router.navigate).toHaveBeenCalledWith(['/login']);
          done();
        },
      });
    });
  });

  // ── Non-401 errors ──────────────────────────────────────────────────────────
  describe('on non-401 errors', () => {
    beforeEach(() => localStorage.setItem('token', 'tok'));

    it('does NOT navigate to /login on 500 error', (done) => {
      const req = makeRequest(TEST_URL);
      const error = new HttpErrorResponse({ status: 500, statusText: 'Internal Server Error' });
      const next: HttpHandlerFn = () => throwError(() => error);

      runInterceptor(req, next).subscribe({
        error: () => {
          expect(router.navigate).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });
});