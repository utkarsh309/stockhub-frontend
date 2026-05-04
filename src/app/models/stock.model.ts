export interface StockLevel {
  stockId: number;
  warehouseId: number;
  productId: number;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lastUpdated?: string;
}

export interface StockOperationRequest {
  warehouseId: number;
  productId: number;
  quantity: number;
  reason?: string;
  notes?: string;
}

export interface TransferRequest {
  sourceWarehouseId: number;       
  destinationWarehouseId: number;  
  productId: number;
  quantity: number;
  performedBy: number;             
  notes?: string;
}
