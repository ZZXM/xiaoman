<template>
  <view class="page">
    <view class="left">
      <view
        v-for="c in categories"
        :key="c.id"
        class="leftItem"
        :class="{ active: c.id === activeId }"
        @click="activeId = c.id"
      >
        <text>{{ c.name }}</text>
      </view>
    </view>
    <view class="right">
      <view class="rightHeader">
        <text class="rightTitle">{{ activeCategory?.name }}</text>
        <view class="rightAction" @click="goList(activeCategory?.id, activeCategory?.name)">
          <text class="rightActionText">查看全部</text>
        </view>
      </view>

      <view class="subGrid">
        <view v-for="s in activeCategory?.subs || []" :key="s.id" class="subItem" @click="goList(activeCategory?.id, s.name)">
          <view class="subIcon"></view>
          <text class="subName">{{ s.name }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

type SubCategory = { id: string; name: string }
type Category = { id: string; name: string; subs: SubCategory[] }

const categories: Category[] = [
  { id: 'dress', name: '连衣裙', subs: [{ id: 'dress-spring', name: '春季' }, { id: 'dress-office', name: '通勤' }, { id: 'dress-date', name: '约会' }] },
  { id: 'coat', name: '外套', subs: [{ id: 'coat-blazer', name: '西装' }, { id: 'coat-knit', name: '针织' }, { id: 'coat-trench', name: '风衣' }] },
  { id: 'tops', name: '上衣', subs: [{ id: 'tops-shirt', name: '衬衫' }, { id: 'tops-tee', name: 'T 恤' }, { id: 'tops-knit', name: '针织' }] },
  { id: 'pants', name: '裤装', subs: [{ id: 'pants-jeans', name: '牛仔' }, { id: 'pants-suit', name: '西裤' }, { id: 'pants-wide', name: '阔腿' }] },
  { id: 'skirt', name: '半身裙', subs: [{ id: 'skirt-a', name: 'A 字' }, { id: 'skirt-pleated', name: '百褶' }, { id: 'skirt-denim', name: '牛仔' }] },
  { id: 'accessory', name: '配饰', subs: [{ id: 'acc-bag', name: '包包' }, { id: 'acc-hat', name: '帽子' }, { id: 'acc-belt', name: '腰带' }] }
]

const activeId = ref(categories[0]?.id ?? '')
const activeCategory = computed(() => categories.find((c) => c.id === activeId.value))

function goList(categoryId?: string, categoryName?: string) {
  if (!categoryId || !categoryName) return
  uni.navigateTo({
    url: `/pages/goods/list?categoryId=${encodeURIComponent(categoryId)}&categoryName=${encodeURIComponent(categoryName)}`
  })
}
</script>

<style>
.page {
  display: flex;
  height: 100vh;
  background: #ffffff;
}

.left {
  width: 200rpx;
  background: #f7f7f7;
  padding: 12rpx 0;
}

.leftItem {
  padding: 22rpx 16rpx;
  color: #333333;
  font-size: 26rpx;
}

.leftItem.active {
  background: #ffffff;
  color: #ff4d6d;
  font-weight: 600;
}

.right {
  flex: 1;
  padding: 18rpx 18rpx 0;
}

.rightHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 6rpx 14rpx;
}

.rightTitle {
  font-size: 30rpx;
  font-weight: 700;
  color: #222222;
}

.rightActionText {
  font-size: 24rpx;
  color: #999999;
}

.subGrid {
  display: flex;
  flex-wrap: wrap;
  background: #ffffff;
}

.subItem {
  width: 33.33%;
  padding: 16rpx 0 18rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.subIcon {
  width: 92rpx;
  height: 92rpx;
  border-radius: 20rpx;
  background: #ffe9ee;
}

.subName {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #333333;
}
</style>
