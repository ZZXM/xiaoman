<template>
  <view class="page">
    <view v-if="!order" class="empty">
      <text class="emptyTitle">订单不存在</text>
    </view>

    <view v-else>
      <view class="card">
        <view class="head">
          <text class="st">{{ statusText(order.status) }}</text>
          <text class="no">{{ order.orderNo }}</text>
        </view>
        <text class="time">下单时间：{{ formatTime(order.createdAt) }}</text>
      </view>

      <view class="card">
        <view class="cardTitle"><text>收货信息</text></view>
        <view class="addrTop">
          <text class="addrName">{{ order.address.name }}</text>
          <text class="addrPhone">{{ order.address.phone }}</text>
        </view>
        <text class="addrText">{{ formatAddress(order.address) }}</text>
      </view>

      <view class="card">
        <view class="cardTitle"><text>商品</text></view>
        <view v-for="it in order.items" :key="it.skuId" class="item">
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
          <text class="moneyValue">¥{{ order.goodsAmount }}</text>
        </view>
        <view class="moneyRow">
          <text class="moneyLabel">运费</text>
          <text class="moneyValue">¥{{ order.freightAmount }}</text>
        </view>
        <view class="moneyRow totalRow">
          <text class="moneyLabel totalLabel">实付</text>
          <text class="moneyValue totalValue">¥{{ order.payAmount }}</text>
        </view>
      </view>

      <view class="bar">
        <view class="left" @click="afterSale"><text class="leftText">申请售后</text></view>
        <view v-if="order.status === 'pendingPay'" class="btn ghost" @click="cancel"><text class="btnText ghostText">取消订单</text></view>
        <view v-if="order.status === 'pendingPay'" class="btn" @click="pay"><text class="btnText">去支付</text></view>
        <view v-if="order.status === 'paid'" class="btn" @click="confirm"><text class="btnText">确认收货</text></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'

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

const ORDER_KEY = 'orders'
const orderId = ref('')
const order = ref<Order | null>(null)

function loadOrders(): Order[] {
  const raw = uni.getStorageSync(ORDER_KEY)
  return Array.isArray(raw) ? (raw as Order[]) : []
}

function saveOrders(next: Order[]) {
  uni.setStorageSync(ORDER_KEY, next)
}

function reload() {
  const found = loadOrders().find((o) => o.id === orderId.value)
  order.value = found ?? null
}

function statusText(s: OrderStatus) {
  if (s === 'pendingPay') return '待支付'
  if (s === 'paid') return '待发货'
  if (s === 'completed') return '已完成'
  return '已取消'
}

function formatAddress(a: Address) {
  return `${a.province}${a.city}${a.area}${a.detail ? ' ' + a.detail : ''}`
}

function formatTime(ts: number) {
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function pay() {
  if (!order.value) return
  uni.showModal({
    title: '支付',
    content: '是否模拟支付成功？',
    confirmText: '支付成功',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      const next = loadOrders().map((o) => (o.id === orderId.value ? { ...o, status: 'paid' as OrderStatus } : o))
      saveOrders(next)
      reload()
    }
  })
}

function cancel() {
  if (!order.value) return
  uni.showModal({
    title: '取消订单',
    content: '确定取消该订单吗？',
    success: (res) => {
      if (!res.confirm) return
      const next = loadOrders().map((o) => (o.id === orderId.value ? { ...o, status: 'cancelled' as OrderStatus } : o))
      saveOrders(next)
      reload()
    }
  })
}

function confirm() {
  if (!order.value) return
  uni.showModal({
    title: '确认收货',
    content: '确认收到货物后，订单将完成',
    confirmText: '确认',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      const next = loadOrders().map((o) => (o.id === orderId.value ? { ...o, status: 'completed' as OrderStatus } : o))
      saveOrders(next)
      reload()
    }
  })
}

function afterSale() {
  if (!order.value) return
  uni.navigateTo({ url: `/pages/after-sale/apply?orderId=${encodeURIComponent(order.value.id)}` })
}

onLoad((query) => {
  const q = (query || {}) as Record<string, string>
  orderId.value = q.id || ''
  reload()
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
  padding: 18rpx;
  padding-bottom: 140rpx;
}

.empty {
  padding-top: 220rpx;
  display: flex;
  justify-content: center;
}

.emptyTitle {
  color: #666666;
  font-size: 28rpx;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 18rpx;
  margin-bottom: 14rpx;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.st {
  color: #ff4d6d;
  font-size: 28rpx;
  font-weight: 900;
}

.no {
  color: #222222;
  font-size: 24rpx;
  font-weight: 700;
}

.time {
  display: block;
  margin-top: 10rpx;
  color: #999999;
  font-size: 24rpx;
}

.cardTitle {
  color: #222222;
  font-size: 28rpx;
  font-weight: 900;
  margin-bottom: 12rpx;
}

.addrTop {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.addrName {
  color: #222222;
  font-size: 28rpx;
  font-weight: 800;
}

.addrPhone {
  color: #333333;
  font-size: 26rpx;
}

.addrText {
  display: block;
  margin-top: 10rpx;
  color: #666666;
  font-size: 26rpx;
  line-height: 38rpx;
}

.item {
  display: flex;
  align-items: center;
  padding: 14rpx 0;
  border-top: 1rpx solid #eeeeee;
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
  color: #222222;
  font-size: 26rpx;
  font-weight: 700;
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
  font-weight: 900;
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
  gap: 12rpx;
}

.left {
  width: 160rpx;
  display: flex;
  justify-content: center;
}

.leftText {
  color: #333333;
  font-size: 24rpx;
}

.btn {
  flex: 1;
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 18rpx 0;
  display: flex;
  justify-content: center;
}

.btn.ghost {
  background: #ffe9ee;
}

.btnText {
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 900;
}

.ghostText {
  color: #ff4d6d;
}
</style>
