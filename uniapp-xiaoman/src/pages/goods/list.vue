<template>
  <view class="page">
    <view class="top">
      <view class="title">
        <text>{{ pageTitle }}</text>
      </view>
      <view class="sortRow">
        <view class="sortItem" :class="{ active: sortKey === 'default' }" @click="sortKey = 'default'"><text>综合</text></view>
        <view class="sortItem" :class="{ active: sortKey === 'sales' }" @click="sortKey = 'sales'"><text>销量</text></view>
        <view class="sortItem" :class="{ active: sortKey === 'new' }" @click="sortKey = 'new'"><text>上新</text></view>
        <view class="sortItem" :class="{ active: sortKey === 'price' }" @click="sortKey = 'price'"><text>价格</text></view>
      </view>
    </view>

    <view class="grid">
      <view v-for="g in sortedGoods" :key="g.id" class="card" @click="goDetail(g.id)">
        <image class="img" :src="g.cover" mode="aspectFill" />
        <view class="info">
          <text class="name">{{ g.title }}</text>
          <view class="priceRow">
            <text class="price">¥{{ g.price }}</text>
            <text class="origin">¥{{ g.originPrice }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

type Goods = {
  id: string
  title: string
  cover: string
  price: number
  originPrice: number
  sales: number
  isNew: boolean
}

const pageTitle = ref('商品列表')
const sortKey = ref<'default' | 'sales' | 'new' | 'price'>('default')
const categoryId = ref<string>('')
const categoryName = ref<string>('')
const keyword = ref<string>('')

const goods = ref<Goods[]>([
  { id: '1001', title: '法式收腰碎花连衣裙', cover: '/static/logo.png', price: 169, originPrice: 239, sales: 1223, isNew: true },
  { id: '1002', title: '通勤小西装外套', cover: '/static/logo.png', price: 199, originPrice: 299, sales: 876, isNew: true },
  { id: '1003', title: '高腰直筒牛仔裤', cover: '/static/logo.png', price: 129, originPrice: 189, sales: 2331, isNew: false },
  { id: '1004', title: '针织开衫上衣', cover: '/static/logo.png', price: 99, originPrice: 149, sales: 1542, isNew: false }
])

const filteredGoods = computed(() => {
  const kw = keyword.value.trim()
  if (!kw) return goods.value
  return goods.value.filter((g) => g.title.includes(kw))
})

const sortedGoods = computed(() => {
  const list = [...filteredGoods.value]
  if (sortKey.value === 'sales') return list.sort((a, b) => b.sales - a.sales)
  if (sortKey.value === 'new') return list.sort((a, b) => Number(b.isNew) - Number(a.isNew))
  if (sortKey.value === 'price') return list.sort((a, b) => a.price - b.price)
  return list
})

function goDetail(id: string) {
  uni.navigateTo({ url: `/pages/goods/detail?id=${encodeURIComponent(id)}` })
}

onLoad((query) => {
  const q = (query || {}) as Record<string, string>
  if (q.categoryId) categoryId.value = q.categoryId
  if (q.categoryName) categoryName.value = q.categoryName
  if (q.keyword) keyword.value = q.keyword

  if (keyword.value) pageTitle.value = `搜索：${keyword.value}`
  else if (categoryName.value) pageTitle.value = categoryName.value
  else pageTitle.value = '商品列表'
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
}

.top {
  background: #ffffff;
  padding: 18rpx 18rpx 0;
}

.title {
  color: #222222;
  font-size: 30rpx;
  font-weight: 800;
  padding-bottom: 12rpx;
}

.sortRow {
  display: flex;
  border-top: 1rpx solid #eeeeee;
}

.sortItem {
  flex: 1;
  padding: 18rpx 0;
  text-align: center;
  color: #666666;
  font-size: 26rpx;
}

.sortItem.active {
  color: #ff4d6d;
  font-weight: 700;
}

.grid {
  padding: 18rpx;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.card {
  width: 48%;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 18rpx;
}

.img {
  width: 100%;
  height: 300rpx;
  background: #f2f2f2;
}

.info {
  padding: 16rpx;
}

.name {
  display: block;
  color: #222222;
  font-size: 26rpx;
  line-height: 34rpx;
  height: 68rpx;
  overflow: hidden;
}

.priceRow {
  margin-top: 10rpx;
  display: flex;
  align-items: baseline;
}

.price {
  color: #ff4d6d;
  font-size: 30rpx;
  font-weight: 800;
}

.origin {
  margin-left: 10rpx;
  color: #aaaaaa;
  font-size: 22rpx;
  text-decoration: line-through;
}
</style>
