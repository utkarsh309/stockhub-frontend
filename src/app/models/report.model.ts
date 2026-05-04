export interface StockValuation {
  totalValue: number;
  warehouseBreakdown?: any[];
}

export interface TopMovingProduct {
  productId: number;
  productName?: string;
  sku?: string;
  totalMoved: number;
}

export interface SlowMovingProduct {
  productId: number;
  productName?: string;
  sku?: string;
  lastMovement?: string;
}

export interface DeadStockItem {
  productId: number;
  productName?: string;
  sku?: string;
  daysSinceMovement?: number;
  quantity?: number;
}
