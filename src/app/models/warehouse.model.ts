export interface Warehouse {
  warehouseId: number;
  name: string;
  location: string;
  address?: string;
  managerId?: number;
  capacity: number;
  phone?: string;
  isActive: boolean;
  createdAt?: string;
}
