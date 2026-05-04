export interface Alert {
  alertId: number;
  recipientId: number;
  alertType: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  relatedProductId?: number;
  relatedWarehouseId?: number;
  isRead: boolean;
  isAcknowledged: boolean;
  createdAt?: string;
}
