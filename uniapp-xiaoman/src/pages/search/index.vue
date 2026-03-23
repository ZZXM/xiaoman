<template>
  <view class="page">
    <view class="bar">
      <input class="input" v-model="keyword" placeholder="搜索商品，如：连衣裙" confirm-type="search" @confirm="submit" />
      <view class="btn" @click="submit"><text class="btnText">搜索</text></view>
    </view>

    <view class="block">
      <view class="blockTitle">
        <text>热门搜索</text>
      </view>
      <view class="tags">
        <view v-for="t in hot" :key="t" class="tag" @click="tapTag(t)"><text class="tagText">{{ t }}</text></view>
      </view>
    </view>

    <view v-if="history.length > 0" class="block">
      <view class="blockTitle rowBetween">
        <text>历史记录</text>
        <view class="clear" @click="clearHistory"><text class="clearText">清空</text></view>
      </view>
      <view class="tags">
        <view v-for="t in history" :key="t" class="tag" @click="tapTag(t)"><text class="tagText">{{ t }}</text></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

const STORAGE_KEY = 'searchHistory'
const keyword = ref('')
const hot = ['连衣裙', '小西装', '针织开衫', '牛仔裤', '通勤', '法式']
const history = ref<string[]>([])

function loadHistory() {
  const raw = uni.getStorageSync(STORAGE_KEY)
  history.value = Array.isArray(raw) ? (raw as string[]) : []
}

function saveHistory(next: string[]) {
  history.value = next
  uni.setStorageSync(STORAGE_KEY, next)
}

function pushHistory(value: string) {
  const v = value.trim()
  if (!v) return
  const next = [v, ...history.value.filter((x) => x !== v)].slice(0, 10)
  saveHistory(next)
}

function submit() {
  const v = keyword.value.trim()
  if (!v) {
    uni.showToast({ title: '请输入关键词', icon: 'none' })
    return
  }
  pushHistory(v)
  uni.navigateTo({ url: `/pages/goods/list?keyword=${encodeURIComponent(v)}` })
}

function tapTag(t: string) {
  keyword.value = t
  submit()
}

function clearHistory() {
  saveHistory([])
}

onMounted(() => {
  loadHistory()
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
  padding: 18rpx;
}

.bar {
  display: flex;
  background: #ffffff;
  border-radius: 18rpx;
  padding: 12rpx;
  align-items: center;
}

.input {
  flex: 1;
  height: 64rpx;
  padding: 0 14rpx;
  font-size: 26rpx;
}

.btn {
  background: #ff4d6d;
  border-radius: 14rpx;
  padding: 14rpx 20rpx;
}

.btnText {
  color: #ffffff;
  font-weight: 700;
  font-size: 26rpx;
}

.block {
  margin-top: 18rpx;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 18rpx;
}

.blockTitle {
  color: #222222;
  font-size: 28rpx;
  font-weight: 700;
}

.rowBetween {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.clearText {
  color: #999999;
  font-size: 24rpx;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 14rpx;
}

.tag {
  margin-right: 12rpx;
  margin-bottom: 12rpx;
  padding: 12rpx 18rpx;
  background: #f3f3f3;
  border-radius: 999rpx;
}

.tagText {
  color: #333333;
  font-size: 24rpx;
}
</style>
