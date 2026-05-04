import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { authGuard } from '../app/core/guards/auth.guard';
import { AuthService } from '../app/core/services/auth.service';

/** Helper that runs the functional guard in the Angular DI context */
function runGuard(route: Partial<ActivatedRouteSnapshot> = {}): boolean | Promise<boolean> {
  return TestBed.runInInjectionContext(() =>
    authGuard(route as ActivatedRouteSnapshot, {} as any)
  ) as boolean;
}

describe('authGuard', () => {
  let authService: jest.Mocked<AuthService>;
  let router: Router;

  beforeEach(() => {
    const authSpy = {
      isLoggedIn: jest.fn(),
      hasRole: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: AuthService, useValue: authSpy }],
    });

    authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  describe('when user is NOT logged in', () => {
    beforeEach(() => authService.isLoggedIn.mockReturnValue(false));

    it('returns false', () => {
      expect(runGuard()).toBe(false);
    });

    it('redirects to /login', () => {
      runGuard();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('when user IS logged in and no roles required', () => {
    beforeEach(() => {
      authService.isLoggedIn.mockReturnValue(true);
    });

    it('returns true when route has no roles restriction', () => {
      const route = { data: {} } as Partial<ActivatedRouteSnapshot>;
      expect(runGuard(route)).toBe(true);
    });

    it('returns true when route.data is undefined', () => {
      expect(runGuard({})).toBe(true);
    });
  });

  describe('when user IS logged in but roles are required', () => {
    beforeEach(() => authService.isLoggedIn.mockReturnValue(true));

    it('returns true when user has the required role', () => {
      authService.hasRole.mockReturnValue(true);
      const route = { data: { roles: ['ADMIN'] } } as unknown as ActivatedRouteSnapshot;
      expect(runGuard(route)).toBe(true);
    });

    it('returns false when user lacks the required role', () => {
      authService.hasRole.mockReturnValue(false);
      const route = { data: { roles: ['ADMIN'] } } as unknown as ActivatedRouteSnapshot;
      expect(runGuard(route)).toBe(false);
    });

    it('redirects to /dashboard when user lacks the required role', () => {
      authService.hasRole.mockReturnValue(false);
      const route = { data: { roles: ['ADMIN'] } } as unknown as ActivatedRouteSnapshot;
      runGuard(route);
      expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
    });

    it('allows access when role matches one of multiple allowed roles', () => {
      authService.hasRole.mockReturnValue(true);
      const route = { data: { roles: ['ADMIN', 'MANAGER'] } } as unknown as ActivatedRouteSnapshot;
      expect(runGuard(route)).toBe(true);
    });
  });
});
