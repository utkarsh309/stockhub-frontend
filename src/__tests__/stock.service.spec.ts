import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StockService } from '../app/services/stock.service';
import { StockOperationRequest, TransferRequest } from '../app/models/stock.model';

const BASE = 'http://localhost:8080/api/stock';

describe('StockService', () => {
  let service: StockService;
  let http: HttpTestingController;

  const mockStock = {
    stockId: 1,
    warehouseId: 10,
    productId: 20,
    quantity: 50,
    reservedQuantity: 5,
    availableQuantity: 45,
  };

  const opReq: StockOperationRequest = { warehouseId: 10, productId: 20, quantity: 5 };
  const transferReq: TransferRequest = {
    sourceWarehouseId: 10,
    destinationWarehouseId: 20,
    productId: 5,
    quantity: 10,
    performedBy: 1,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StockService],
    });
    service = TestBed.inject(StockService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('getByWarehouse()', () => {
    it('sends GET to warehouse endpoint', () => {
      service.getByWarehouse(10).subscribe();
      const req = http.expectOne(`${BASE}/warehouse/10`);
      expect(req.request.method).toBe('GET');
      req.flush([mockStock]);
    });

    it('returns stock levels for the warehouse', (done) => {
      service.getByWarehouse(10).subscribe((levels) => {
        expect(levels.length).toBe(1);
        expect(levels[0].warehouseId).toBe(10);
        done();
      });
      http.expectOne(`${BASE}/warehouse/10`).flush([mockStock]);
    });
  });

  describe('getStock()', () => {
    it('sends GET to warehouse/product endpoint', () => {
      service.getStock(10, 20).subscribe();
      const req = http.expectOne(`${BASE}/10/20`);
      expect(req.request.method).toBe('GET');
      req.flush(mockStock);
    });
  });

  describe('getLowStock()', () => {
    it('sends GET to low-stock endpoint', () => {
      service.getLowStock().subscribe();
      const req = http.expectOne(`${BASE}/low-stock`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  describe('addStock()', () => {
    it('sends POST to /add with the request body', () => {
      service.addStock(opReq).subscribe();
      const req = http.expectOne(`${BASE}/add`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(opReq);
      req.flush({});
    });
  });

  describe('deductStock()', () => {
    it('sends PUT to /deduct with the request body', () => {
      service.deductStock(opReq).subscribe();
      const req = http.expectOne(`${BASE}/deduct`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(opReq);
      req.flush({});
    });
  });

  describe('transferStock()', () => {
    it('sends POST to /transfer with the transfer request', () => {
      service.transferStock(transferReq).subscribe();
      const req = http.expectOne(`${BASE}/transfer`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(transferReq);
      req.flush('OK');
    });
  });

  describe('adjustAdd()', () => {
    it('sends POST to /adjust/add', () => {
      service.adjustAdd(opReq).subscribe();
      const req = http.expectOne(`${BASE}/adjust/add`);
      expect(req.request.method).toBe('POST');
      req.flush({});
    });
  });

  describe('adjustDeduct()', () => {
    it('sends POST to /adjust/deduct', () => {
      service.adjustDeduct(opReq).subscribe();
      const req = http.expectOne(`${BASE}/adjust/deduct`);
      expect(req.request.method).toBe('POST');
      req.flush({});
    });
  });

  describe('writeOff()', () => {
    it('sends POST to /write-off', () => {
      service.writeOff(opReq).subscribe();
      const req = http.expectOne(`${BASE}/write-off`);
      expect(req.request.method).toBe('POST');
      req.flush({});
    });
  });
});
