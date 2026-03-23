import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { PrismaClient, GoodsStatus, OrderStatus, AfterSaleStatus, AfterSaleType } from '@prisma/client'
import {
  createAddressSchema,
  createAfterSaleSchema,
  createCartItemSchema,
  createOrderSchema,
  updateAddressSchema,
  updateCartItemSchema
} from './validators.js'

const prisma = new PrismaClient()
const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

function getUserId(req) {
  const header = req.headers['x-user-id']
  if (typeof header === 'string' && header.trim()) return header.trim()
  return 'demo'
}

function safeJsonParse(value, fallback) {
  if (typeof value !== 'string') return fallback
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}

function mapGoods(g) {
  return {
    id: g.id,
    title: g.title,
    cover: g.cover,
    images: safeJsonParse(g.imagesJson, []),
    detail: g.detail,
    price: g.price,
    originPrice: g.originPrice,
    sales: g.sales,
    tags: safeJsonParse(g.tagsJson, []),
    categoryId: g.categoryId
  }
}

function mapSku(s) {
  return {
    id: s.id,
    goodsId: s.goodsId,
    color: s.color,
    size: s.size,
    price: s.price,
    stock: s.stock
  }
}

app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

app.get('/categories', async (_req, res) => {
  const data = await prisma.category.findMany({ orderBy: { createdAt: 'asc' } })
  res.json({ data })
})

app.get('/goods', async (req, res) => {
  const { query, categoryId, sort, page = '1', pageSize = '20' } = req.query

  const where = {
    status: GoodsStatus.ON,
    ...(typeof categoryId === 'string' && categoryId ? { categoryId } : {}),
    ...(typeof query === 'string' && query.trim() ? { title: { contains: query.trim() } } : {})
  }

  const p = Math.max(1, Number(page) || 1)
  const ps = Math.max(1, Math.min(100, Number(pageSize) || 20))
  const skip = (p - 1) * ps
  const sortKey = typeof sort === 'string' ? sort : 'default'

  const orderBy =
    sortKey === 'sales'
      ? { sales: 'desc' }
      : sortKey === 'new'
        ? { createdAt: 'desc' }
        : sortKey === 'price'
          ? { price: 'asc' }
          : { createdAt: 'desc' }

  const [total, list] = await prisma.$transaction([
    prisma.goods.count({ where }),
    prisma.goods.findMany({ where, orderBy, skip, take: ps })
  ])

  res.json({ data: list.map(mapGoods), page: p, pageSize: ps, total })
})

app.get('/goods/:id', async (req, res) => {
  const goods = await prisma.goods.findFirst({
    where: { id: req.params.id, status: GoodsStatus.ON },
    include: { skus: true }
  })
  if (!goods) return res.status(404).json({ message: 'NOT_FOUND' })
  res.json({ data: { ...mapGoods(goods), skus: goods.skus.map(mapSku) } })
})

app.get('/cart', async (req, res) => {
  const userId = getUserId(req)
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { sku: { include: { goods: true } } },
    orderBy: { createdAt: 'desc' }
  })
  const data = items.map((it) => ({
    skuId: it.skuId,
    goodsId: it.sku.goodsId,
    title: it.sku.goods.title,
    cover: it.sku.goods.cover,
    skuText: `${it.sku.color} / ${it.sku.size}`,
    price: it.sku.price,
    count: it.count
  }))
  res.json({ data })
})

