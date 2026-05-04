export interface LineItem {
  lineItemId?: number;
  productId: number;
  quantity: number;
  unitCost: number;
  totalCost?: number;
  receivedQty?: number;
}

export interface PurchaseOrder {
  poId: number;
  supplierId: number;
  warehouseId: number;
  createdBy?: number;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'RECEIVED' | 'CANCELLED';
  totalAmount: number;
  expectedDate?: string;
  receivedDate?: string;
  notes?: string;
  lineItems?: LineItem[];
  createdAt?: string;
}
