import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { success, asyncHandler } from '@agri/service-common';

const app = express();
app.use(cors());
app.use(express.json());

const SERVICES = {
  product: process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001',
  trace: process.env.TRACE_SERVICE_URL || 'http://localhost:3002',
  mall: process.env.MALL_SERVICE_URL || 'http://localhost:3003',
  farmer: process.env.FARMER_SERVICE_URL || 'http://localhost:3004',
  recall: process.env.RECALL_SERVICE_URL || 'http://localhost:3005',
  analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3006',
};

app.get('/api/health', (_req, res) => {
  success(res, {
    status: 'ok',
    gateway: 'api-gateway',
    services: Object.keys(SERVICES),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/products', createProxyMiddleware({
  target: SERVICES.product,
  changeOrigin: true,
  pathRewrite: { '^/api/products': '/products' },
}));

app.use('/api/origins', createProxyMiddleware({
  target: SERVICES.product,
  changeOrigin: true,
  pathRewrite: { '^/api/origins': '/origins' },
}));

app.use('/api/batches', createProxyMiddleware({
  target: SERVICES.product,
  changeOrigin: true,
  pathRewrite: { '^/api/batches': '/batches' },
}));

app.use('/api/seasons', createProxyMiddleware({
  target: SERVICES.product,
  changeOrigin: true,
  pathRewrite: { '^/api/seasons': '/seasons' },
}));

app.use('/api/categories', createProxyMiddleware({
  target: SERVICES.product,
  changeOrigin: true,
  pathRewrite: { '^/api/categories': '/categories' },
}));

app.use('/api/trace', createProxyMiddleware({
  target: SERVICES.trace,
  changeOrigin: true,
  pathRewrite: { '^/api/trace': '' },
}));

app.use('/api/cart', createProxyMiddleware({
  target: SERVICES.mall,
  changeOrigin: true,
  pathRewrite: { '^/api/cart': '/cart' },
}));

app.use('/api/orders', createProxyMiddleware({
  target: SERVICES.mall,
  changeOrigin: true,
  pathRewrite: { '^/api/orders': '/orders' },
}));

app.use('/api/payments', createProxyMiddleware({
  target: SERVICES.mall,
  changeOrigin: true,
  pathRewrite: { '^/api/payments': '/payments' },
}));

app.use('/api/farmer', createProxyMiddleware({
  target: SERVICES.farmer,
  changeOrigin: true,
  pathRewrite: { '^/api/farmer': '' },
}));

app.use('/api/recalls', createProxyMiddleware({
  target: SERVICES.recall,
  changeOrigin: true,
  pathRewrite: { '^/api/recalls': '/recalls' },
}));

app.use('/api/notifications', createProxyMiddleware({
  target: SERVICES.recall,
  changeOrigin: true,
  pathRewrite: { '^/api/notifications': '/notifications' },
}));

app.use('/api/affected-batches', createProxyMiddleware({
  target: SERVICES.recall,
  changeOrigin: true,
  pathRewrite: { '^/api/affected-batches': '/affected-batches' },
}));

app.use('/api/analytics', createProxyMiddleware({
  target: SERVICES.analytics,
  changeOrigin: true,
  pathRewrite: { '^/api/analytics': '' },
}));

app.use('/api/service-health', asyncHandler(async (_req, res) => {
  const results: Record<string, string> = {};
  for (const [name, url] of Object.entries(SERVICES)) {
    try {
      const resp = await fetch(`${url}/health`, { signal: AbortSignal.timeout(2000) as any });
      results[name] = resp.ok ? 'UP' : 'DOWN';
    } catch {
      results[name] = 'UNREACHABLE';
    }
  }
  success(res, results);
}));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log('Services:');
  for (const [name, url] of Object.entries(SERVICES)) {
    console.log(`  ${name}: ${url}`);
  }
});

export default app;