app.post('/cart', async (req, res) => {
  const userId = getUserId(req)
  const parsed = createCartItemSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'BAD_REQUEST', issues: parsed.error.issues })

  const { skuId, count } = parsed.data
  const sku = await prisma.sku.findUnique({ where: { id: skuId }, include: { goods: true } })
  if (!sku) return res.status(404).json({ message: 'SKU_NOT_FOUND' })
  if (sku.goods.status !== GoodsStatus.ON) return res.status(404).json({ message: 'GOODS_NOT_FOUND' })

  await prisma.cartItem.upsert({
    where: { userId_skuId: { userId, skuId } },
    update: { count: { increment: count } },
    create: { userId, skuId, count }
  })

  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { sku: { include: { goods: true } } },
    orderBy: { createdAt: 'desc' }
  })
  const data = items.map((it) => ({
    skuId: it.skuId,
    goodsId: it.sku.goodsId,
    title: it.sku.goods.title,
    cover: it.sku.goods.cover,
    skuText: `${it.sku.color} / ${it.sku.size}`,
    price: it.sku.price,
    count: it.count
  }))
  res.json({ data })
})

app.patch('/cart/:skuId', async (req, res) => {
  const userId = getUserId(req)
  const parsed = updateCartItemSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'BAD_REQUEST', issues: parsed.error.issues })
  const skuId = req.params.skuId

  const existing = await prisma.cartItem.findUnique({ where: { userId_skuId: { userId, skuId } } })
  if (!existing) return res.status(404).json({ message: 'NOT_FOUND' })

  const nextCount = parsed.data.count ?? existing.count
  await prisma.cartItem.update({ where: { id: existing.id }, data: { count: nextCount } })

  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { sku: { include: { goods: true } } },
    orderBy: { createdAt: 'desc' }
  })
  const data = items.map((it) => ({
    skuId: it.skuId,
    goodsId: it.sku.goodsId,
    title: it.sku.goods.title,
    cover: it.sku.goods.cover,
    skuText: `${it.sku.color} / ${it.sku.size}`,
    price: it.sku.price,
    count: it.count
  }))
  res.json({ data })
})

app.delete('/cart/:skuId', async (req, res) => {
  const userId = getUserId(req)
  const skuId = req.params.skuId
  await prisma.cartItem.deleteMany({ where: { userId, skuId } })
  res.json({ ok: true })
})

app.get('/addresses', async (req, res) => {
  const userId = getUserId(req)
  const data = await prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] })
  res.json({ data })
})

app.post('/addresses', async (req, res) => {
  const userId = getUserId(req)
  const parsed = createAddressSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'BAD_REQUEST', issues: parsed.error.issues })

  const input = parsed.data
  const item = await prisma.$transaction(async (tx) => {
    if (input.isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } })
    const created = await tx.address.create({ data: { userId, ...input, isDefault: Boolean(input.isDefault) } })
    const anyDefault = await tx.address.count({ where: { userId, isDefault: true } })
    if (anyDefault === 0) {
      const first = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: 'asc' } })
      if (first) await tx.address.update({ where: { id: first.id }, data: { isDefault: true } })
    }
    return created
  })

  res.status(201).json({ data: item })
})

app.patch('/addresses/:id', async (req, res) => {
  const userId = getUserId(req)
  const parsed = updateAddressSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'BAD_REQUEST', issues: parsed.error.issues })
  const id = req.params.id

  const existing = await prisma.address.findFirst({ where: { id, userId } })
  if (!existing) return res.status(404).json({ message: 'NOT_FOUND' })

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } })
    const item = await tx.address.update({ where: { id }, data: parsed.data })
    const anyDefault = await tx.address.count({ where: { userId, isDefault: true } })
    if (anyDefault === 0) {
      const first = await tx.address.findFirst({ where: { userId }, orderBy: { createdAt: 'asc' } })
      if (first) await tx.address.update({ where: { id: first.id }, data: { isDefault: true } })
    }
    return item
  })

  res.json({ data: updated })
})

app.delete('/addresses/:id', async (req, res) => {
  const userId = getUserId(req)
  const id = req.params.id
  await prisma.address.deleteMany({ where: { id, userId } })
  const anyDefault = await prisma.address.count({ where: { userId, isDefault: true } })
  if (anyDefault === 0) {
    const first = await prisma.address.findFirst({ where: { userId }, orderBy: { createdAt: 'asc' } })
    if (first) await prisma.address.update({ where: { id: first.id }, data: { isDefault: true } })
  }
  res.json({ ok: true })
})

