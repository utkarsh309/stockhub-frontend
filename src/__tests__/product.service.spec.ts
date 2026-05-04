import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from '../app/services/product.service';

const BASE = 'http://localhost:8080/api/products';

// Raw server response with inconsistent field names (sellPrice vs sellingPrice)
const rawProduct = {
  productId: 1,
  sku: 'SKU-001',
  name: 'Widget',
  category: 'Tools',
  costPrice: '10.50',    // comes as string from server
  sellPrice: '25.00',    // alias for sellingPrice
  reorderLevel: 5,
  maxStockLevel: 100,
  active: true,          // alias for isActive
};

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // ── normalisation ───────────────────────────────────────────────────────────
  describe('normalizeProduct (via getAll)', () => {
    it('parses costPrice from string to number', (done) => {
      service.getAll().subscribe((products) => {
        expect(products[0].costPrice).toBe(10.5);
        done();
      });
      http.expectOne(BASE).flush([rawProduct]);
    });

    it('maps sellPrice to sellingPrice', (done) => {
      service.getAll().subscribe((products) => {
        expect(products[0].sellingPrice).toBe(25);
        done();
      });
      http.expectOne(BASE).flush([rawProduct]);
    });

    it('maps active to isActive', (done) => {
      service.getAll().subscribe((products) => {
        expect(products[0].isActive).toBe(true);
        done();
      });
      http.expectOne(BASE).flush([rawProduct]);
    });

    it('prefers isActive over active when both present', (done) => {
      const both = { ...rawProduct, isActive: false };
      service.getAll().subscribe((products) => {
        expect(products[0].isActive).toBe(false);
        done();
      });
      http.expectOne(BASE).flush([both]);
    });

    it('defaults to 0 for invalid costPrice', (done) => {
      const bad = { ...rawProduct, costPrice: 'not-a-number' };
      service.getAll().subscribe((products) => {
        expect(products[0].costPrice).toBe(0);
        done();
      });
      http.expectOne(BASE).flush([bad]);
    });
  });

  // ── getAll ──────────────────────────────────────────────────────────────────
  describe('getAll()', () => {
    it('sends GET to base URL', () => {
      service.getAll().subscribe();
      const req = http.expectOne(BASE);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('returns an empty array when server returns []', (done) => {
      service.getAll().subscribe((products) => {
        expect(products).toEqual([]);
        done();
      });
      http.expectOne(BASE).flush([]);
    });
  });

  // ── getById ─────────────────────────────────────────────────────────────────
  describe('getById()', () => {
    it('sends GET to correct URL', () => {
      service.getById(5).subscribe();
      const req = http.expectOne(`${BASE}/5`);
      expect(req.request.method).toBe('GET');
      req.flush(rawProduct);
    });

    it('returns normalised product', (done) => {
      service.getById(1).subscribe((p) => {
        expect(p.costPrice).toBe(10.5);
        expect(p.sellingPrice).toBe(25);
        done();
      });
      http.expectOne(`${BASE}/1`).flush(rawProduct);
    });
  });

  // ── searchByName ────────────────────────────────────────────────────────────
  describe('searchByName()', () => {
    it('sends GET with name query param', () => {
      service.searchByName('Widget').subscribe();
      const req = http.expectOne(`${BASE}/search?name=Widget`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── getByCategory ───────────────────────────────────────────────────────────
  describe('getByCategory()', () => {
    it('sends GET to category endpoint', () => {
      service.getByCategory('Tools').subscribe();
      const req = http.expectOne(`${BASE}/category/Tools`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── getLowStock ─────────────────────────────────────────────────────────────
  describe('getLowStock()', () => {
    it('sends GET to low-stock endpoint', () => {
      service.getLowStock().subscribe();
      const req = http.expectOne(`${BASE}/low-stock`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── create ──────────────────────────────────────────────────────────────────
  describe('create()', () => {
    it('sends POST with the provided data', () => {
      const payload = { name: 'New Item', category: 'Tools' };
      service.create(payload).subscribe();
      const req = http.expectOne(BASE);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush({ ...rawProduct, ...payload });
    });
  });

  // ── update ──────────────────────────────────────────────────────────────────
  describe('update()', () => {
    it('sends PUT to the correct URL', () => {
      const payload = { name: 'Updated' };
      service.update(3, payload).subscribe();
      const req = http.expectOne(`${BASE}/3`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(payload);
      req.flush({ ...rawProduct, ...payload });
    });
  });

  // ── deactivate / activate ───────────────────────────────────────────────────
  describe('deactivate()', () => {
    it('sends PUT to deactivate endpoint', () => {
      service.deactivate(2).subscribe();
      const req = http.expectOne(`${BASE}/2/deactivate`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  describe('activate()', () => {
    it('sends PUT to activate endpoint', () => {
      service.activate(2).subscribe();
      const req = http.expectOne(`${BASE}/2/activate`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });
});
