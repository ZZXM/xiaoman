<template>
  <scroll-view class="page" scroll-y>
    <image class="hero" :src="goods.cover" mode="aspectFill" />

    <view class="card">
      <view class="priceRow">
        <text class="price">¥{{ goods.price }}</text>
        <text class="origin">¥{{ goods.originPrice }}</text>
      </view>
      <text class="title">{{ goods.title }}</text>
      <text class="meta">销量 {{ goods.sales }}</text>
    </view>

    <view class="card">
      <view class="blockTitle"><text>颜色</text></view>
      <view class="options">
        <view
          v-for="c in colors"
          :key="c"
          class="opt"
          :class="{ active: selectedColor === c }"
          @click="selectedColor = c"
        >
          <text class="optText">{{ c }}</text>
        </view>
      </view>
      <view class="blockTitle"><text>尺码</text></view>
      <view class="options">
        <view
          v-for="s in sizes"
          :key="s"
          class="opt"
          :class="{ active: selectedSize === s }"
          @click="selectedSize = s"
        >
          <text class="optText">{{ s }}</text>
        </view>
      </view>
      <view class="sizeGuide" @click="openSizeGuide">
        <text class="sizeGuideText">查看尺码表</text>
      </view>
    </view>

    <view class="card">
      <view class="blockTitle"><text>发货与退换</text></view>
      <text class="desc">现货 48 小时内发货；支持 7 天无理由（贴身类除外）。</text>
    </view>

    <view class="card">
      <view class="blockTitle"><text>商品详情</text></view>
      <text class="desc">{{ goods.detail }}</text>
    </view>

    <view style="height: 120rpx" />
  </scroll-view>

  <view class="bar">
    <view class="barLeft" @click="goCart">
      <text class="barLeftText">购物车</text>
    </view>
    <view class="barBtn ghost" @click="addToCart">
      <text class="barBtnText ghostText">加入购物车</text>
    </view>
    <view class="barBtn" @click="buyNow">
      <text class="barBtnText">立即购买</text>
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
  detail: string
}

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
const goodsId = ref('1001')

const goods = ref<Goods>({
  id: '1001',
  title: '法式收腰碎花连衣裙',
  cover: '/static/logo.png',
  price: 169,
  originPrice: 239,
  sales: 1223,
  detail: '轻盈面料，收腰显瘦，适合通勤与约会场景。'
})

const colors = ['米白', '黑色', '粉色']
const sizes = ['S', 'M', 'L', 'XL']
const selectedColor = ref<string>('')
const selectedSize = ref<string>('')

const selectedSkuText = computed(() => {
  const parts = [selectedColor.value, selectedSize.value].filter(Boolean)
  return parts.length ? parts.join(' / ') : '请选择颜色与尺码'
})

function loadCart(): CartItem[] {
  const raw = uni.getStorageSync(STORAGE_KEY)
  return Array.isArray(raw) ? (raw as CartItem[]) : []
}

function saveCart(next: CartItem[]) {
  uni.setStorageSync(STORAGE_KEY, next)
}

function ensureSkuSelected(): boolean {
  if (!selectedColor.value || !selectedSize.value) {
    uni.showToast({ title: selectedSkuText.value, icon: 'none' })
    return false
  }
  return true
}

function addToCart() {
  if (!ensureSkuSelected()) return

  const skuId = `${goods.value.id}-${selectedColor.value}-${selectedSize.value}`
  const cart = loadCart()
  const existing = cart.find((x) => x.skuId === skuId)
  const skuText = `${selectedColor.value} / ${selectedSize.value}`

  const next = existing
    ? cart.map((x) => (x.skuId === skuId ? { ...x, count: x.count + 1 } : x))
    : [
        ...cart,
        {
          skuId,
          goodsId: goods.value.id,
          title: goods.value.title,
          cover: goods.value.cover,
          skuText,
          price: goods.value.price,
          count: 1
        }
      ]

  saveCart(next)
  uni.showToast({ title: '已加入购物车', icon: 'none' })
}

