import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
export * from '@prisma/client';
export default prisma;

export const UserRole = {
  CONSUMER: 'CONSUMER',
  FARMER: 'FARMER',
  REGULATOR: 'REGULATOR',
} as const;

export const ProductSeason = {
  SPRING: 'SPRING',
  SUMMER: 'SUMMER',
  AUTUMN: 'AUTUMN',
  WINTER: 'WINTER',
  YEAR_ROUND: 'YEAR_ROUND',
} as const;

export const BatchStatus = {
  GROWING: 'GROWING',
  HARVESTED: 'HARVESTED',
  PROCESSING: 'PROCESSING',
  SHIPPING: 'SHIPPING',
  ON_SALE: 'ON_SALE',
  SOLD_OUT: 'SOLD_OUT',
  RECALLED: 'RECALLED',
} as const;

export const TraceNodeType = {
  PLANTING: 'PLANTING',
  INSPECTION: 'INSPECTION',
  PROCESSING: 'PROCESSING',
  LOGISTICS: 'LOGISTICS',
} as const;

export const OrderStatus = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const PaymentStatus = {
  UNPAID: 'UNPAID',
  PAID: 'PAID',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;

export const RecallStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  RESOLVED: 'RESOLVED',
} as const;

export function serializeJSON(obj: unknown): string {
  return JSON.stringify(obj);
}

export function parseJSON<T = unknown>(str: string | null | undefined): T | null {
  if (!str) return null;
  try {
    return JSON.parse(str) as T;
  } catch {
    return null;
  }
}

export function serializeStringList(arr: string[]): string {
  return JSON.stringify(arr || []);
}

export function parseStringList(str: string | null | undefined): string[] {
  if (!str) return [];
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
