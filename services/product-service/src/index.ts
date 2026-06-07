import express from 'express';
import cors from 'cors';
import { prisma, parseStringList, parseJSON } from '@agri/db';
import { success, fail, asyncHandler, getPagination, buildPaginationResult } from '@agri/service-common';

function enrichBatch(b: any) {
  if (!b) return b;
  return {
    ...b,
    traceNodes: (b.traceNodes || []).map((n: any) => ({
      ...n,
      imageUrls: parseStringList(n.imageUrls),
      metadata: parseJSON(n.metadata),
    })),
    inspectionReports: (b.inspectionReports || []).map((r: any) => ({
      ...r,
      items: parseJSON(r.items) || {},
    })),
  };
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  success(res, { status: 'ok', service: 'product-service' });
});

app.get('/origins', asyncHandler(async (_req, res) => {
  const origins = await prisma.origin.findMany({
    orderBy: { createdAt: 'desc' },
  });
  success(res, origins);
}));

app.get('/origins/:id', asyncHandler(async (req, res) => {
  const origin = await prisma.origin.findUnique({
    where: { id: req.params.id },
    include: { products: { take: 5, include: { farmer: true } } },
  });
  if (!origin) return fail(res, '产地不存在', 1, 404);
  success(res, origin);
}));

app.get('/products', asyncHandler(async (req, res) => {
  const { page, pageSize } = getPagination(req.query);
  const { season, category, originId, keyword, activeOnly } = req.query as any;
  const where: any = {};
  if (season) where.season = season;
  if (category) where.category = category;
  if (originId) where.originId = originId;
  if (keyword) where.name = { contains: keyword };
  if (activeOnly !== 'false') where.isActive = true;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        origin: { select: { id: true, name: true, province: true, city: true, district: true } },
        farmer: { select: { id: true, farmName: true } },
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);
  success(res, buildPaginationResult(products, total, { page, pageSize }));
}));

app.get('/products/:id', asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    include: {
      origin: true,
      farmer: true,
      batches: {
        where: { status: { in: ['ON_SALE', 'SHIPPING', 'HARVESTED'] } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  });
  if (!product) return fail(res, '商品不存在', 1, 404);
  success(res, {
    ...product,
    batches: product.batches.map(enrichBatch),
  });
}));

app.get('/products/:id/batches', asyncHandler(async (req, res) => {
  const batches = await prisma.batch.findMany({
    where: {
      productId: req.params.id,
      status: { not: 'RECALLED' },
    },
    include: {
      product: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  success(res, batches);
}));

app.get('/batches/:id', asyncHandler(async (req, res) => {
  const batch = await prisma.batch.findUnique({
    where: { id: req.params.id },
    include: {
      product: true,
      farmer: true,
      traceNodes: { orderBy: { timestamp: 'asc' } },
      inspectionReports: { orderBy: { inspectedAt: 'desc' } },
    },
  });
  if (!batch) return fail(res, '批次不存在', 1, 404);
  success(res, enrichBatch(batch));
}));

app.get('/batches/by-trace/:traceCode', asyncHandler(async (req, res) => {
  const batch = await prisma.batch.findUnique({
    where: { traceCode: req.params.traceCode },
    include: {
      product: true,
      farmer: true,
      traceNodes: { orderBy: { timestamp: 'asc' } },
      inspectionReports: { orderBy: { inspectedAt: 'desc' } },
    },
  });
  if (!batch) return fail(res, '溯源码无效', 1, 404);
  success(res, enrichBatch(batch));
}));

app.get('/seasons', asyncHandler(async (_req, res) => {
  const seasons = Object.values({
    SPRING: 'SPRING', SUMMER: 'SUMMER', AUTUMN: 'AUTUMN', WINTER: 'WINTER', YEAR_ROUND: 'YEAR_ROUND'
  });
  success(res, seasons);
}));

app.get('/categories', asyncHandler(async (_req, res) => {
  const products = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  });
  success(res, products.map(p => p.category));
}));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Product service running on port ${PORT}`);
});

export default app;