function buyNow() {
  if (!ensureSkuSelected()) return
  const skuId = `${goods.value.id}-${selectedColor.value}-${selectedSize.value}`
  const skuText = `${selectedColor.value} / ${selectedSize.value}`
  const checkoutItems: CartItem[] = [
    {
      skuId,
      goodsId: goods.value.id,
      title: goods.value.title,
      cover: goods.value.cover,
      skuText,
      price: goods.value.price,
      count: 1
    }
  ]
  uni.setStorageSync('checkoutItems', checkoutItems)
  uni.navigateTo({ url: '/pages/order/confirm?mode=buyNow' })
}

function goCart() {
  uni.switchTab({ url: '/pages/cart/index' })
}

function openSizeGuide() {
  uni.showToast({ title: 'MVP：尺码表内容待完善', icon: 'none' })
}

function loadGoodsById(id: string) {
  const map: Record<string, Goods> = {
    '1001': { id: '1001', title: '法式收腰碎花连衣裙', cover: '/static/logo.png', price: 169, originPrice: 239, sales: 1223, detail: '轻盈面料，收腰显瘦，适合通勤与约会场景。' },
    '1002': { id: '1002', title: '通勤小西装外套', cover: '/static/logo.png', price: 199, originPrice: 299, sales: 876, detail: '版型利落，通勤百搭，轻松穿出高级感。' },
    '1003': { id: '1003', title: '高腰直筒牛仔裤', cover: '/static/logo.png', price: 129, originPrice: 189, sales: 2331, detail: '高腰显腿长，直筒不挑身材，四季可穿。' },
    '1004': { id: '1004', title: '针织开衫上衣', cover: '/static/logo.png', price: 99, originPrice: 149, sales: 1542, detail: '柔软亲肤，层次搭配利器，日常百搭。' }
  }
  goods.value = map[id] ?? goods.value
}

onLoad((query) => {
  const q = (query || {}) as Record<string, string>
  const id = q.id || goodsId.value
  goodsId.value = id
  loadGoodsById(id)
})
</script>

<style>
.page {
  min-height: 100vh;
  background: #f7f7f7;
}

.hero {
  width: 100%;
  height: 750rpx;
  background: #f2f2f2;
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  margin: 18rpx;
  padding: 18rpx;
}

.priceRow {
  display: flex;
  align-items: baseline;
}

.price {
  color: #ff4d6d;
  font-size: 40rpx;
  font-weight: 900;
}

.origin {
  margin-left: 12rpx;
  color: #aaaaaa;
  font-size: 24rpx;
  text-decoration: line-through;
}

.title {
  display: block;
  margin-top: 12rpx;
  color: #222222;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 44rpx;
}

.meta {
  display: block;
  margin-top: 10rpx;
  color: #999999;
  font-size: 24rpx;
}

.blockTitle {
  color: #222222;
  font-size: 28rpx;
  font-weight: 800;
  margin-bottom: 12rpx;
}

.options {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 16rpx;
}

.opt {
  padding: 12rpx 18rpx;
  background: #f3f3f3;
  border-radius: 999rpx;
  margin-right: 12rpx;
  margin-bottom: 12rpx;
}

.opt.active {
  background: #ffe9ee;
}

.optText {
  font-size: 24rpx;
  color: #333333;
}

.sizeGuide {
  margin-top: 6rpx;
}

.sizeGuideText {
  font-size: 24rpx;
  color: #ff4d6d;
}

.desc {
  display: block;
  color: #666666;
  font-size: 26rpx;
  line-height: 40rpx;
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
  padding: 0 18rpx;
  gap: 12rpx;
}

.barLeft {
  width: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.barLeftText {
  font-size: 24rpx;
  color: #333333;
}

.barBtn {
  flex: 1;
  background: #ff4d6d;
  border-radius: 999rpx;
  padding: 18rpx 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.barBtn.ghost {
  background: #ffe9ee;
}

.barBtnText {
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 800;
}

.ghostText {
  color: #ff4d6d;
}
</style>