app.get('/orders', async (req, res) => {
  const userId = getUserId(req)
  const { status, page = '1', pageSize = '20' } = req.query

  const where = {
    userId,
    ...(typeof status === 'string' && status && status !== 'all'
      ? {
          status:
            status === 'pendingPay'
              ? OrderStatus.PENDING_PAY
              : status === 'paid'
                ? OrderStatus.PAID
                : status === 'completed'
                  ? OrderStatus.COMPLETED
                  : OrderStatus.CANCELLED
        }
      : {})
  }

  const p = Math.max(1, Number(page) || 1)
  const ps = Math.max(1, Math.min(100, Number(pageSize) || 20))
  const skip = (p - 1) * ps

  const [total, list] = await prisma.$transaction([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: { items: true, address: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: ps
    })
  ])

  const data = list.map((o) => ({
    id: o.id,
    orderNo: o.orderNo,
    status:
      o.status === OrderStatus.PENDING_PAY
        ? 'pendingPay'
        : o.status === OrderStatus.PAID
          ? 'paid'
          : o.status === OrderStatus.COMPLETED
            ? 'completed'
            : 'cancelled',
    items: o.items,
    address: o.address,
    goodsAmount: o.goodsAmount,
    freightAmount: o.freightAmount,
    payAmount: o.payAmount,
    createdAt: o.createdAt.getTime()
  }))

  res.json({ data, page: p, pageSize: ps, total })
})

app.get('/orders/:id', async (req, res) => {
  const userId = getUserId(req)
  const o = await prisma.order.findFirst({ where: { id: req.params.id, userId }, include: { items: true, address: true } })
  if (!o) return res.status(404).json({ message: 'NOT_FOUND' })
  const data = {
    id: o.id,
    orderNo: o.orderNo,
    status:
      o.status === OrderStatus.PENDING_PAY
        ? 'pendingPay'
        : o.status === OrderStatus.PAID
          ? 'paid'
          : o.status === OrderStatus.COMPLETED
            ? 'completed'
            : 'cancelled',
    items: o.items,
    address: o.address,
    goodsAmount: o.goodsAmount,
    freightAmount: o.freightAmount,
    payAmount: o.payAmount,
    createdAt: o.createdAt.getTime()
  }
  res.json({ data })
})

app.post('/orders', async (req, res) => {
  const userId = getUserId(req)
  const parsed = createOrderSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'BAD_REQUEST', issues: parsed.error.issues })
  const input = parsed.data

  const address = await prisma.address.findFirst({ where: { id: input.addressId, userId } })
  if (!address) return res.status(400).json({ message: 'ADDRESS_NOT_FOUND' })

  const skuIds = input.items.map((i) => i.skuId)
  const skus = await prisma.sku.findMany({
    where: { id: { in: skuIds } },
    include: { goods: true }
  })
  if (skus.length !== skuIds.length) return res.status(400).json({ message: 'INVALID_ITEMS' })

  const skuMap = new Map(skus.map((s) => [s.id, s]))
  const orderItems = input.items.map((it) => {
    const sku = skuMap.get(it.skuId)
    return {
      skuId: sku.id,
      goodsId: sku.goodsId,
      title: sku.goods.title,
      cover: sku.goods.cover,
      skuText: `${sku.color} / ${sku.size}`,
      price: sku.price,
      count: it.count
    }
  })

  const goodsAmount = orderItems.reduce((sum, it) => sum + it.price * it.count, 0)
  const freightAmount = goodsAmount >= 199 ? 0 : 8
  const payAmount = goodsAmount + freightAmount
  const now = Date.now()
  const orderNo = `NO${now}`

  const created = await prisma.order.create({
    data: {
      orderNo,
      userId,
      status: OrderStatus.PENDING_PAY,
      goodsAmount,
      freightAmount,
      payAmount,
      addressId: address.id,
      items: { create: orderItems }
    },
    include: { items: true, address: true }
  })

  res.status(201).json({
    data: {
      id: created.id,
      orderNo: created.orderNo,
      status: 'pendingPay',
      items: created.items,
      address: created.address,
      goodsAmount: created.goodsAmount,
      freightAmount: created.freightAmount,
      payAmount: created.payAmount,
      createdAt: created.createdAt.getTime()
    }
  })
})

