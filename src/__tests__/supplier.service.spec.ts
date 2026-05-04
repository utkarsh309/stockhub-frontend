import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SupplierService } from '../app/services/supplier.service';

const BASE = 'http://localhost:8080/api/suppliers';

describe('SupplierService', () => {
  let service: SupplierService;
  let http: HttpTestingController;

  const rawSupplier = { supplierId: 1, name: 'Acme Corp', active: true };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SupplierService],
    });
    service = TestBed.inject(SupplierService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('normalisation', () => {
    it('maps "active" to isActive', (done) => {
      service.getAll().subscribe((suppliers) => {
        expect(suppliers[0].isActive).toBe(true);
        done();
      });
      http.expectOne(BASE).flush([rawSupplier]);
    });

    it('preserves isActive when already present', (done) => {
      const both = { ...rawSupplier, isActive: false };
      service.getAll().subscribe((suppliers) => {
        expect(suppliers[0].isActive).toBe(false);
        done();
      });
      http.expectOne(BASE).flush([both]);
    });
  });

  describe('getAll()', () => {
    it('sends GET to base URL', () => {
      service.getAll().subscribe();
      const req = http.expectOne(BASE);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  describe('getById()', () => {
    it('sends GET to the correct URL', () => {
      service.getById(3).subscribe();
      const req = http.expectOne(`${BASE}/3`);
      expect(req.request.method).toBe('GET');
      req.flush(rawSupplier);
    });
  });

  describe('search()', () => {
    it('sends GET with name query param', () => {
      service.search('Acme').subscribe();
      const req = http.expectOne(`${BASE}/search?name=Acme`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  describe('create()', () => {
    it('sends POST with the payload', () => {
      const payload = { name: 'New Supplier' };
      service.create(payload).subscribe();
      const req = http.expectOne(BASE);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush({ ...rawSupplier, ...payload });
    });
  });

  describe('update()', () => {
    it('sends PUT to the correct URL', () => {
      service.update(1, { name: 'Updated' }).subscribe();
      const req = http.expectOne(`${BASE}/1`);
      expect(req.request.method).toBe('PUT');
      req.flush(rawSupplier);
    });
  });

  describe('rate()', () => {
    it('sends PUT with rating to the rate endpoint', () => {
      service.rate(1, 4).subscribe();
      const req = http.expectOne(`${BASE}/1/rate`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ rating: 4 });
      req.flush({});
    });
  });

  describe('deactivate()', () => {
    it('sends PUT to the deactivate endpoint', () => {
      service.deactivate(1).subscribe();
      const req = http.expectOne(`${BASE}/1/deactivate`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  describe('activate()', () => {
    it('sends PUT to the activate endpoint', () => {
      service.activate(1).subscribe();
      const req = http.expectOne(`${BASE}/1/activate`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });
});
