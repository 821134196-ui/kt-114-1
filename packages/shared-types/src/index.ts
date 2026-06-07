export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginationResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type UserRole = 'CONSUMER' | 'FARMER' | 'REGULATOR';

export type ProductSeason = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER' | 'YEAR_ROUND';

export type BatchStatus = 'GROWING' | 'HARVESTED' | 'PROCESSING' | 'SHIPPING' | 'ON_SALE' | 'SOLD_OUT' | 'RECALLED';

export type TraceNodeType = 'PLANTING' | 'INSPECTION' | 'PROCESSING' | 'LOGISTICS';

export type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';

export type RecallStatus = 'DRAFT' | 'PUBLISHED' | 'RESOLVED';

export interface ProductDTO {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  season: ProductSeason;
  category: string;
  unit: string;
  stock: number;
  isActive: boolean;
  origin: {
    id: string;
    name: string;
    province: string;
    city: string;
    district: string;
  };
  farmer: {
    id: string;
    farmName: string;
  };
}

export interface BatchDTO {
  id: string;
  productId: string;
  productName: string;
  traceCode: string;
  batchNo: string;
  status: BatchStatus;
  quantity: number;
  plantingDate?: string;
  harvestDate?: string;
  description?: string;
}

export interface TraceNodeDTO {
  id: string;
  type: TraceNodeType;
  title: string;
  description: string;
  operator: string;
  location?: string;
  imageUrls: string[];
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface CartItemDTO {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  selected: boolean;
}

export interface OrderDTO {
  id: string;
  orderNo: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  recipientName: string;
  recipientPhone: string;
  address: string;
  coldChainRequired: boolean;
  items: OrderItemDTO[];
  createdAt: string;
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  batchId?: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface ScanStatsDTO {
  totalScans: number;
  uniqueUsers: number;
  conversionRate: number;
  scansByDate: {
    date: string;
    count: number;
  }[];
}

export interface RepurchaseStatsDTO {
  totalCustomers: number;
  repeatCustomers: number;
  repeatRate: number;
  avgOrderFrequency: number;
}
