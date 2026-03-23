<template>
  <view class="page">
    <view class="card" @click="goAddress">
      <view v-if="address" class="addrWrap">
        <view class="addrTop">
          <text class="addrName">{{ address.name }}</text>
          <text class="addrPhone">{{ address.phone }}</text>
          <view v-if="address.isDefault" class="addrTag"><text class="addrTagText">默认</text></view>
        </view>
        <text class="addrText">{{ formatAddress(address) }}</text>
      </view>
      <view v-else class="addrEmpty">
        <text class="addrEmptyText">请选择收货地址</text>
      </view>
    </view>

    <view class="card">
      <view class="cardTitle"><text>商品</text></view>
      <view v-for="it in items" :key="it.skuId" class="row">
        <image class="thumb" :src="it.cover" mode="aspectFill" />
        <view class="info">
          <text class="title">{{ it.title }}</text>
          <text class="sku">{{ it.skuText }} × {{ it.count }}</text>
        </view>
        <text class="price">¥{{ it.price }}</text>
      </view>
    </view>

    <view class="card">
      <view class="moneyRow">
        <text class="moneyLabel">商品金额</text>
        <text class="moneyValue">¥{{ goodsAmount }}</text>
      </view>
      <view class="moneyRow">
        <text class="moneyLabel">运费</text>
        <text class="moneyValue">¥{{ freightAmount }}</text>
      </view>
      <view class="moneyRow totalRow">
        <text class="moneyLabel totalLabel">应付</text>
        <text class="moneyValue totalValue">¥{{ payAmount }}</text>
      </view>
    </view>

    <view class="bar">
      <view class="barText">
        <text class="barLabel">合计</text>
        <text class="barValue">¥{{ payAmount }}</text>
      </view>
      <view class="barBtn" @click="submit">
        <text class="barBtnText">提交订单</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'

type CartItem = {
  skuId: string
  goodsId: string
  title: string
  cover: string
  skuText: string
  price: number
  count: number
}

type Address = {
  id: string
  name: string
  phone: string
  province: string
  city: string
  area: string
  detail: string
  isDefault: boolean
}

type OrderStatus = 'pendingPay' | 'paid' | 'cancelled' | 'completed'

type Order = {
  id: string
  orderNo: string
  status: OrderStatus
  items: CartItem[]
  address: Address
  goodsAmount: number
  freightAmount: number
  payAmount: number
  createdAt: number
}

const CART_KEY = 'cart'
const CHECKOUT_KEY = 'checkoutItems'
const ADDR_KEY = 'addresses'
const ORDER_KEY = 'orders'

const mode = ref<'cart' | 'buyNow'>('cart')
const items = ref<CartItem[]>([])
const address = ref<Address | null>(null)

const goodsAmount = computed(() => items.value.reduce((sum, it) => sum + it.price * it.count, 0))
const freightAmount = computed(() => (goodsAmount.value >= 199 ? 0 : items.value.length > 0 ? 8 : 0))
const payAmount = computed(() => goodsAmount.value + freightAmount.value)

function formatAddress(a: Address) {
  return `${a.province}${a.city}${a.area}${a.detail ? ' ' + a.detail : ''}`
}

function loadCart(): CartItem[] {
  const raw = uni.getStorageSync(CART_KEY)
  return Array.isArray(raw) ? (raw as CartItem[]) : []
}

function saveCart(next: CartItem[]) {
  uni.setStorageSync(CART_KEY, next)
}

function loadCheckoutItems(): CartItem[] {
  const raw = uni.getStorageSync(CHECKOUT_KEY)
  return Array.isArray(raw) ? (raw as CartItem[]) : []
}

function clearCheckoutItems() {
  uni.removeStorageSync(CHECKOUT_KEY)
}

function loadDefaultAddress() {
  const raw = uni.getStorageSync(ADDR_KEY)
  const list = Array.isArray(raw) ? (raw as Address[]) : []
  address.value = list.find((a) => a.isDefault) ?? list[0] ?? null
}

function loadItems() {
  if (mode.value === 'buyNow') {
    const list = loadCheckoutItems()
    items.value = list
    return
  }
  items.value = loadCart()
}

function loadOrders(): Order[] {
  const raw = uni.getStorageSync(ORDER_KEY)
  return Array.isArray(raw) ? (raw as Order[]) : []
}

