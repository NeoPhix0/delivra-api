const { PrismaClient } = require('./node_modules/@prisma/client');
const p = new PrismaClient();
p.category.findMany()
  .then(d => console.log(JSON.stringify(d, null, 2)))
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
