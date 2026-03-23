import { z } from 'zod'

export const createCartItemSchema = z.object({
  skuId: z.string().min(1),
  count: z.number().int().positive().default(1)
})

export const updateCartItemSchema = z.object({
  count: z.number().int().positive().optional()
})

export const createAddressSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(5),
  province: z.string().min(1),
  city: z.string().min(1),
  area: z.string().min(1),
  detail: z.string().min(1),
  isDefault: z.boolean().optional()
})

export const updateAddressSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(5).optional(),
  province: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  area: z.string().min(1).optional(),
  detail: z.string().min(1).optional(),
  isDefault: z.boolean().optional()
})

export const createOrderSchema = z.object({
  addressId: z.string().min(1),
  items: z
    .array(
      z.object({
        skuId: z.string().min(1),
        count: z.number().int().positive()
      })
    )
    .min(1)
})

export const createAfterSaleSchema = z.object({
  orderId: z.string().min(1),
  type: z.enum(['refund', 'return', 'exchange']),
  reason: z.string().min(1),
  desc: z.string().optional()
})
