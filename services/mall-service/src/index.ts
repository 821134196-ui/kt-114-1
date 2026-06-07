import express from 'express';
import cors from 'cors';
import { prisma, parseStringList, parseJSON, serializeJSON } from '@agri/db';
import {
  success, fail, asyncHandler, getPagination, buildPaginationResult,
  generateOrderNo, getMockUserId,
} from '@agri/service-common';

function enrichOrderWithTrace(order: any) {
  if (!order) return order;
  return {
    ...order,
    items: (order.items || []).map((it: any) => {
      if (!it.batch) return it;
      return {
        ...it,
        batch: {
          ...it.batch,
          traceNodes: (it.batch.traceNodes || []).map((n: any) => ({
            ...n,
            imageUrls: parseStringList(n.imageUrls),
            metadata: parseJSON(n.metadata),
          })),
          inspectionReports: (it.batch.inspectionReports || []).map((r: any) => ({
            ...r,
            items: parseJSON(r.items) || {},
          })),
        },
      };
    }),
    payment: order.payment
      ? { ...order.payment, rawResponse: parseJSON(order.payment.rawResponse) }
      : null,
  };
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  success(res, { status: 'ok', service: 'mall-service' });
});

app.get('/cart', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  success(res, items);
}));

app.post('/cart', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const { productId, quantity = 1 } = req.body;
  if (!productId) return fail(res, 'productId 必填');

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return fail(res, '商品不存在', 1, 404);
  if (!product.isActive) return fail(res, '商品已下架');

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + quantity },
    });
    success(res, updated);
  } else {
    const created = await prisma.cartItem.create({
      data: { userId, productId, quantity },
    });
    success(res, created);
  }
}));

app.put('/cart/:id', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const { quantity, selected } = req.body;
  const item = await prisma.cartItem.findUnique({ where: { id: req.params.id } });
  if (!item || item.userId !== userId) return fail(res, '购物车项不存在', 1, 404);

  const data: any = {};
  if (typeof quantity === 'number') data.quantity = quantity;
  if (typeof selected === 'boolean') data.selected = selected;

  const updated = await prisma.cartItem.update({ where: { id: item.id }, data });
  success(res, updated);
}));

app.delete('/cart/:id', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const item = await prisma.cartItem.findUnique({ where: { id: req.params.id } });
  if (!item || item.userId !== userId) return fail(res, '购物车项不存在', 1, 404);
  await prisma.cartItem.delete({ where: { id: item.id } });
  success(res, null);
}));

app.get('/orders', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const { page, pageSize } = getPagination(req.query);
  const { status } = req.query as any;
  const where: any = { userId };
  if (status) where.status = status;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true, payment: true, shipments: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count({ where }),
  ]);
  success(res, buildPaginationResult(orders, total, { page, pageSize }));
}));

app.get('/orders/:id', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: {
      items: {
        include: {
          batch: {
            include: {
              traceNodes: { orderBy: { timestamp: 'asc' } },
              inspectionReports: true,
            },
          },
        },
      },
      payment: true,
      shipments: true,
    },
  });
  if (!order || order.userId !== userId) return fail(res, '订单不存在', 1, 404);
  success(res, enrichOrderWithTrace(order));
}));

app.post('/orders', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const { items, recipientName, recipientPhone, address, coldChainRequired = true, remark } = req.body;

  if (!items || !items.length) return fail(res, '购物车为空');
  if (!recipientName || !recipientPhone || !address) return fail(res, '收货信息不完整');

  const productIds = items.map((i: any) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    include: { batches: { where: { status: 'ON_SALE' }, take: 1 } },
  });

  if (products.length !== productIds.length) return fail(res, '部分商品已下架');

  let totalAmount = 0;
  const orderItems: any[] = [];

  for (const item of items) {
    const product = products.find((p: any) => p.id === item.productId);
    if (!product) continue;
    const price = parseFloat((product.price as any).toString());
    const subtotal = price * item.quantity;
    totalAmount += subtotal;
    const batch = (product.batches as any[])[0];
    orderItems.push({
      productId: product.id,
      batchId: batch?.id,
      productName: product.name,
      productImage: product.imageUrl,
      unitPrice: price,
      quantity: item.quantity,
      subtotal,
    });
  }

  const orderNo = generateOrderNo();
  const order = await prisma.order.create({
    data: {
      orderNo,
      userId,
      totalAmount,
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      recipientName,
      recipientPhone,
      address,
      coldChainRequired,
      remark,
      items: { create: orderItems },
    },
    include: { items: true },
  });

  const cartProductIds = items.map((i: any) => i.productId);
  await prisma.cartItem.deleteMany({
    where: { userId, productId: { in: cartProductIds } },
  });

  success(res, order);
}));

app.post('/orders/:id/pay', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const { method = 'sandbox' } = req.body;
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order || order.userId !== userId) return fail(res, '订单不存在', 1, 404);
  if (order.paymentStatus === 'PAID') return fail(res, '订单已支付');

  const payment = await prisma.payment.create({
    data: {
      orderId: order.id,
      paymentNo: `PAY${Date.now()}${Math.floor(Math.random() * 1000)}`,
      amount: order.totalAmount,
      method,
      status: 'PAID',
      transactionId: `SANDBOX_${Date.now()}`,
      paidAt: new Date(),
      rawResponse: serializeJSON({ sandbox: true, paid: true }),
    },
  });

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: 'PAID',
      paymentStatus: 'PAID',
      paidAt: new Date(),
    },
    include: { items: true },
  });

  await prisma.shipment.create({
    data: {
      orderId: order.id,
      trackingNo: `SF${Date.now()}`,
      carrier: '顺丰冷链',
      coldChain: order.coldChainRequired,
      temperature: 4,
      status: '已揽收',
      shippedAt: new Date(),
    },
  });

  for (const item of updatedOrder.items) {
    if (item.batchId) {
      await prisma.scanRecord.updateMany({
        where: { userId, orderId: null },
        data: { orderId: order.id, convertedToOrder: true },
      });
    }
  }

  success(res, { order: updatedOrder, payment });
}));

app.post('/orders/:id/cancel', asyncHandler(async (req, res) => {
  const userId = getMockUserId(req);
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order || order.userId !== userId) return fail(res, '订单不存在', 1, 404);
  if (order.status !== 'PENDING') return fail(res, '当前状态不可取消');
  await prisma.order.update({
    where: { id: order.id },
    data: { status: 'CANCELLED' },
  });
  success(res, null);
}));

app.get('/payments/:orderId', asyncHandler(async (req, res) => {
  const payment = await prisma.payment.findUnique({
    where: { orderId: req.params.orderId },
  });
  if (!payment) return fail(res, '支付记录不存在', 1, 404);
  success(res, payment);
}));

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Mall service running on port ${PORT}`);
});

export default app;
