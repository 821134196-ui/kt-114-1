import { Request, Response, NextFunction } from 'express';
import type { ApiResponse, PaginationParams, PaginationResult } from '@agri/shared-types';

export function success<T>(res: Response, data: T, message = 'success'): void {
  const response: ApiResponse<T> = {
    code: 0,
    message,
    data,
  };
  res.json(response);
}

export function fail(res: Response, message: string, code = 1, statusCode = 400): void {
  res.status(statusCode).json({
    code,
    message,
    data: null,
  });
}

export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function getPagination(query: Record<string, any>): PaginationParams {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || 10;
  return {
    page: Math.max(1, page),
    pageSize: Math.min(100, Math.max(1, pageSize)),
  };
}

export function buildPaginationResult<T>(list: T[], total: number, params: PaginationParams): PaginationResult<T> {
  const totalPages = Math.ceil(total / params.pageSize);
  return {
    list,
    total,
    page: params.page,
    pageSize: params.pageSize,
    totalPages,
  };
}

export function generateOrderNo(): string {
  const now = new Date();
  const dateStr = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `ORD${dateStr}${random}`;
}

export function generateTraceCode(batchNo: string): string {
  const hash = batchNo.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase();
  return `AGRI${hash}${timestamp.slice(-6)}`;
}

export function generateBatchNo(): string {
  const now = new Date();
  const dateStr = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `B${dateStr}${random}`;
}

export function getMockUserId(req: Request): string {
  const userId = req.headers['x-user-id'] as string;
  if (userId) return userId;
  return 'consumer-demo-uuid-001';
}
