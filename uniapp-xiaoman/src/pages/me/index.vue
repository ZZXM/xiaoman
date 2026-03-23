<template>
  <view class="page">
    <view class="card">
      <view class="user">
        <view class="avatar"></view>
        <view class="meta">
          <text class="name">{{ isLoggedIn ? '已登录用户' : '未登录' }}</text>
          <text class="sub">{{ isLoggedIn ? '欢迎回来' : '登录后可查看订单与地址' }}</text>
        </view>
        <view class="loginBtn" @click="login">
          <text class="loginBtnText">{{ isLoggedIn ? '切换' : '登录' }}</text>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="sectionTitle"><text>订单</text></view>
      <view class="grid">
        <view class="gridItem" @click="openOrders('pendingPay')"><text class="gridText">待支付</text></view>
        <view class="gridItem" @click="openOrders('pendingShip')"><text class="gridText">待发货</text></view>
        <view class="gridItem" @click="openOrders('pendingReceive')"><text class="gridText">待收货</text></view>
        <view class="gridItem" @click="openOrders('all')"><text class="gridText">全部订单</text></view>
      </view>
    </view>

    <view class="section">
      <view class="sectionTitle"><text>服务</text></view>
      <view class="list">
        <view class="listItem" @click="openAddress">
          <text class="listText">地址管理</text>
        </view>
        <view class="listItem" @click="openAfterSale">
          <text class="listText">售后/退换</text>
        </view>
        <view class="listItem" @click="openCustomerService">
          <text class="listText">联系客服</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const STORAGE_KEY = 'isLoggedIn'
const loggedIn = ref<boolean>(Boolean(uni.getStorageSync(STORAGE_KEY)))
const isLoggedIn = computed(() => loggedIn.value)

function login() {
  const next = !loggedIn.value
  loggedIn.value = next
  uni.setStorageSync(STORAGE_KEY, next)
  uni.showToast({ title: next ? '已登录（模拟）' : '已退出', icon: 'none' })
}

function openOrders(_status: string) {
  uni.navigateTo({ url: '/pages/order/list' })
}

function openAddress() {
  uni.navigateTo({ url: '/pages/address/list' })
}

function openAfterSale() {
  uni.navigateTo({ url: '/pages/after-sale/apply' })
}

function openCustomerService() {
  uni.showToast({ title: 'MVP：客服待接入', icon: 'none' })
}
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
  padding: 22rpx 18rpx;
}

.user {
  display: flex;
  align-items: center;
}

.avatar {
  width: 92rpx;
  height: 92rpx;
  border-radius: 46rpx;
  background: #ffe9ee;
}

.meta {
  flex: 1;
  margin-left: 16rpx;
}

.name {
  display: block;
  color: #222222;
  font-size: 30rpx;
  font-weight: 700;
}

.sub {
  display: block;
  margin-top: 6rpx;
  color: #999999;
  font-size: 24rpx;
}

.loginBtn {
  background: #ff4d6d;
  padding: 14rpx 22rpx;
  border-radius: 999rpx;
}

.loginBtnText {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 700;
}

.section {
  margin-top: 18rpx;
}

.sectionTitle {
  padding: 12rpx 6rpx;
  color: #222222;
  font-size: 28rpx;
  font-weight: 700;
}

.grid {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 12rpx 0;
  display: flex;
}

.gridItem {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18rpx 0;
}

.gridText {
  color: #333333;
  font-size: 24rpx;
}

.list {
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
}

.listItem {
  padding: 24rpx 18rpx;
  border-top: 1rpx solid #eeeeee;
}

.listItem:first-child {
  border-top: 0;
}

.listText {
  color: #333333;
  font-size: 26rpx;
}
</style>
