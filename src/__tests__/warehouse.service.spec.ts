import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WarehouseService } from '../app/services/warehouse.service';

const BASE = 'http://localhost:8080/api/warehouses';

describe('WarehouseService', () => {
  let service: WarehouseService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule], providers: [WarehouseService] });
    service = TestBed.inject(WarehouseService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('getAll() sends GET to base URL', () => {
    service.getAll().subscribe();
    http.expectOne(BASE).flush([]);
  });

  it('getById() sends GET to correct URL', () => {
    service.getById(1).subscribe();
    http.expectOne(`${BASE}/1`).flush({});
  });

  it('create() sends POST', () => {
    service.create({ name: 'WH1' }).subscribe();
    const req = http.expectOne(BASE);
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('update() sends PUT', () => {
    service.update(1, { name: 'WH2' }).subscribe();
    const req = http.expectOne(`${BASE}/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });
});