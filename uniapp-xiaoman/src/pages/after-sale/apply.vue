<template>
  <view class="page">
    <view class="card">
      <view class="field">
        <text class="label">订单号</text>
        <text class="value">{{ orderId || '请选择订单' }}</text>
      </view>
      <view class="field">
        <text class="label">类型</text>
        <view class="seg">
          <view class="segItem" :class="{ active: type === 'refund' }" @click="type = 'refund'"><text>退款</text></view>
          <view class="segItem" :class="{ active: type === 'return' }" @click="type = 'return'"><text>退货退款</text></view>
          <view class="segItem" :class="{ active: type === 'exchange' }" @click="type = 'exchange'"><text>换货</text></view>
        </view>
      </view>
      <view class="field">
        <text class="label">原因</text>
        <input class="input" v-model="reason" placeholder="如：尺码不合适/质量问题" />
      </view>
      <view class="field">
        <text class="label">说明</text>
        <textarea class="textarea" v-model="desc" placeholder="请补充说明（选填）" />
      </view>
    </view>

    <view class="btn" @click="submit"><text class="btnText">提交申请</text></view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

type AfterSaleType = 'refund' | 'return' | 'exchange'
type AfterSaleStatus = 'submitted' | 'processing' | 'done'

type AfterSale = {
  id: string
  orderId: string
  type: AfterSaleType
  reason: string
  desc: string
  status: AfterSaleStatus
  createdAt: number
}

const KEY = 'afterSales'
const orderId = ref('')
const type = ref<AfterSaleType>('return')
const reason = ref('')
const desc = ref('')

function loadAll(): AfterSale[] {
  const raw = uni.getStorageSync(KEY)
  return Array.isArray(raw) ? (raw as AfterSale[]) : []
}

function saveAll(next: AfterSale[]) {
  uni.setStorageSync(KEY, next)
}

function submit() {
  if (!orderId.value) {
    uni.showToast({ title: '请从订单详情进入', icon: 'none' })
    return
  }
  if (!reason.value.trim()) {
    uni.showToast({ title: '请填写原因', icon: 'none' })
    return
  }

  const now = Date.now()
  const item: AfterSale = {
    id: String(now),
    orderId: orderId.value,
    type: type.value,
    reason: reason.value.trim(),
    desc: desc.value.trim(),
    status: 'submitted',
    createdAt: now
  }

  const all = loadAll()
  saveAll([item, ...all])

  uni.showToast({ title: '已提交（模拟）', icon: 'none' })
  uni.navigateBack()
}

onLoad((query) => {
  const q = (query || {}) as Record<string, string>
  orderId.value = q.orderId || ''
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
  padding: 18rpx;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 6rpx 18rpx;
}

.field {
  padding: 18rpx 0;
  border-top: 1rpx solid #eeeeee;
}

.field:first-child {
  border-top: 0;
}

.label {
  display: block;
  color: #333333;
  font-size: 26rpx;
  margin-bottom: 10rpx;
}

.value {
  color: #222222;
  font-size: 26rpx;
  font-weight: 700;
}

.seg {
  display: flex;
  gap: 10rpx;
}

.segItem {
  flex: 1;
  background: #f3f3f3;
  border-radius: 999rpx;
  padding: 12rpx 0;
  text-align: center;
  color: #333333;
  font-size: 24rpx;
}

.segItem.active {
  background: #ffe9ee;
  color: #ff4d6d;
  font-weight: 800;
}

.input {
  height: 60rpx;
  font-size: 26rpx;
}

.textarea {
  width: 100%;
  height: 180rpx;
  font-size: 26rpx;
}

.btn {
  margin-top: 18rpx;
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 18rpx 0;
  display: flex;
  justify-content: center;
}

.btnText {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 900;
}
</style>
