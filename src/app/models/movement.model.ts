export interface Movement {
  movementId: number;
  productId: number;
  warehouseId: number;
  movementType: string;
  quantity: number;
  balanceAfter?: number;
  referenceId?: number;
  referenceType?: string;
  performedBy?: number;
  notes?: string;
  movementDate?: string;
}
