const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'product-service', port: 3001, script: 'dist/index.js', cwd: 'services/product-service' },
  { name: 'trace-service', port: 3002, script: 'dist/index.js', cwd: 'services/trace-service' },
  { name: 'mall-service', port: 3003, script: 'dist/index.js', cwd: 'services/mall-service' },
  { name: 'farmer-service', port: 3004, script: 'dist/index.js', cwd: 'services/farmer-service' },
  { name: 'recall-service', port: 3005, script: 'dist/index.js', cwd: 'services/recall-service' },
  { name: 'analytics-service', port: 3006, script: 'dist/index.js', cwd: 'services/analytics-service' },
  { name: 'api-gateway', port: 3000, script: 'dist/index.js', cwd: 'apps/api-gateway' },
];

const processes = [];

function startService(svc) {
  return new Promise((resolve) => {
    const fullCwd = path.resolve(__dirname, svc.cwd);
    const p = spawn('node', [svc.script], {
      cwd: fullCwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: false,
    });

    p.stdout.on('data', (data) => {
      process.stdout.write(`[${svc.name}] ${data}`);
    });
    p.stderr.on('data', (data) => {
      process.stderr.write(`[${svc.name} ERR] ${data}`);
    });
    p.on('close', (code) => {
      console.log(`[${svc.name}] exited with code ${code}`);
    });
    processes.push(p);
    setTimeout(resolve, 500);
  });
}

async function main() {
  console.log('Starting all backend services...\n');
  for (const svc of services) {
    await startService(svc);
  }
  console.log(`\nAll services launched!`);
  console.log(`  product:   http://localhost:3001`);
  console.log(`  trace:     http://localhost:3002`);
  console.log(`  mall:      http://localhost:3003`);
  console.log(`  farmer:    http://localhost:3004`);
  console.log(`  recall:    http://localhost:3005`);
  console.log(`  analytics: http://localhost:3006`);
  console.log(`  gateway:   http://localhost:3000`);
  console.log(`\nPress Ctrl+C to stop all services.`);
}

process.on('SIGINT', () => {
  console.log('\nStopping all services...');
  processes.forEach(p => p.kill());
  process.exit(0);
});

main();
