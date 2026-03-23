<template>
  <view class="page">
    <view class="card">
      <view class="field">
        <text class="label">收货人</text>
        <input class="input" v-model="form.name" placeholder="请输入姓名" />
      </view>
      <view class="field">
        <text class="label">手机号</text>
        <input class="input" v-model="form.phone" placeholder="请输入手机号" type="number" />
      </view>
      <view class="field">
        <text class="label">省市区</text>
        <input class="input" v-model="regionText" placeholder="如：广东省 深圳市 南山区" @focus="showRegionHelp" />
      </view>
      <view class="field">
        <text class="label">详细地址</text>
        <input class="input" v-model="form.detail" placeholder="街道、门牌号等" />
      </view>
      <view class="field row">
        <text class="label">设为默认</text>
        <switch :checked="form.isDefault" @change="toggleDefault" color="#ff4d6d" />
      </view>
    </view>

    <view class="btn" @click="save"><text class="btnText">保存</text></view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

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
const id = ref<string>('')

const form = reactive<Address>({
  id: '',
  name: '',
  phone: '',
  province: '',
  city: '',
  area: '',
  detail: '',
  isDefault: false
})

const regionText = computed({
  get() {
    const parts = [form.province, form.city, form.area].filter(Boolean)
    return parts.join(' ')
  },
  set(v: string) {
    const parts = v.split(/\s+/).filter(Boolean)
    form.province = parts[0] ?? ''
    form.city = parts[1] ?? ''
    form.area = parts[2] ?? ''
  }
})

function loadAll(): Address[] {
  const raw = uni.getStorageSync(STORAGE_KEY)
  return Array.isArray(raw) ? (raw as Address[]) : []
}

function saveAll(next: Address[]) {
  uni.setStorageSync(STORAGE_KEY, next)
}

function validate() {
  if (!form.name.trim()) return '请填写收货人'
  if (!form.phone.trim()) return '请填写手机号'
  if (!form.province.trim() || !form.city.trim() || !form.area.trim()) return '请填写省市区'
  if (!form.detail.trim()) return '请填写详细地址'
  return ''
}

function toggleDefault(e: any) {
  form.isDefault = Boolean(e?.detail?.value)
}

function showRegionHelp() {
  uni.showToast({ title: 'MVP：可先手动输入省 市 区', icon: 'none' })
}

function save() {
  const msg = validate()
  if (msg) {
    uni.showToast({ title: msg, icon: 'none' })
    return
  }

  const all = loadAll()
  const nextId = id.value || String(Date.now())
  const nextItem: Address = {
    id: nextId,
    name: form.name.trim(),
    phone: form.phone.trim(),
    province: form.province.trim(),
    city: form.city.trim(),
    area: form.area.trim(),
    detail: form.detail.trim(),
    isDefault: Boolean(form.isDefault)
  }

  let next = all
  if (id.value) next = all.map((a) => (a.id === nextId ? nextItem : a))
  else next = [nextItem, ...all]

  if (nextItem.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === nextId }))
  if (next.length > 0 && !next.some((a) => a.isDefault)) next[0] = { ...next[0], isDefault: true }

  saveAll(next)
  uni.navigateBack()
}

onLoad((query) => {
  const q = (query || {}) as Record<string, string>
  if (!q.id) return

  id.value = q.id
  const all = loadAll()
  const found = all.find((a) => a.id === q.id)
  if (!found) return

  form.id = found.id
  form.name = found.name
  form.phone = found.phone
  form.province = found.province
  form.city = found.city
  form.area = found.area
  form.detail = found.detail
  form.isDefault = found.isDefault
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
  display: flex;
  align-items: center;
  padding: 18rpx 0;
  border-top: 1rpx solid #eeeeee;
}

.field:first-child {
  border-top: 0;
}

.label {
  width: 140rpx;
  color: #333333;
  font-size: 26rpx;
}

.input {
  flex: 1;
  height: 60rpx;
  font-size: 26rpx;
}

.row {
  justify-content: space-between;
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
  font-weight: 800;
}
</style>
