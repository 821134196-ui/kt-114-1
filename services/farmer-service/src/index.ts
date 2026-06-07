import express from 'express';
import cors from 'cors';
import {
  prisma, parseStringList, parseJSON, serializeStringList, serializeJSON,
} from '@agri/db';
import {
  success, fail, asyncHandler, getPagination, buildPaginationResult,
  generateBatchNo, generateTraceCode,
} from '@agri/service-common';

function enrichBatchForFarmer(b: any) {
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

function enrichInspection(r: any) {
  return { ...r, items: parseJSON(r.items) || {} };
}

const app = express();
app.use(cors());
app.use(express.json());

const MOCK_FARMER_ID = 'farmer-demo-uuid-001';

app.get('/health', (_req, res) => {
  success(res, { status: 'ok', service: 'farmer-service' });
});

app.get('/profile', asyncHandler(async (_req, res) => {
  const profile = await prisma.farmerProfile.findUnique({
    where: { id: MOCK_FARMER_ID },
    include: { user: true },
  });
  success(res, profile);
}));

app.get('/products', asyncHandler(async (req, res) => {
  const { page, pageSize } = getPagination(req.query);
  const where: any = { farmerId: MOCK_FARMER_ID };
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { origin: true, batches: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);
  success(res, buildPaginationResult(products, total, { page, pageSize }));
}));

app.post('/products', asyncHandler(async (req, res) => {
  const { name, description, imageUrl, price, originId, season, category, unit, stock } = req.body;
  if (!name || !imageUrl || !price || !originId || !season || !category || !unit) {
    return fail(res, '缺少必要字段');
  }
  const product = await prisma.product.create({
    data: {
      name,
      description: description || '',
      imageUrl,
      price,
      originId,
      farmerId: MOCK_FARMER_ID,
      season,
      category,
      unit,
      stock: stock || 0,
    },
  });
  success(res, product);
}));

app.put('/products/:id', asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product || product.farmerId !== MOCK_FARMER_ID)
    return fail(res, '商品不存在', 1, 404);
  const updated = await prisma.product.update({
    where: { id: product.id },
    data: req.body,
  });
  success(res, updated);
}));

app.get('/batches', asyncHandler(async (req, res) => {
  const { page, pageSize } = getPagination(req.query);
  const { status } = req.query as any;
  const where: any = { farmerId: MOCK_FARMER_ID };
  if (status) where.status = status;
  const [batches, total] = await Promise.all([
    prisma.batch.findMany({
      where,
      include: { product: true, traceNodes: true, inspectionReports: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.batch.count({ where }),
  ]);
  success(res, buildPaginationResult(batches.map(enrichBatchForFarmer), total, { page, pageSize }));
}));

app.post('/batches', asyncHandler(async (req, res) => {
  const { productId, quantity, plantingDate, description } = req.body;
  if (!productId || !quantity) return fail(res, '缺少必要字段');
  const batchNo = generateBatchNo();
  const traceCode = generateTraceCode(batchNo);
  const batch = await prisma.batch.create({
    data: {
      productId,
      farmerId: MOCK_FARMER_ID,
      traceCode,
      batchNo,
      status: 'GROWING',
      quantity,
      plantingDate: plantingDate ? new Date(plantingDate) : undefined,
      description,
    },
  });
  await prisma.traceNode.create({
    data: {
      batchId: batch.id,
      type: 'PLANTING',
      title: '播种建档',
      description: `批次 ${batchNo} 已建立档案，计划产量 ${quantity}${req.body.unit || 'kg'}`,
      operator: '农户录入',
      imageUrls: serializeStringList([]),
      metadata: serializeJSON({ quantity, plantingDate }),
    },
  });
  success(res, batch);
}));

app.put('/batches/:id/status', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, description } = req.body;
  const batch = await prisma.batch.findUnique({ where: { id } });
  if (!batch || batch.farmerId !== MOCK_FARMER_ID)
    return fail(res, '批次不存在', 1, 404);
  const updated = await prisma.batch.update({
    where: { id },
    data: { status: status as any },
  });
  const titleMap: any = {
    HARVESTED: '采收完成',
    PROCESSING: '进入加工',
    SHIPPING: '开始发货',
    ON_SALE: '上架销售',
    SOLD_OUT: '已售罄',
  };
  await prisma.traceNode.create({
    data: {
      batchId: id,
      type: (status === 'SHIPPING' ? 'LOGISTICS' : status === 'PROCESSING' ? 'PROCESSING' : 'PLANTING') as any,
      title: titleMap[status] || '状态更新',
      description: description || `状态更新为 ${status}`,
      operator: '农户操作',
      imageUrls: serializeStringList([]),
      metadata: serializeJSON({ status }),
    },
  });
  success(res, updated);
}));

app.get('/batches/:id/inspections', asyncHandler(async (req, res) => {
  const reports = await prisma.inspectionReport.findMany({
    where: { batchId: req.params.id },
    orderBy: { inspectedAt: 'desc' },
  });
  success(res, reports.map(enrichInspection));
}));

app.post('/batches/:id/inspections', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reportNo, agency, inspector, result, items, reportUrl, inspectedAt } = req.body;
  if (!reportNo || !agency || !result || !inspectedAt)
    return fail(res, '缺少必要字段');
  const report = await prisma.inspectionReport.create({
    data: {
      batchId: id,
      reportNo,
      agency,
      inspector: inspector || '质检专员',
      result,
      items: serializeJSON(items || {}),
      reportUrl: reportUrl || '',
      inspectedAt: new Date(inspectedAt),
    },
  });
  await prisma.traceNode.create({
    data: {
      batchId: id,
      type: 'INSPECTION',
      title: `质检报告: ${result}`,
      description: `检测机构: ${agency}, 报告编号: ${reportNo}`,
      operator: inspector || '质检专员',
      imageUrls: serializeStringList(reportUrl ? [reportUrl] : []),
      metadata: serializeJSON({ reportId: report.id, items }),
    },
  });
  success(res, enrichInspection(report));
}));

app.post('/batches/:id/ship', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const batch = await prisma.batch.findUnique({ where: { id } });
  if (!batch || batch.farmerId !== MOCK_FARMER_ID)
    return fail(res, '批次不存在', 1, 404);
  const updated = await prisma.batch.update({
    where: { id },
    data: { status: 'SHIPPING' },
  });
  await prisma.traceNode.create({
    data: {
      batchId: id,
      type: 'LOGISTICS',
      title: '批次发货',
      description: req.body.description || '已从产地发出，进入冷链物流',
      operator: req.body.operator || '农户',
      location: req.body.location,
      imageUrls: serializeStringList([]),
      metadata: serializeJSON({ carrier: req.body.carrier, trackingNo: req.body.trackingNo }),
    },
  });
  success(res, updated);
}));

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Farmer service running on port ${PORT}`);
});

export default app;
