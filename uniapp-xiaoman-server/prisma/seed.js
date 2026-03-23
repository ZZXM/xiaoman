import { PrismaClient, GoodsStatus } from '@prisma/client'

const prisma = new PrismaClient()

function images(arr) {
  return JSON.stringify(arr)
}

function tags(arr) {
  return JSON.stringify(arr)
}

async function main() {
  const categories = [
    { id: 'dress', name: '连衣裙' },
    { id: 'coat', name: '外套' },
    { id: 'tops', name: '上衣' },
    { id: 'pants', name: '裤装' },
    { id: 'skirt', name: '半身裙' },
    { id: 'accessory', name: '配饰' }
  ]

  for (const c of categories) {
    await prisma.category.upsert({
      where: { id: c.id },
      update: { name: c.name },
      create: c
    })
  }

  const goods = [
    {
      id: '1001',
      title: '法式收腰碎花连衣裙',
      cover: 'https://dummyimage.com/600x600/f2f2f2/999&text=1001',
      imagesJson: images([
        'https://dummyimage.com/900x900/f2f2f2/999&text=1001-1',
        'https://dummyimage.com/900x900/f2f2f2/999&text=1001-2'
      ]),
      detail: '轻盈面料，收腰显瘦，适合通勤与约会场景。',
      price: 169,
      originPrice: 239,
      sales: 1223,
      tagsJson: tags(['上新']),
      categoryId: 'dress',
      status: GoodsStatus.ON
    },
    {
      id: '1002',
      title: '通勤小西装外套',
      cover: 'https://dummyimage.com/600x600/f2f2f2/999&text=1002',
      imagesJson: images([
        'https://dummyimage.com/900x900/f2f2f2/999&text=1002-1',
        'https://dummyimage.com/900x900/f2f2f2/999&text=1002-2'
      ]),
      detail: '版型利落，通勤百搭，轻松穿出高级感。',
      price: 199,
      originPrice: 299,
      sales: 876,
      tagsJson: tags(['热卖']),
      categoryId: 'coat',
      status: GoodsStatus.ON
    },
    {
      id: '1003',
      title: '高腰直筒牛仔裤',
      cover: 'https://dummyimage.com/600x600/f2f2f2/999&text=1003',
      imagesJson: images([
        'https://dummyimage.com/900x900/f2f2f2/999&text=1003-1',
        'https://dummyimage.com/900x900/f2f2f2/999&text=1003-2'
      ]),
      detail: '高腰显腿长，直筒不挑身材，四季可穿。',
      price: 129,
      originPrice: 189,
      sales: 2331,
      tagsJson: tags([]),
      categoryId: 'pants',
      status: GoodsStatus.ON
    },
    {
      id: '1004',
      title: '针织开衫上衣',
      cover: 'https://dummyimage.com/600x600/f2f2f2/999&text=1004',
      imagesJson: images([
        'https://dummyimage.com/900x900/f2f2f2/999&text=1004-1',
        'https://dummyimage.com/900x900/f2f2f2/999&text=1004-2'
      ]),
      detail: '柔软亲肤，层次搭配利器，日常百搭。',
      price: 99,
      originPrice: 149,
      sales: 1542,
      tagsJson: tags(['折扣']),
      categoryId: 'tops',
      status: GoodsStatus.ON
    }
  ]

  for (const g of goods) {
    await prisma.goods.upsert({
      where: { id: g.id },
      update: {
        title: g.title,
        cover: g.cover,
        imagesJson: g.imagesJson,
        detail: g.detail,
        price: g.price,
        originPrice: g.originPrice,
        sales: g.sales,
        tagsJson: g.tagsJson,
        categoryId: g.categoryId,
        status: g.status
      },
      create: g
    })
  }

  const colors = ['米白', '黑色', '粉色']
  const sizes = ['S', 'M', 'L', 'XL']

  for (const g of goods) {
    for (const color of colors) {
      for (const size of sizes) {
        const id = `${g.id}-${color}-${size}`
        await prisma.sku.upsert({
          where: { id },
          update: { goodsId: g.id, color, size, price: g.price, stock: 99 },
          create: { id, goodsId: g.id, color, size, price: g.price, stock: 99 }
        })
      }
    }
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect()
  })
