<template>
  <scroll-view class="page" scroll-y>
    <view class="header">
      <view class="search" @click="goSearch">
        <text class="searchText">搜索：连衣裙 / 外套 / 裤装</text>
      </view>
    </view>

    <view class="banner">
      <image class="bannerImg" src="/static/logo.png" mode="aspectFill" />
      <view class="bannerMask">
        <text class="bannerTitle">春季上新</text>
        <text class="bannerSub">精选女装 · 立即逛逛</text>
      </view>
    </view>

    <view class="section">
      <view class="sectionTitle">
        <text>分类</text>
      </view>
      <view class="categoryGrid">
        <view v-for="c in categories" :key="c.id" class="categoryItem" @click="goGoodsList(c.id, c.name)">
          <view class="categoryIcon"></view>
          <text class="categoryName">{{ c.name }}</text>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="sectionTitle">
        <text>本周推荐</text>
      </view>
      <view class="goodsGrid">
        <view v-for="g in featuredGoods" :key="g.id" class="goodsCard" @click="goGoodsDetail(g.id)">
          <image class="goodsImg" :src="g.cover" mode="aspectFill" />
          <view class="goodsInfo">
            <text class="goodsTitle">{{ g.title }}</text>
            <view class="goodsPriceRow">
              <text class="goodsPrice">¥{{ g.price }}</text>
              <text class="goodsOriginPrice">¥{{ g.originPrice }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
type Category = {
  id: string
  name: string
}

type Goods = {
  id: string
  title: string
  cover: string
  price: number
  originPrice: number
}

const categories: Category[] = [
  { id: 'dress', name: '连衣裙' },
  { id: 'coat', name: '外套' },
  { id: 'tops', name: '上衣' },
  { id: 'pants', name: '裤装' },
  { id: 'skirt', name: '半身裙' },
  { id: 'accessory', name: '配饰' }
]

const featuredGoods: Goods[] = [
  {
    id: '1001',
    title: '法式收腰碎花连衣裙',
    cover: '/static/logo.png',
    price: 169,
    originPrice: 239
  },
  {
    id: '1002',
    title: '通勤小西装外套',
    cover: '/static/logo.png',
    price: 199,
    originPrice: 299
  },
  {
    id: '1003',
    title: '高腰直筒牛仔裤',
    cover: '/static/logo.png',
    price: 129,
    originPrice: 189
  },
  {
    id: '1004',
    title: '针织开衫上衣',
    cover: '/static/logo.png',
    price: 99,
    originPrice: 149
  }
]

function goSearch() {
  uni.navigateTo({ url: '/pages/search/index' })
}

function goGoodsList(categoryId: string, categoryName: string) {
  uni.navigateTo({
    url: `/pages/goods/list?categoryId=${encodeURIComponent(categoryId)}&categoryName=${encodeURIComponent(categoryName)}`
  })
}

function goGoodsDetail(goodsId: string) {
  uni.navigateTo({ url: `/pages/goods/detail?id=${encodeURIComponent(goodsId)}` })
}
</script>

<style>
.page {
  background: #f7f7f7;
  min-height: 100vh;
}

.header {
  padding: 20rpx 24rpx 12rpx;
}

.search {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 18rpx 20rpx;
}

.searchText {
  color: #999999;
  font-size: 26rpx;
}

.banner {
  position: relative;
  margin: 0 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
  height: 320rpx;
}

.bannerImg {
  width: 100%;
  height: 100%;
}

.bannerMask {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 24rpx;
  background: rgba(0, 0, 0, 0.35);
}

.bannerTitle {
  color: #ffffff;
  font-size: 34rpx;
  font-weight: 600;
}

.bannerSub {
  display: block;
  margin-top: 8rpx;
  color: rgba(255, 255, 255, 0.9);
  font-size: 24rpx;
}

.section {
  margin-top: 20rpx;
  padding: 0 24rpx;
}

.sectionTitle {
  padding: 18rpx 0;
  color: #222222;
  font-size: 30rpx;
  font-weight: 600;
}

.categoryGrid {
  display: flex;
  flex-wrap: wrap;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 10rpx 0;
}

.categoryItem {
  width: 25%;
  padding: 18rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.categoryIcon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: #ffe9ee;
}

.categoryName {
  margin-top: 10rpx;
  color: #333333;
  font-size: 24rpx;
}

.goodsGrid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.goodsCard {
  width: 48%;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 18rpx;
}

.goodsImg {
  width: 100%;
  height: 300rpx;
  background: #f2f2f2;
}

.goodsInfo {
  padding: 16rpx 16rpx 18rpx;
}

.goodsTitle {
  display: block;
  color: #222222;
  font-size: 26rpx;
  line-height: 34rpx;
  height: 68rpx;
  overflow: hidden;
}

.goodsPriceRow {
  display: flex;
  align-items: baseline;
  margin-top: 10rpx;
}

.goodsPrice {
  color: #ff4d6d;
  font-size: 30rpx;
  font-weight: 700;
}

.goodsOriginPrice {
  margin-left: 10rpx;
  color: #aaaaaa;
  font-size: 22rpx;
  text-decoration: line-through;
}
</style>
