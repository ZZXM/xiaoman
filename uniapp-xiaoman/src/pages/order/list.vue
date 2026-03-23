<template>
  <view class="page">
    <view class="tabs">
      <view class="tab" :class="{ active: status === 'all' }" @click="status = 'all'"><text>全部</text></view>
      <view class="tab" :class="{ active: status === 'pendingPay' }" @click="status = 'pendingPay'"><text>待支付</text></view>
      <view class="tab" :class="{ active: status === 'paid' }" @click="status = 'paid'"><text>待发货</text></view>
      <view class="tab" :class="{ active: status === 'completed' }" @click="status = 'completed'"><text>已完成</text></view>
    </view>

    <view v-if="filtered.length === 0" class="empty">
      <text class="emptyTitle">暂无订单</text>
    </view>

    <view v-else class="list">
      <view v-for="o in filtered" :key="o.id" class="card" @click="openDetail(o.id)">
        <view class="head">
          <text class="no">{{ o.orderNo }}</text>
          <text class="st">{{ statusText(o.status) }}</text>
        </view>
        <view v-for="it in o.items" :key="it.skuId" class="item">
          <image class="thumb" :src="it.cover" mode="aspectFill" />
          <view class="info">
            <text class="title">{{ it.title }}</text>
            <text class="sku">{{ it.skuText }} × {{ it.count }}</text>
          </view>
          <text class="price">¥{{ it.price }}</text>
        </view>
        <view class="foot">
          <text class="sum">合计 ¥{{ o.payAmount }}</text>
          <view class="btn" v-if="o.status === 'pendingPay'" @click.stop="pay(o.id)">
            <text class="btnText">去支付</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'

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
const status = ref<'all' | OrderStatus>('all')
const orders = ref<Order[]>([])

function loadOrders(): Order[] {
  const raw = uni.getStorageSync(ORDER_KEY)
  return Array.isArray(raw) ? (raw as Order[]) : []
}

function saveOrders(next: Order[]) {
  uni.setStorageSync(ORDER_KEY, next)
}

function reload() {
  orders.value = loadOrders()
}

const filtered = computed(() => {
  if (status.value === 'all') return orders.value.filter((o) => o.status !== 'cancelled')
  return orders.value.filter((o) => o.status === status.value)
})

function statusText(s: OrderStatus) {
  if (s === 'pendingPay') return '待支付'
  if (s === 'paid') return '待发货'
  if (s === 'completed') return '已完成'
  return '已取消'
}

function openDetail(id: string) {
  uni.navigateTo({ url: `/pages/order/detail?id=${encodeURIComponent(id)}` })
}

function pay(id: string) {
  uni.showModal({
    title: '支付',
    content: '是否模拟支付成功？',
    confirmText: '支付成功',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      const next = loadOrders().map((o) => (o.id === id ? { ...o, status: 'paid' as OrderStatus } : o))
      saveOrders(next)
      reload()
      uni.showToast({ title: '支付成功（模拟）', icon: 'none' })
    }
  })
}

onMounted(() => {
  reload()
})

onShow(() => {
  reload()
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
}

.tabs {
  background: #ffffff;
  display: flex;
  border-bottom: 1rpx solid #eeeeee;
}

.tab {
  flex: 1;
  padding: 22rpx 0;
  text-align: center;
  color: #666666;
  font-size: 26rpx;
}

.tab.active {
  color: #ff4d6d;
  font-weight: 800;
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

.list {
  padding: 18rpx;
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 18rpx;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12rpx;
  border-bottom: 1rpx solid #eeeeee;
}

.no {
  color: #222222;
  font-size: 24rpx;
  font-weight: 700;
}

.st {
  color: #ff4d6d;
  font-size: 24rpx;
  font-weight: 800;
}

.item {
  display: flex;
  align-items: center;
  padding: 14rpx 0;
  border-bottom: 1rpx solid #f3f3f3;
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

.foot {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12rpx;
  padding-top: 14rpx;
}

.sum {
  color: #222222;
  font-size: 26rpx;
  font-weight: 800;
}

.btn {
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 12rpx 18rpx;
}

.btnText {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 800;
}
</style>
