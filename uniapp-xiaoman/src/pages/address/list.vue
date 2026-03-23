<template>
  <view class="page">
    <view v-if="addresses.length === 0" class="empty">
      <text class="emptyTitle">还没有收货地址</text>
      <view class="addBtn" @click="add"><text class="addBtnText">新增地址</text></view>
    </view>

    <view v-else class="list">
      <view v-for="a in addresses" :key="a.id" class="card" @click="setDefault(a.id)">
        <view class="top">
          <text class="name">{{ a.name }}</text>
          <text class="phone">{{ a.phone }}</text>
          <view v-if="a.isDefault" class="tag"><text class="tagText">默认</text></view>
        </view>
        <text class="addr">{{ formatAddress(a) }}</text>
        <view class="actions">
          <view class="btn" @click.stop="edit(a.id)"><text class="btnText">编辑</text></view>
          <view class="btn danger" @click.stop="remove(a.id)"><text class="btnText dangerText">删除</text></view>
        </view>
      </view>
    </view>

    <view v-if="addresses.length > 0" class="fixedBar">
      <view class="addBtnFull" @click="add"><text class="addBtnText">新增地址</text></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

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

const STORAGE_KEY = 'addresses'
const addresses = ref<Address[]>([])

function load() {
  const raw = uni.getStorageSync(STORAGE_KEY)
  addresses.value = Array.isArray(raw) ? (raw as Address[]) : []
}

function save(next: Address[]) {
  addresses.value = next
  uni.setStorageSync(STORAGE_KEY, next)
}

function formatAddress(a: Address) {
  return `${a.province}${a.city}${a.area}${a.detail ? ' ' + a.detail : ''}`
}

function add() {
  uni.navigateTo({ url: '/pages/address/edit' })
}

function edit(id: string) {
  uni.navigateTo({ url: `/pages/address/edit?id=${encodeURIComponent(id)}` })
}

function setDefault(id: string) {
  const next = addresses.value.map((a) => ({ ...a, isDefault: a.id === id }))
  save(next)
  uni.showToast({ title: '已设为默认地址', icon: 'none' })
}

function remove(id: string) {
  uni.showModal({
    title: '删除地址',
    content: '确定删除该地址吗？',
    success: (res) => {
      if (!res.confirm) return
      const next = addresses.value.filter((a) => a.id !== id)
      if (next.length > 0 && !next.some((a) => a.isDefault)) next[0] = { ...next[0], isDefault: true }
      save(next)
    }
  })
}

onShow(() => {
  load()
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
  flex-direction: column;
  align-items: center;
}

.emptyTitle {
  color: #666666;
  font-size: 28rpx;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 18rpx;
}

.top {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.name {
  font-size: 28rpx;
  font-weight: 800;
  color: #222222;
}

.phone {
  font-size: 26rpx;
  color: #333333;
}

.tag {
  background: #ffe9ee;
  border-radius: 999rpx;
  padding: 6rpx 12rpx;
}

.tagText {
  color: #ff4d6d;
  font-size: 22rpx;
  font-weight: 700;
}

.addr {
  display: block;
  margin-top: 10rpx;
  color: #666666;
  font-size: 26rpx;
  line-height: 38rpx;
}

.actions {
  margin-top: 12rpx;
  display: flex;
  gap: 12rpx;
}

.btn {
  background: #f3f3f3;
  border-radius: 999rpx;
  padding: 12rpx 18rpx;
}

.btnText {
  color: #333333;
  font-size: 24rpx;
}

.dangerText {
  color: #ff4d6d;
}

.fixedBar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 120rpx;
  background: #ffffff;
  border-top: 1rpx solid #eeeeee;
  padding: 18rpx;
}

.addBtnFull,
.addBtn {
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 18rpx 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.addBtn {
  margin-top: 22rpx;
  padding: 16rpx 30rpx;
  width: auto;
}

.addBtnText {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 800;
}
</style>
