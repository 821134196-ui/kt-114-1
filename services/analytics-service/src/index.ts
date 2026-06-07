import express from 'express';
import cors from 'cors';
import { prisma } from '@agri/db';
import { success, asyncHandler } from '@agri/service-common';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  success(res, { status: 'ok', service: 'analytics-service' });
});

app.get('/dashboard/summary', asyncHandler(async (_req, res) => {
  const [totalProducts, totalBatches, totalOrders, totalScans, totalUsers] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.batch.count(),
    prisma.order.count(),
    prisma.scanRecord.count(),
    prisma.user.count({ where: { role: 'CONSUMER' } }),
  ]);
  const totalRevenue: any = await prisma.$queryRawUnsafe(`
    SELECT COALESCE(SUM(CAST(totalAmount AS REAL)), 0) as revenue
    FROM "Order"
    WHERE paymentStatus = 'PAID'
  `);
  success(res, {
    totalProducts,
    totalBatches,
    totalOrders,
    totalScans,
    totalUsers,
    totalRevenue: (totalRevenue as any)[0]?.revenue || 0,
  });
}));

app.get('/scan-conversion', asyncHandler(async (req, res) => {
  const days = parseInt((req.query.days as string) || '30');
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const totalScans = await prisma.scanRecord.count({
    where: { scannedAt: { gte: startDate } },
  });
  const convertedScans = await prisma.scanRecord.count({
    where: { scannedAt: { gte: startDate }, convertedToOrder: true },
  });
  const uniqueUsers = await prisma.scanRecord.findMany({
    where: { scannedAt: { gte: startDate } },
    distinct: ['userId'],
    select: { userId: true },
  });
  const byDate: any = await prisma.$queryRawUnsafe(`
    SELECT
      date(scannedAt) as date,
      COUNT(*) as totalScans,
      SUM(CASE WHEN convertedToOrder = 1 THEN 1 ELSE 0 END) as converted
    FROM ScanRecord
    WHERE scannedAt >= '${startDate.toISOString()}'
    GROUP BY date(scannedAt)
    ORDER BY date ASC
  `);
  success(res, {
    totalScans,
    convertedScans,
    conversionRate: totalScans > 0 ? convertedScans / totalScans : 0,
    uniqueUsers: uniqueUsers.length,
    byDate,
  });
}));

app.get('/scan-vs-order', asyncHandler(async (req, res) => {
  const days = parseInt((req.query.days as string) || '30');
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const scansByDate: any = await prisma.$queryRawUnsafe(`
    SELECT date(scannedAt) as date, COUNT(*) as scans
    FROM ScanRecord
    WHERE scannedAt >= '${startDate.toISOString()}'
    GROUP BY date(scannedAt)
    ORDER BY date ASC
  `);
  const ordersByDate: any = await prisma.$queryRawUnsafe(`
    SELECT date(createdAt) as date, COUNT(*) as orders,
           COALESCE(SUM(CAST(totalAmount AS REAL)), 0) as revenue
    FROM "Order"
    WHERE createdAt >= '${startDate.toISOString()}' AND paymentStatus = 'PAID'
    GROUP BY date(createdAt)
    ORDER BY date ASC
  `);
  success(res, { scansByDate, ordersByDate });
}));

app.get('/repurchase', asyncHandler(async (req, res) => {
  const days = parseInt((req.query.days as string) || '90');
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const customerOrders: any[] = await prisma.$queryRawUnsafe(`
    SELECT userId, COUNT(*) as orderCount
    FROM "Order"
    WHERE createdAt >= '${startDate.toISOString()}' AND paymentStatus = 'PAID'
    GROUP BY userId
  `);
  const totalCustomers = customerOrders.length;
  const repeatCustomers = customerOrders.filter((c: any) => c.orderCount > 1).length;
  const totalOrders = customerOrders.reduce((sum: number, c: any) => sum + c.orderCount, 0);
  const repurchaseByDate: any = await prisma.$queryRawUnsafe(`
    SELECT date(o.createdAt) as date,
           COUNT(DISTINCT o.userId) as customers,
           COUNT(DISTINCT CASE WHEN prev.userCount > 0 THEN o.userId END) as repeatCustomers
    FROM "Order" o
    LEFT JOIN (
      SELECT userId, COUNT(*) as userCount
      FROM "Order"
      WHERE paymentStatus = 'PAID'
      GROUP BY userId
      HAVING COUNT(*) > 1
    ) prev ON o.userId = prev.userId
    WHERE o.createdAt >= '${startDate.toISOString()}' AND o.paymentStatus = 'PAID'
    GROUP BY date(o.createdAt)
    ORDER BY date ASC
  `);
  success(res, {
    totalCustomers,
    repeatCustomers,
    repeatRate: totalCustomers > 0 ? repeatCustomers / totalCustomers : 0,
    avgOrderFrequency: totalCustomers > 0 ? totalOrders / totalCustomers : 0,
    repurchaseByDate,
  });
}));

app.get('/top-products', asyncHandler(async (req, res) => {
  const limit = parseInt((req.query.limit as string) || '10');
  const topProducts: any = await prisma.$queryRawUnsafe(`
    SELECT
      p.id,
      p.name,
      p.imageUrl,
      COUNT(oi.id) as orderCount,
      COALESCE(SUM(CAST(oi.subtotal AS REAL)), 0) as revenue
    FROM OrderItem oi
    JOIN "Order" o ON oi.orderId = o.id
    JOIN Product p ON oi.productId = p.id
    WHERE o.paymentStatus = 'PAID'
    GROUP BY p.id, p.name, p.imageUrl
    ORDER BY revenue DESC
    LIMIT ${limit}
  `);
  success(res, topProducts);
}));

app.get('/orders-trend', asyncHandler(async (req, res) => {
  const days = parseInt((req.query.days as string) || '30');
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const trend: any = await prisma.$queryRawUnsafe(`
    SELECT
      date(createdAt) as date,
      COUNT(*) as totalOrders,
      SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) as paidOrders,
      SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) as deliveredOrders,
      COALESCE(SUM(CASE WHEN paymentStatus = 'PAID' THEN CAST(totalAmount AS REAL) ELSE 0 END), 0) as revenue
    FROM "Order"
    WHERE createdAt >= '${startDate.toISOString()}'
    GROUP BY date(createdAt)
    ORDER BY date ASC
  `);
  success(res, trend);
}));

app.get('/origin-distribution', asyncHandler(async (_req, res) => {
  const data: any = await prisma.$queryRawUnsafe(`
    SELECT
      o.id,
      o.name,
      o.province,
      COUNT(p.id) as productCount,
      COUNT(DISTINCT b.id) as batchCount
    FROM Origin o
    LEFT JOIN Product p ON o.id = p.originId
    LEFT JOIN Batch b ON p.id = b.productId
    GROUP BY o.id, o.name, o.province
    ORDER BY productCount DESC
  `);
  success(res, data);
}));

const PORT = process.env.PORT || 3006;
app.listen(PORT, () => {
  console.log(`Analytics service running on port ${PORT}`);
});

export default app;