function saveOrders(next: Order[]) {
  uni.setStorageSync(ORDER_KEY, next)
}

function goAddress() {
  uni.navigateTo({ url: '/pages/address/list' })
}

function submit() {
  if (!address.value) {
    uni.showToast({ title: '请先选择收货地址', icon: 'none' })
    return
  }
  if (items.value.length === 0) {
    uni.showToast({ title: '没有可结算的商品', icon: 'none' })
    return
  }

  const now = Date.now()
  const order: Order = {
    id: String(now),
    orderNo: `NO${now}`,
    status: 'pendingPay',
    items: items.value,
    address: address.value,
    goodsAmount: goodsAmount.value,
    freightAmount: freightAmount.value,
    payAmount: payAmount.value,
    createdAt: now
  }

  const orders = loadOrders()
  saveOrders([order, ...orders])

  if (mode.value === 'buyNow') clearCheckoutItems()
  else saveCart([])

  uni.showModal({
    title: '支付',
    content: `应付 ¥${order.payAmount}，是否模拟支付成功？`,
    confirmText: '支付成功',
    cancelText: '稍后支付',
    success: (res) => {
      if (res.confirm) markPaid(order.id)
      uni.redirectTo({ url: `/pages/order/detail?id=${encodeURIComponent(order.id)}` })
    }
  })
}

function markPaid(orderId: string) {
  const orders = loadOrders()
  const next = orders.map((o) => (o.id === orderId ? { ...o, status: 'paid' as OrderStatus } : o))
  saveOrders(next)
}

onLoad((query) => {
  const q = (query || {}) as Record<string, string>
  if (q.mode === 'buyNow') mode.value = 'buyNow'
  else mode.value = 'cart'
})

onMounted(() => {
  loadItems()
  loadDefaultAddress()
})

onShow(() => {
  loadDefaultAddress()
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
  padding: 18rpx;
  padding-bottom: 140rpx;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 18rpx;
  margin-bottom: 14rpx;
}

.addrWrap {
  display: flex;
  flex-direction: column;
}

.addrTop {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.addrName {
  font-size: 28rpx;
  font-weight: 800;
  color: #222222;
}

.addrPhone {
  font-size: 26rpx;
  color: #333333;
}

.addrTag {
  background: #ffe9ee;
  border-radius: 999rpx;
  padding: 6rpx 12rpx;
}

.addrTagText {
  color: #ff4d6d;
  font-size: 22rpx;
  font-weight: 700;
}

.addrText {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #666666;
  line-height: 38rpx;
}

.addrEmptyText {
  color: #999999;
  font-size: 26rpx;
}

.cardTitle {
  font-size: 28rpx;
  font-weight: 800;
  color: #222222;
  margin-bottom: 12rpx;
}

.row {
  display: flex;
  align-items: center;
  padding: 14rpx 0;
  border-top: 1rpx solid #eeeeee;
}

.row:first-of-type {
  border-top: 0;
}

.thumb {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  background: #f2f2f2;
}

.info {
  flex: 1;
  margin-left: 12rpx;
}

.title {
  display: block;
  color: #222222;
  font-size: 26rpx;
  line-height: 34rpx;
  height: 68rpx;
  overflow: hidden;
}

.sku {
  display: block;
  margin-top: 8rpx;
  color: #999999;
  font-size: 24rpx;
}

.price {
  color: #ff4d6d;
  font-size: 28rpx;
  font-weight: 800;
}

.moneyRow {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 0;
}

.moneyLabel {
  color: #666666;
  font-size: 26rpx;
}

.moneyValue {
  color: #222222;
  font-size: 26rpx;
  font-weight: 700;
}

.totalRow {
  border-top: 1rpx solid #eeeeee;
  margin-top: 8rpx;
  padding-top: 18rpx;
}

.totalLabel {
  color: #222222;
  font-weight: 800;
}

.totalValue {
  color: #ff4d6d;
  font-size: 32rpx;
  font-weight: 900;
}

.bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 120rpx;
  background: #ffffff;
  border-top: 1rpx solid #eeeeee;
  padding: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.barLabel {
  color: #666666;
  font-size: 24rpx;
}

.barValue {
  margin-left: 10rpx;
  color: #ff4d6d;
  font-size: 34rpx;
  font-weight: 900;
}

.barBtn {
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 18rpx 34rpx;
}

.barBtnText {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 900;
}
</style>
