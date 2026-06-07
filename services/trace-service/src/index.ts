import express from 'express';
import cors from 'cors';
import { prisma, parseStringList, parseJSON, serializeStringList, serializeJSON, TraceNodeType } from '@agri/db';
import { success, fail, asyncHandler, getMockUserId } from '@agri/service-common';

function enrichTraceNode(node: any) {
  return {
    ...node,
    imageUrls: parseStringList(node.imageUrls),
    metadata: parseJSON(node.metadata),
  };
}

function enrichInspectionReport(r: any) {
  return {
    ...r,
    items: parseJSON(r.items) || {},
  };
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  success(res, { status: 'ok', service: 'trace-service' });
});

app.get('/verify/:traceCode', asyncHandler(async (req, res) => {
  const { traceCode } = req.params;
  const batch = await prisma.batch.findUnique({
    where: { traceCode },
    include: {
      product: { include: { origin: true, farmer: true } },
      traceNodes: { orderBy: { timestamp: 'asc' } },
      inspectionReports: { orderBy: { inspectedAt: 'desc' } },
    },
  });
  if (!batch) {
    return fail(res, '溯源码无效或不存在', 1, 404);
  }

  await prisma.scanRecord.create({
    data: {
      traceCode,
      userId: getMockUserId(req),
      ip: (req.headers['x-forwarded-for'] as string) || req.ip,
      userAgent: req.headers['user-agent'],
    },
  });

  const isRecalled = batch.status === 'RECALLED';
  const recallInfo = isRecalled
    ? await prisma.recallBatch.findFirst({
        where: { batchId: batch.id },
        include: { recall: true },
      })
    : null;

  success(res, {
    valid: true,
    batch: {
      ...batch,
      traceNodes: batch.traceNodes.map(enrichTraceNode),
      inspectionReports: batch.inspectionReports.map(enrichInspectionReport),
    },
    isRecalled,
    recallInfo,
    verifyCount: await prisma.scanRecord.count({ where: { traceCode } }),
  });
}));

app.get('/chain/:traceCode', asyncHandler(async (req, res) => {
  const { traceCode } = req.params;
  const batch = await prisma.batch.findUnique({
    where: { traceCode },
    include: {
      product: true,
      farmer: true,
      traceNodes: {
        orderBy: { timestamp: 'asc' },
      },
      inspectionReports: true,
    },
  });
  if (!batch) return fail(res, '溯源码无效', 1, 404);

  const enrichedTimeline = batch.traceNodes.map(enrichTraceNode);
  const nodesByType: Record<string, any[]> = {};
  for (const type of Object.values(TraceNodeType)) {
    nodesByType[type] = enrichedTimeline.filter((n: any) => n.type === type);
  }

  success(res, {
    batch: {
      id: batch.id,
      traceCode: batch.traceCode,
      batchNo: batch.batchNo,
      status: batch.status,
      plantingDate: batch.plantingDate,
      harvestDate: batch.harvestDate,
    },
    product: batch.product,
    farmer: batch.farmer,
    timeline: enrichedTimeline,
    nodesByType,
    inspectionReports: batch.inspectionReports.map(enrichInspectionReport),
  });
}));

app.get('/node-types', asyncHandler(async (_req, res) => {
  const types = Object.values(TraceNodeType).map(t => ({
    key: t,
    label: ({
      PLANTING: '种植环节',
      INSPECTION: '检测环节',
      PROCESSING: '加工环节',
      LOGISTICS: '物流环节',
    } as any)[t] || t,
  }));
  success(res, types);
}));

app.post('/nodes', asyncHandler(async (req, res) => {
  const { batchId, type, title, description, operator, location, imageUrls, metadata } = req.body;
  if (!batchId || !type || !title || !operator) {
    return fail(res, '缺少必要字段');
  }
  const node = await prisma.traceNode.create({
    data: {
      batchId,
      type: type as any,
      title,
      description: description || '',
      operator,
      location,
      imageUrls: serializeStringList(imageUrls || []),
      metadata: serializeJSON(metadata || {}),
    },
  });
  success(res, enrichTraceNode(node));
}));

app.get('/scans/stats', asyncHandler(async (req, res) => {
  const { traceCode, days = '30' } = req.query as any;
  const daysNum = parseInt(days);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysNum);

  const where: any = { scannedAt: { gte: startDate } };
  if (traceCode) where.traceCode = traceCode;

  const total = await prisma.scanRecord.count({ where });
  const converted = await prisma.scanRecord.count({
    where: { ...where, convertedToOrder: true },
  });

  const byDate = await prisma.$queryRawUnsafe<any[]>(`
    SELECT date(scannedAt) as date, count(*) as count
    FROM ScanRecord
    ${traceCode ? `WHERE traceCode = '${traceCode}'` : ''}
    GROUP BY date(scannedAt)
    ORDER BY date DESC
    LIMIT ${daysNum}
  `);

  success(res, {
    totalScans: total,
    convertedScans: converted,
    conversionRate: total > 0 ? converted / total : 0,
    scansByDate: (byDate || []).reverse(),
  });
}));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Trace service running on port ${PORT}`);
});

export default app;