app.post('/orders/:id/cancel', async (req, res) => {
  const userId = getUserId(req)
  const id = req.params.id
  const existing = await prisma.order.findFirst({ where: { id, userId } })
  if (!existing) return res.status(404).json({ message: 'NOT_FOUND' })
  const updated = await prisma.order.update({ where: { id }, data: { status: OrderStatus.CANCELLED } })
  res.json({ data: { id: updated.id, status: 'cancelled' } })
})

app.post('/orders/:id/confirm', async (req, res) => {
  const userId = getUserId(req)
  const id = req.params.id
  const existing = await prisma.order.findFirst({ where: { id, userId } })
  if (!existing) return res.status(404).json({ message: 'NOT_FOUND' })
  const updated = await prisma.order.update({ where: { id }, data: { status: OrderStatus.COMPLETED } })
  res.json({ data: { id: updated.id, status: 'completed' } })
})

app.post('/pay/prepay', async (req, res) => {
  const userId = getUserId(req)
  const { orderId } = req.body || {}
  if (!orderId) return res.status(400).json({ message: 'BAD_REQUEST' })
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } })
  if (!order) return res.status(404).json({ message: 'NOT_FOUND' })
  res.json({ data: { orderId: order.id } })
})

app.post('/pay/mark-paid', async (req, res) => {
  const userId = getUserId(req)
  const { orderId } = req.body || {}
  if (!orderId) return res.status(400).json({ message: 'BAD_REQUEST' })
  const existing = await prisma.order.findFirst({ where: { id: orderId, userId } })
  if (!existing) return res.status(404).json({ message: 'NOT_FOUND' })
  const updated = await prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.PAID } })
  res.json({ data: { id: updated.id, status: 'paid' } })
})

app.get('/after-sales', async (req, res) => {
  const userId = getUserId(req)
  const { orderId } = req.query
  const where = {
    userId,
    ...(typeof orderId === 'string' && orderId ? { orderId } : {})
  }
  const data = await prisma.afterSale.findMany({ where, orderBy: { createdAt: 'desc' } })
  res.json({ data })
})

app.post('/after-sales', async (req, res) => {
  const userId = getUserId(req)
  const parsed = createAfterSaleSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'BAD_REQUEST', issues: parsed.error.issues })
  const input = parsed.data

  const order = await prisma.order.findFirst({ where: { id: input.orderId, userId } })
  if (!order) return res.status(404).json({ message: 'ORDER_NOT_FOUND' })

  const item = await prisma.afterSale.create({
    data: {
      userId,
      orderId: input.orderId,
      type: input.type === 'refund' ? AfterSaleType.REFUND : input.type === 'exchange' ? AfterSaleType.EXCHANGE : AfterSaleType.RETURN,
      reason: input.reason,
      desc: input.desc ?? '',
      status: AfterSaleStatus.SUBMITTED
    }
  })

  res.status(201).json({ data: item })
})

app.post('/__dev/reset', async (req, res) => {
  const userId = getUserId(req)
  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { userId } }),
    prisma.afterSale.deleteMany({ where: { userId } }),
    prisma.order.deleteMany({ where: { userId } }),
    prisma.address.deleteMany({ where: { userId } })
  ])
  res.json({ ok: true })
})

app.use((_err, _req, res, _next) => {
  res.status(500).json({ message: 'INTERNAL_ERROR' })
})

const port = Number(process.env.PORT) || 3001
app.listen(port, () => {
  console.log(`api listening on http://localhost:${port}`)
})
