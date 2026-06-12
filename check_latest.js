const { PrismaClient } = require('./node_modules/@prisma/client');
const p = new PrismaClient();
p.delivery.findFirst({
  orderBy: { createdAt: 'desc' },
  include: { category: true }
})
.then(d => console.log(JSON.stringify(d, null, 2)))
.catch(e => console.error(e))
.finally(() => p.$disconnect());
