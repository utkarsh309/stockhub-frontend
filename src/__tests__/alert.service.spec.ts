import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AlertService } from '../app/services/alert.service';

const BASE = 'http://localhost:8080/api/alerts';

describe('AlertService', () => {
  let service: AlertService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AlertService],
    });
    service = TestBed.inject(AlertService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // ── normalisation ───────────────────────────────────────────────────────────
  describe('alert normalisation (via getByRecipient)', () => {
    it('maps "read" to isRead when isRead is absent', (done) => {
      const raw = [{ alertId: 1, read: true, acknowledged: false }];
      service.getByRecipient(1).subscribe((alerts) => {
        expect(alerts[0].isRead).toBe(true);
        done();
      });
      http.expectOne(`${BASE}/recipient/1`).flush(raw);
    });

    it('preserves isRead when already set', (done) => {
      const raw = [{ alertId: 1, isRead: false, read: true }];
      service.getByRecipient(1).subscribe((alerts) => {
        expect(alerts[0].isRead).toBe(false);
        done();
      });
      http.expectOne(`${BASE}/recipient/1`).flush(raw);
    });

    it('maps "acknowledged" to isAcknowledged', (done) => {
      const raw = [{ alertId: 1, acknowledged: true }];
      service.getByRecipient(1).subscribe((alerts) => {
        expect(alerts[0].isAcknowledged).toBe(true);
        done();
      });
      http.expectOne(`${BASE}/recipient/1`).flush(raw);
    });

    it('defaults isRead and isAcknowledged to false when absent', (done) => {
      service.getByRecipient(1).subscribe((alerts) => {
        expect(alerts[0].isRead).toBe(false);
        expect(alerts[0].isAcknowledged).toBe(false);
        done();
      });
      http.expectOne(`${BASE}/recipient/1`).flush([{ alertId: 1 }]);
    });
  });

  // ── getByRecipient ──────────────────────────────────────────────────────────
  describe('getByRecipient()', () => {
    it('sends GET to the correct URL', () => {
      service.getByRecipient(5).subscribe();
      const req = http.expectOne(`${BASE}/recipient/5`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── getUnread ───────────────────────────────────────────────────────────────
  describe('getUnread()', () => {
    it('sends GET to unread endpoint', () => {
      service.getUnread(3).subscribe();
      const req = http.expectOne(`${BASE}/unread/3`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  // ── getUnreadCount ──────────────────────────────────────────────────────────
  describe('getUnreadCount()', () => {
    it('returns the count from the server', (done) => {
      service.getUnreadCount(2).subscribe((count) => {
        expect(count).toBe(7);
        done();
      });
      http.expectOne(`${BASE}/count/2`).flush(7);
    });
  });

  // ── markRead ────────────────────────────────────────────────────────────────
  describe('markRead()', () => {
    it('sends PUT to the correct URL', () => {
      service.markRead(10).subscribe();
      const req = http.expectOne(`${BASE}/10/read`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  // ── markAllRead ─────────────────────────────────────────────────────────────
  describe('markAllRead()', () => {
    it('sends PUT to read-all endpoint', () => {
      service.markAllRead(4).subscribe();
      const req = http.expectOne(`${BASE}/read-all/4`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });

  // ── acknowledge ─────────────────────────────────────────────────────────────
  describe('acknowledge()', () => {
    it('sends PUT to acknowledge endpoint', () => {
      service.acknowledge(15).subscribe();
      const req = http.expectOne(`${BASE}/15/acknowledge`);
      expect(req.request.method).toBe('PUT');
      req.flush('OK');
    });
  });
});
