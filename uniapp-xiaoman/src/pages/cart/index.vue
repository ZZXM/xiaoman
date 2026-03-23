<template>
  <view class="page">
    <view v-if="items.length === 0" class="empty">
      <text class="emptyTitle">购物车空空的</text>
      <view class="emptyBtn" @click="goHome">
        <text class="emptyBtnText">去逛逛</text>
      </view>
    </view>

    <view v-else class="list">
      <view v-for="it in items" :key="it.skuId" class="item">
        <image class="thumb" :src="it.cover" mode="aspectFill" />
        <view class="info">
          <text class="title">{{ it.title }}</text>
          <text class="sku">{{ it.skuText }}</text>
          <view class="row">
            <text class="price">¥{{ it.price }}</text>
            <view class="counter">
              <view class="cbtn" @click="dec(it.skuId)"><text class="cbtnText">-</text></view>
              <text class="count">{{ it.count }}</text>
              <view class="cbtn" @click="inc(it.skuId)"><text class="cbtnText">+</text></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="items.length > 0" class="bar">
      <view class="total">
        <text class="totalLabel">合计</text>
        <text class="totalValue">¥{{ total }}</text>
      </view>
      <view class="payBtn" @click="checkout">
        <text class="payBtnText">去结算</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

type CartItem = {
  skuId: string
  goodsId: string
  title: string
  cover: string
  skuText: string
  price: number
  count: number
}

const STORAGE_KEY = 'cart'
const items = ref<CartItem[]>([])

const total = computed(() => items.value.reduce((sum, it) => sum + it.price * it.count, 0))

function load() {
  const raw = uni.getStorageSync(STORAGE_KEY)
  if (Array.isArray(raw)) items.value = raw as CartItem[]
  else items.value = []
}

function save(next: CartItem[]) {
  items.value = next
  uni.setStorageSync(STORAGE_KEY, next)
}

function inc(skuId: string) {
  const next = items.value.map((it) => (it.skuId === skuId ? { ...it, count: it.count + 1 } : it))
  save(next)
}

function dec(skuId: string) {
  const current = items.value.find((it) => it.skuId === skuId)
  if (!current) return
  if (current.count <= 1) {
    const next = items.value.filter((it) => it.skuId !== skuId)
    save(next)
    return
  }
  const next = items.value.map((it) => (it.skuId === skuId ? { ...it, count: it.count - 1 } : it))
  save(next)
}

function checkout() {
  uni.navigateTo({ url: '/pages/order/confirm' })
}

function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}

onMounted(() => {
  load()
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
  padding-bottom: 120rpx;
}

.empty {
  padding-top: 220rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.emptyTitle {
  color: #666666;
  font-size: 28rpx;
}

.emptyBtn {
  margin-top: 22rpx;
  background: #ff4d6d;
  padding: 16rpx 30rpx;
  border-radius: 999rpx;
}

.emptyBtnText {
  color: #ffffff;
  font-size: 26rpx;
}

.list {
  padding: 18rpx 18rpx 0;
}

.item {
  display: flex;
  background: #ffffff;
  border-radius: 18rpx;
  padding: 16rpx;
  margin-bottom: 14rpx;
}

.thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 14rpx;
  background: #f2f2f2;
}

.info {
  flex: 1;
  margin-left: 14rpx;
}

.title {
  display: block;
  color: #222222;
  font-size: 28rpx;
  line-height: 36rpx;
  height: 72rpx;
  overflow: hidden;
}

.sku {
  display: block;
  margin-top: 8rpx;
  color: #999999;
  font-size: 24rpx;
}

.row {
  margin-top: 12rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  color: #ff4d6d;
  font-weight: 700;
  font-size: 30rpx;
}

.counter {
  display: flex;
  align-items: center;
}

.cbtn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 12rpx;
  background: #f3f3f3;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cbtnText {
  font-size: 34rpx;
  color: #333333;
}

.count {
  width: 60rpx;
  text-align: center;
  font-size: 28rpx;
  color: #222222;
}

.bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 110rpx;
  background: #ffffff;
  border-top: 1rpx solid #eeeeee;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18rpx;
}

.totalLabel {
  color: #666666;
  font-size: 26rpx;
}

.totalValue {
  margin-left: 10rpx;
  color: #ff4d6d;
  font-size: 34rpx;
  font-weight: 800;
}

.payBtn {
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 18rpx 34rpx;
}

.payBtnText {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 700;
}
</style>
