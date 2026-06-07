import { prisma, serializeJSON, serializeStringList } from '../src';

async function main() {
  console.log('开始初始化数据...');

  await prisma.recallNotification.deleteMany();
  await prisma.recallBatch.deleteMany();
  await prisma.recall.deleteMany();
  await prisma.scanRecord.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.inspectionReport.deleteMany();
  await prisma.traceNode.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.product.deleteMany();
  await prisma.origin.deleteMany();
  await prisma.farmerProfile.deleteMany();
  await prisma.user.deleteMany();

  const consumer = await prisma.user.create({
    data: {
      id: 'consumer-demo-uuid-001',
      username: 'consumer',
      password: 'consumer123',
      role: 'CONSUMER',
      phone: '13800138000',
    },
  });

  const farmer = await prisma.user.create({
    data: {
      id: 'farmer-user-uuid-001',
      username: 'farmer',
      password: 'farmer123',
      role: 'FARMER',
      phone: '13900139000',
    },
  });

  const regulator = await prisma.user.create({
    data: {
      id: 'regulator-user-uuid-001',
      username: 'regulator',
      password: 'regulator123',
      role: 'REGULATOR',
      phone: '13700137000',
    },
  });

  const farmerProfile = await prisma.farmerProfile.create({
    data: {
      id: 'farmer-demo-uuid-001',
      userId: farmer.id,
      farmName: '绿野农庄',
      farmAddress: '山东省寿光市蔬菜高科技示范园',
      contactName: '张农',
      contactPhone: '13900139000',
      description: '拥有20年种植经验的生态农场，坚持绿色有机种植。',
    },
  });

  const origin1 = await prisma.origin.create({
    data: {
      name: '山东寿光蔬菜基地',
      province: '山东省',
      city: '潍坊市',
      district: '寿光市',
      latitude: 36.88,
      longitude: 118.78,
      description: '中国蔬菜之乡，国家级蔬菜标准化生产示范区',
      imageUrl: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=600',
    },
  });

  const origin2 = await prisma.origin.create({
    data: {
      name: '云南普洱茶山',
      province: '云南省',
      city: '普洱市',
      district: '思茅区',
      latitude: 22.77,
      longitude: 100.97,
      description: '世界茶源，普洱茶核心产区',
      imageUrl: 'https://images.unsplash.com/photo-1564890369478-c89ca7dcfc70?w=600',
    },
  });

  const origin3 = await prisma.origin.create({
    data: {
      name: '赣南脐橙产区',
      province: '江西省',
      city: '赣州市',
      district: '信丰县',
      latitude: 25.39,
      longitude: 114.93,
      description: '中国脐橙之乡，国家地理标志产品',
      imageUrl: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=600',
    },
  });

  const origin4 = await prisma.origin.create({
    data: {
      name: '东北黑土地大米产区',
      province: '黑龙江省',
      city: '哈尔滨市',
      district: '五常市',
      latitude: 44.92,
      longitude: 127.15,
      description: '五常大米核心产区，黑土地有机种植',
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600',
    },
  });

  const product1 = await prisma.product.create({
    data: {
      name: '有机西红柿',
      description: '自然成熟，无农药残留，口感沙甜多汁。富含番茄红素和维生素C，生吃炒菜两相宜。',
      imageUrl: 'https://images.unsplash.com/photo-1546470427-227c7eb6ae04?w=600',
      price: 12.8,
      originId: origin1.id,
      farmerId: farmerProfile.id,
      season: 'SUMMER',
      category: '蔬菜',
      unit: '斤',
      stock: 500,
      isActive: true,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: '生态黄瓜',
      description: '清脆爽口，带刺新鲜，无激素催熟。',
      imageUrl: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600',
      price: 8.5,
      originId: origin1.id,
      farmerId: farmerProfile.id,
      season: 'SPRING',
      category: '蔬菜',
      unit: '斤',
      stock: 300,
      isActive: true,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: '云南古树普洱茶（生茶）',
      description: '精选百年古树春茶，传统手工石磨压制，汤色金黄透亮，回甘持久。',
      imageUrl: 'https://images.unsplash.com/photo-1564890369478-c89ca7dcfc70?w=600',
      price: 288.0,
      originId: origin2.id,
      farmerId: farmerProfile.id,
      season: 'SPRING',
      category: '茶叶',
      unit: '饼(357g)',
      stock: 200,
      isActive: true,
    },
  });

  const product4 = await prisma.product.create({
    data: {
      name: '赣南脐橙',
      description: '皮薄多汁，果肉脆嫩，甜酸适中，维C含量丰富。',
      imageUrl: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=600',
      price: 59.9,
      originId: origin3.id,
      farmerId: farmerProfile.id,
      season: 'AUTUMN',
      category: '水果',
      unit: '箱(5kg)',
      stock: 1000,
      isActive: true,
    },
  });

  const product5 = await prisma.product.create({
    data: {
      name: '五常有机大米',
      description: '黑土地种植，一年一季，颗粒饱满，米香浓郁。',
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600',
      price: 128.0,
      originId: origin4.id,
      farmerId: farmerProfile.id,
      season: 'AUTUMN',
      category: '粮油',
      unit: '袋(5kg)',
      stock: 500,
      isActive: true,
    },
  });

  const product6 = await prisma.product.create({
    data: {
      name: '彩椒组合',
      description: '红、黄、绿三色彩椒，营养丰富，适合沙拉和烹饪。',
      imageUrl: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600',
      price: 18.8,
      originId: origin1.id,
      farmerId: farmerProfile.id,
      season: 'SUMMER',
      category: '蔬菜',
      unit: '斤',
      stock: 200,
      isActive: true,
    },
  });

  const now = new Date();

  const batch1 = await prisma.batch.create({
    data: {
      productId: product1.id,
      farmerId: farmerProfile.id,
      traceCode: 'AGRI20240601TMT001',
      batchNo: 'TM-2024-06-001',
      status: 'ON_SALE',
      quantity: 500,
      plantingDate: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      harvestDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      description: '2024年夏季第一茬有机西红柿',
    },
  });

  const batch2 = await prisma.batch.create({
    data: {
      productId: product2.id,
      farmerId: farmerProfile.id,
      traceCode: 'AGRI20240515HG001',
      batchNo: 'HG-2024-05-001',
      status: 'ON_SALE',
      quantity: 300,
      plantingDate: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      harvestDate: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      description: '春茬生态黄瓜',
    },
  });

  const batch3 = await prisma.batch.create({
    data: {
      productId: product3.id,
      farmerId: farmerProfile.id,
      traceCode: 'AGRI20240320TEA001',
      batchNo: 'TEA-2024-03-001',
      status: 'ON_SALE',
      quantity: 200,
      plantingDate: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000),
      harvestDate: new Date(now.getTime() - 75 * 24 * 60 * 60 * 1000),
      description: '2024年春茶古树茶',
    },
  });

  const batch4 = await prisma.batch.create({
    data: {
      productId: product4.id,
      farmerId: farmerProfile.id,
      traceCode: 'AGRI20241110QC001',
      batchNo: 'QC-2024-11-001',
      status: 'GROWING',
      quantity: 2000,
      plantingDate: new Date(now.getTime() - 200 * 24 * 60 * 60 * 1000),
      description: '2024年秋季脐橙即将成熟',
    },
  });

  const batch5 = await prisma.batch.create({
    data: {
      productId: product5.id,
      farmerId: farmerProfile.id,
      traceCode: 'AGRI20241001RICE001',
      batchNo: 'RICE-2024-10-001',
      status: 'PROCESSING',
      quantity: 1000,
      plantingDate: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000),
      harvestDate: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      description: '2024年新米加工中',
    },
  });

  await prisma.traceNode.createMany({
    data: [
      {
        batchId: batch1.id,
        type: 'PLANTING',
        title: '播种育苗',
        description: '精选有机西红柿种子，采用营养钵育苗，温度控制在25-28℃',
        operator: '张农',
        location: '寿光温室大棚A区',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ seedType: '粉丽人', method: '育苗移栽' }),
        timestamp: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch1.id,
        type: 'PLANTING',
        title: '移栽定植',
        description: '幼苗长至4叶1心时移栽，株距40cm，行距60cm',
        operator: '张农',
        location: '寿光温室大棚A区',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ density: '2800株/亩' }),
        timestamp: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch1.id,
        type: 'INSPECTION',
        title: '农残检测',
        description: '第三方检测机构进行农药残留检测，结果全部合格',
        operator: '国家绿色食品检测中心',
        location: '济南检测实验室',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ reportNo: 'NC20240528001', items: ['有机磷', '氨基甲酸酯', '拟除虫菊酯'], result: '合格' }),
        timestamp: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch1.id,
        type: 'PROCESSING',
        title: '分级筛选',
        description: '按大小、色泽分级，精选A级果占比85%以上',
        operator: '加工车间王师傅',
        location: '农庄加工车间',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ gradeA: '85%', gradeB: '12%', gradeC: '3%' }),
        timestamp: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch1.id,
        type: 'LOGISTICS',
        title: '冷链入库',
        description: '预冷后进入0-4℃恒温冷库保存，全程冷链追踪',
        operator: '冷链物流中心',
        location: '寿光冷链物流中心',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ temperature: 2, carrier: '顺丰冷链' }),
        timestamp: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.traceNode.createMany({
    data: [
      {
        batchId: batch2.id,
        type: 'PLANTING',
        title: '播种育苗',
        description: '津研四号黄瓜品种，温室育苗',
        operator: '张农',
        location: '寿光温室大棚B区',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ seedType: '津研四号' }),
        timestamp: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch2.id,
        type: 'INSPECTION',
        title: '质量检测',
        description: '产品质量安全检测，各项指标合格',
        operator: '农业检测站',
        location: '寿光农产品检测中心',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ result: '合格' }),
        timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch2.id,
        type: 'LOGISTICS',
        title: '采摘发货',
        description: '清晨采摘，当天送达冷链中心',
        operator: '采摘班组',
        location: '寿光温室大棚B区',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ temperature: 4 }),
        timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.traceNode.createMany({
    data: [
      {
        batchId: batch3.id,
        type: 'PLANTING',
        title: '古树春茶采摘',
        description: '清明前采摘一芽二叶，精选百年古树鲜叶',
        operator: '制茶师李师傅',
        location: '云南普洱古茶园',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ treeAge: '100-300年', pickingStandard: '一芽二叶' }),
        timestamp: new Date(now.getTime() - 75 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch3.id,
        type: 'PROCESSING',
        title: '萎凋杀青',
        description: '自然萎凋48小时，铁锅杀青，保留茶叶活性',
        operator: '制茶师李师傅',
        location: '传统制茶坊',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ witheringTime: '48h', method: '手工铁锅杀青' }),
        timestamp: new Date(now.getTime() - 73 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch3.id,
        type: 'PROCESSING',
        title: '晒青压饼',
        description: '日光干燥，石磨手工压制成357g标准饼',
        operator: '制茶师李师傅',
        location: '传统制茶坊',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ weight: '357g', method: '石磨压制' }),
        timestamp: new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch3.id,
        type: 'INSPECTION',
        title: '茶叶品质检测',
        description: '普洱茶农残及品质检测，符合GB/T 22111标准',
        operator: '云南茶叶检测中心',
        location: '昆明',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ reportNo: 'TEA202404001', result: '优质' }),
        timestamp: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.traceNode.createMany({
    data: [
      {
        batchId: batch5.id,
        type: 'PLANTING',
        title: '育秧播种',
        description: '五常稻花香2号，4月中旬育秧',
        operator: '合作社农户',
        location: '五常市民乐朝鲜族乡',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ variety: '稻花香2号' }),
        timestamp: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch5.id,
        type: 'PLANTING',
        title: '秋季收割',
        description: '10月上旬成熟收割，自然晾晒',
        operator: '合作社农户',
        location: '五常市民乐朝鲜族乡',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ moisture: '16%' }),
        timestamp: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch5.id,
        type: 'PROCESSING',
        title: '脱壳碾米',
        description: '低温脱壳，轻碾保留胚芽营养',
        operator: '精米加工厂',
        location: '五常精米加工中心',
        imageUrls: serializeStringList([]),
        metadata: serializeJSON({ millingRate: '65%', grade: '特级' }),
        timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.inspectionReport.createMany({
    data: [
      {
        batchId: batch1.id,
        reportNo: 'NC20240528001',
        agency: '国家绿色食品质量检测中心',
        inspector: '王检测',
        result: '合格',
        items: serializeJSON({
          '有机磷类': '未检出',
          '氨基甲酸酯类': '未检出',
          '拟除虫菊酯类': '未检出',
          '重金属铅': '0.02mg/kg (标准≤0.1)',
          '重金属镉': '0.01mg/kg (标准≤0.05)',
        }),
        inspectedAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        batchId: batch3.id,
        reportNo: 'TEA202404001',
        agency: '云南省茶叶产品质量检验中心',
        inspector: '李质检',
        result: '优质',
        items: serializeJSON({
          '水浸出物': '42.5% (标准≥31%)',
          '茶多酚': '28.2%',
          '氨基酸': '3.8%',
          '咖啡碱': '3.5%',
          '农残': '未检出',
        }),
        inspectedAt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.cartItem.createMany({
    data: [
      { userId: consumer.id, productId: product1.id, quantity: 2, selected: true },
      { userId: consumer.id, productId: product3.id, quantity: 1, selected: true },
    ],
  });

  const sampleOrder = await prisma.order.create({
    data: {
      orderNo: 'ORD' + Date.now().toString().slice(-10),
      userId: consumer.id,
      totalAmount: 85.7,
      status: 'DELIVERED',
      paymentStatus: 'PAID',
      recipientName: '李消费',
      recipientPhone: '13800138000',
      address: '北京市朝阳区建国路88号SOHO现代城A座1801',
      coldChainRequired: true,
      paidAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: product1.id,
            batchId: batch1.id,
            productName: product1.name,
            productImage: product1.imageUrl,
            unitPrice: 12.8,
            quantity: 3,
            subtotal: 38.4,
          },
          {
            productId: product2.id,
            batchId: batch2.id,
            productName: product2.name,
            productImage: product2.imageUrl,
            unitPrice: 8.5,
            quantity: 2,
            subtotal: 17.0,
          },
          {
            productId: product4.id,
            batchId: null,
            productName: product4.name,
            productImage: product4.imageUrl,
            unitPrice: 59.9,
            quantity: 0.5,
            subtotal: 30.3,
          },
        ],
      },
    },
  });

  await prisma.payment.create({
    data: {
      orderId: sampleOrder.id,
      paymentNo: 'PAY' + Date.now().toString().slice(-10),
      amount: sampleOrder.totalAmount,
      method: 'sandbox',
      status: 'PAID',
      transactionId: 'SANDBOX_' + Date.now(),
      paidAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      rawResponse: serializeJSON({ sandbox: true, paid: true }),
    },
  });

  await prisma.shipment.create({
    data: {
      orderId: sampleOrder.id,
      trackingNo: 'SF' + Date.now(),
      carrier: '顺丰冷链',
      coldChain: true,
      temperature: 4,
      status: '已签收',
      shippedAt: new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000),
      deliveredAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000),
    },
  });

  const pastDate = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const scanRecords = [];
  for (let i = 30; i >= 0; i--) {
    const scansToday = Math.floor(Math.random() * 20) + 5;
    for (let j = 0; j < scansToday; j++) {
      const converted = Math.random() < 0.15;
      scanRecords.push({
        traceCode: Math.random() > 0.5 ? batch1.traceCode : batch2.traceCode,
        userId: Math.random() > 0.3 ? consumer.id : null,
        ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        convertedToOrder: converted,
        orderId: converted ? sampleOrder.id : null,
        scannedAt: pastDate(i),
      });
    }
  }
  await prisma.scanRecord.createMany({ data: scanRecords });

  console.log('数据初始化完成！');
  console.log('示例账号：');
  console.log('  消费者: consumer / consumer123');
  console.log('  农户:   farmer   / farmer123');
  console.log('  监管:   regulator/ regulator123');
  console.log('  示例溯源码: ' + batch1.traceCode);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
