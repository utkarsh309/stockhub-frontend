import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PurchaseService } from '../app/services/purchase.service';

const BASE = 'http://localhost:8080/api/purchase-orders';

describe('PurchaseService', () => {
  let service: PurchaseService;
  let http: HttpTestingController;

  // Raw PO with string amounts and line items (tests normalizePO + toNum)
  const rawPO = {
    poId: 1,
    status: 'PENDING',
    totalAmount: '250.75',
    lineItems: [
      { productId: 1, quantity: 2, unitCost: '100.00', totalCost: '200.00' },
      { productId: 2, quantity: 1, unitCost: '50.75',  totalCost: '50.75'  },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PurchaseService],
    });
    service = TestBed.inject(PurchaseService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // ── normalizePO / toNum ───────────────────────────────────────────────────
  describe('normalizePO (via getAll)', () => {
    it('converts string totalAmount to number', (done) => {
      service.getAll().subscribe((pos) => {
        expect(pos[0].totalAmount).toBe(250.75);
        done();
      });
      http.expectOne(BASE).flush([rawPO]);
    });

    it('converts string unitCost and totalCost on line items', (done) => {
      service.getAll().subscribe((pos) => {
        expect(pos[0].lineItems?.[0]?.unitCost).toBe(100);
        expect(pos[0].lineItems?.[0]?.totalCost).toBe(200);
        done();
      });
      http.expectOne(BASE).flush([rawPO]);
    });

    it('handles null totalAmount as 0', (done) => {
      service.getAll().subscribe((pos) => {
        expect(pos[0].totalAmount).toBe(0);
        done();
      });
      http.expectOne(BASE).flush([{ ...rawPO, totalAmount: null }]);
    });

    it('handles numeric totalAmount directly', (done) => {
      service.getAll().subscribe((pos) => {
        expect(pos[0].totalAmount).toBe(99.99);
        done();
      });
      http.expectOne(BASE).flush([{ ...rawPO, totalAmount: 99.99 }]);
    });

    it('handles object totalAmount with value field', (done) => {
      service.getAll().subscribe((pos) => {
        expect(pos[0].totalAmount).toBe(50);
        done();
      });
      http.expectOne(BASE).flush([{ ...rawPO, totalAmount: { value: '50' } }]);
    });

    it('handles missing lineItems as empty array', (done) => {
      service.getAll().subscribe((pos) => {
        expect(pos[0].lineItems).toEqual([]);
        done();
      });
      http.expectOne(BASE).flush([{ ...rawPO, lineItems: undefined }]);
    });
  });

  // ── getAll ────────────────────────────────────────────────────────────────
  describe('getAll()', () => {
    it('sends GET to base URL', () => {
      service.getAll().subscribe();
      const req = http.expectOne(BASE);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── getById ───────────────────────────────────────────────────────────────
  describe('getById()', () => {
    it('sends GET to correct URL', () => {
      service.getById(5).subscribe();
      const req = http.expectOne(`${BASE}/5`);
      expect(req.request.method).toBe('GET');
      req.flush(rawPO);
    });

    it('returns normalised PO', (done) => {
      service.getById(1).subscribe((po) => {
        expect(po.totalAmount).toBe(250.75);
        done();
      });
      http.expectOne(`${BASE}/1`).flush(rawPO);
    });
  });

  // ── getByStatus ───────────────────────────────────────────────────────────
  describe('getByStatus()', () => {
    it('sends GET to status endpoint', () => {
      service.getByStatus('PENDING').subscribe();
      const req = http.expectOne(`${BASE}/status/PENDING`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── getBySupplier ─────────────────────────────────────────────────────────
  describe('getBySupplier()', () => {
    it('sends GET to supplier endpoint', () => {
      service.getBySupplier(3).subscribe();
      const req = http.expectOne(`${BASE}/supplier/3`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── create ────────────────────────────────────────────────────────────────
  describe('create()', () => {
    it('sends POST with the payload', () => {
      const payload = { supplierId: 1, lineItems: [] };
      service.create(payload).subscribe();
      const req = http.expectOne(BASE);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush(rawPO);
    });
  });

  // ── submit ────────────────────────────────────────────────────────────────
  describe('submit()', () => {
    it('sends PUT to submit endpoint', () => {
      service.submit(1).subscribe();
      const req = http.expectOne(`${BASE}/1/submit`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  // ── approve ───────────────────────────────────────────────────────────────
  describe('approve()', () => {
    it('sends PUT to approve endpoint', () => {
      service.approve(2).subscribe();
      const req = http.expectOne(`${BASE}/2/approve`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  // ── reject ────────────────────────────────────────────────────────────────
  describe('reject()', () => {
    it('sends PUT to reject endpoint with reason', () => {
      service.reject(3, 'Out of budget').subscribe();
      const req = http.expectOne(`${BASE}/3/reject`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ reason: 'Out of budget' });
      req.flush('OK');
    });

    it('sends PUT to reject endpoint without reason', () => {
      service.reject(3).subscribe();
      const req = http.expectOne(`${BASE}/3/reject`);
      expect(req.request.body).toEqual({ reason: undefined });
      req.flush('OK');
    });
  });

  // ── cancel ────────────────────────────────────────────────────────────────
  describe('cancel()', () => {
    it('sends PUT to cancel endpoint', () => {
      service.cancel(4).subscribe();
      const req = http.expectOne(`${BASE}/4/cancel`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  // ── receive ───────────────────────────────────────────────────────────────
  describe('receive()', () => {
    it('sends PUT to receive endpoint with line items', () => {
      const items = [{ lineItemId: 1, receivedQuantity: 5 }];
      service.receive(5, items).subscribe();
      const req = http.expectOne(`${BASE}/5/receive`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(items);
      req.flush('OK');
    });
  });
});