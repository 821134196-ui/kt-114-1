import express from 'express';
import cors from 'cors';
import { prisma } from '@agri/db';
import { success, fail, asyncHandler, getPagination, buildPaginationResult } from '@agri/service-common';

const app = express();
app.use(cors());
app.use(express.json());

const MOCK_REGULATOR_ID = 'regulator-demo-uuid-001';

app.get('/health', (_req, res) => {
  success(res, { status: 'ok', service: 'recall-service' });
});

app.get('/recalls', asyncHandler(async (req, res) => {
  const { page, pageSize } = getPagination(req.query);
  const { status } = req.query as any;
  const where: any = {};
  if (status) where.status = status;
  const [recalls, total] = await Promise.all([
    prisma.recall.findMany({
      where,
      include: {
        batches: { include: { batch: { include: { product: true, farmer: true } } } },
        notifications: true,
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.recall.count({ where }),
  ]);
  success(res, buildPaginationResult(recalls, total, { page, pageSize }));
}));

app.get('/recalls/:id', asyncHandler(async (req, res) => {
  const recall = await prisma.recall.findUnique({
    where: { id: req.params.id },
    include: {
      batches: { include: { batch: { include: { product: true, farmer: true, traceNodes: true } } } },
      notifications: true,
    },
  });
  if (!recall) return fail(res, '召回记录不存在', 1, 404);
  success(res, recall);
}));

app.post('/recalls', asyncHandler(async (req, res) => {
  const { title, reason, batchIds } = req.body;
  if (!title || !reason || !batchIds || !batchIds.length)
    return fail(res, '缺少必要字段');
  const recall = await prisma.recall.create({
    data: {
      title,
      reason,
      status: 'DRAFT',
      publisherId: MOCK_REGULATOR_ID,
      batches: {
        create: batchIds.map((batchId: string) => ({
          batch: { connect: { id: batchId } },
        })),
      },
    },
    include: { batches: true },
  });
  success(res, recall);
}));

app.post('/recalls/:id/publish', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const recall = await prisma.recall.findUnique({
    where: { id },
    include: { batches: { include: { batch: true } } },
  });
  if (!recall) return fail(res, '召回记录不存在', 1, 404);

  const updated = await prisma.recall.update({
    where: { id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
    include: { batches: true },
  });

  for (const rb of recall.batches) {
    await prisma.batch.update({
      where: { id: rb.batchId },
      data: { status: 'RECALLED' },
    });
    await prisma.recallNotification.createMany({
      data: [
        {
          recallId: id,
          targetType: 'FARMER',
          targetId: rb.batch.farmerId,
          message: `监管召回通知：批次 ${rb.batch.batchNo} 因"${recall.reason}"被要求召回，请立即处理。`,
        },
        {
          recallId: id,
          targetType: 'CONSUMER',
          targetId: 'all',
          message: `安全提示：${recall.title}，如已购买相关批次产品请联系客服退换。`,
        },
      ],
    });
  }
  success(res, updated);
}));

app.post('/recalls/:id/resolve', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updated = await prisma.recall.update({
    where: { id },
    data: { status: 'RESOLVED' },
  });
  success(res, updated);
}));

app.get('/notifications', asyncHandler(async (req, res) => {
  const { targetType, targetId, unreadOnly } = req.query as any;
  const where: any = {};
  if (targetType) where.targetType = targetType;
  if (targetId) where.targetId = targetId;
  if (unreadOnly === 'true') where.read = false;
  const notifications = await prisma.recallNotification.findMany({
    where,
    include: { recall: true },
    orderBy: { sentAt: 'desc' },
  });
  success(res, notifications);
}));

app.put('/notifications/:id/read', asyncHandler(async (req, res) => {
  const updated = await prisma.recallNotification.update({
    where: { id: req.params.id },
    data: { read: true },
  });
  success(res, updated);
}));

app.get('/affected-batches/search', asyncHandler(async (req, res) => {
  const { keyword } = req.query as any;
  if (!keyword) return success(res, []);
  const batches = await prisma.batch.findMany({
    where: {
      OR: [
        { batchNo: { contains: keyword } },
        { traceCode: { contains: keyword } },
        { product: { name: { contains: keyword } } },
      ],
      status: { not: 'RECALLED' },
    },
    include: { product: true, farmer: true },
    take: 20,
  });
  success(res, batches);
}));

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Recall service running on port ${PORT}`);
});

export default app;
