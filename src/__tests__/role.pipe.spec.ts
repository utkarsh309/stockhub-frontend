import { RolePipe } from '../app/shared/pipes/role.pipe';

describe('RolePipe', () => {
  let pipe: RolePipe;

  beforeEach(() => {
    pipe = new RolePipe();
  });

  it('transforms ADMIN to Administrator', () => {
    expect(pipe.transform('ADMIN')).toBe('Administrator');
  });

  it('transforms MANAGER to Inventory Manager', () => {
    expect(pipe.transform('MANAGER')).toBe('Inventory Manager');
  });

  it('transforms OFFICER to Purchase Officer', () => {
    expect(pipe.transform('OFFICER')).toBe('Purchase Officer');
  });

  it('transforms STAFF to Warehouse Staff', () => {
    expect(pipe.transform('STAFF')).toBe('Warehouse Staff');
  });

  it('returns the original value for unknown roles', () => {
    expect(pipe.transform('SUPERUSER')).toBe('SUPERUSER');
  });

  it('returns empty string for empty input', () => {
    expect(pipe.transform('')).toBe('');
  });
});
