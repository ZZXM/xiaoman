# 需求文档（PRD）｜女装服装店铺（UniApp）

## 1. 概述
- 目标：搭建一个可交易的女装店铺小程序（UniApp），实现从浏览到下单的核心闭环。
- 平台：微信小程序优先；H5 作为同构能力（不阻塞首发）。
- 版本策略：先做 MVP 跑通闭环，再做体验与运营增强。

## 2. 角色与权限
- 游客：浏览首页/分类/列表/详情；可搜索；下单前需要登录。
- 登录用户：购物车、下单、地址管理、订单列表/详情、售后入口。
- 商家/运营（后台）：非 MVP 必需；MVP 可使用简易数据源或后端占位接口。

## 3. 目标与验收口径（MVP）
### 3.1 用户侧闭环
1) 进入首页并可进入分类/搜索/商品列表
2) 查看商品详情并选择颜色/尺码
3) 加入购物车并在购物车修改数量
4) 进入确认订单（地址、金额、运费）并提交
5) 支付（可先模拟成功）后可在订单列表/详情看到订单状态

### 3.2 商家侧（MVP 占位）
- 商品数据：商品、SKU（颜色+尺码）、库存、价格、图文详情（可先静态数据或接口占位）。
- 订单处理：仅展示订单状态与基本信息；发货与物流可占位。

## 4. 范围
### 4.1 MVP 包含
- 首页 / 分类 / 搜索 / 商品列表 / 商品详情
- 购物车
- 地址管理（列表、新增/编辑、默认地址）
- 确认订单 / 支付结果（可选）/ 订单列表 / 订单详情
- 我的（登录、订单入口、地址入口、售后入口）

### 4.2 MVP 不包含（后续迭代）
- 会员等级/积分
- 复杂营销叠加（满减+叠券+多活动）
- IM 客服、评价体系完整闭环
- ERP/仓库/多仓、同城即时配送

## 5. 信息架构（页面地图）
### 5.1 TabBar
- 首页：/pages/index/index
- 分类：/pages/category/index
- 购物车：/pages/cart/index
- 我的：/pages/me/index

### 5.2 非 Tab 页面（MVP）
- 搜索：/pages/search/index
- 商品列表：/pages/goods/list
- 商品详情：/pages/goods/detail
- 地址列表：/pages/address/list
- 地址编辑：/pages/address/edit
- 确认订单：/pages/order/confirm
- 订单列表：/pages/order/list
- 订单详情：/pages/order/detail
- 售后申请：/pages/after-sale/apply

## 6. 核心业务规则（女装必备）
- SKU：颜色 + 尺码；SKU 可影响价格与库存。
- 尺码体系：尺码表字段（胸围/腰围/臀围/衣长）与试穿信息（身高体重/尺码）。
- 运费：固定运费或满额包邮（二选一作为 MVP）。
- 发货时效：现货/预售的展示规则（详情与下单页同步）。
- 退换规则：7 天无理由（贴身类除外）等摘要在详情页展示，售后入口在订单详情/我的。

## 7. 页面需求要点（MVP）
### 7.1 首页
- 组件：搜索入口、Banner、分类入口、推荐商品（瀑布/网格）。
- 交互：点击分类/商品卡进入列表/详情；点击搜索进入搜索页。

### 7.2 分类
- 组件：左侧一级分类、右侧子类入口与“查看全部”。
- 交互：切换分类刷新右侧；点击子类/查看全部进入商品列表。

### 7.3 搜索
- 组件：输入框、热门搜索、历史记录。
- 规则：关键词提交进入商品列表；历史最多保留 10 条。

### 7.4 商品列表
- 组件：排序（综合/销量/上新/价格）、商品网格卡片。
- 交互：点击商品卡进入详情；分页加载（后续实现）。

### 7.5 商品详情
- 组件：轮播图、价格区、标题、销量、SKU 选择（颜色/尺码）、尺码表入口、保障说明、详情描述。
- 规则：未选 SKU 禁止加购/购买；加入购物车成功提示。

### 7.6 购物车
- 组件：商品行（标题、SKU、价格、数量）、合计、去结算按钮。
- 规则：数量最小 1；可删除；合计实时变化。

## 8. 数据对象（字段草案）
- Goods：id、title、cover、images、price、originPrice、tags、sales、status、detail
- SKU：id、goodsId、color、size、price、stock
- CartItem：skuId、goodsId、title、cover、skuText、price、count
- Address：id、name、phone、province、city、area、detail、isDefault
- Order：id、orderNo、status、items、addressSnapshot、goodsAmount、freightAmount、couponAmount、payAmount、createTime
- AfterSale：id、orderId、type、reason、images、desc、status

## 9. 接口清单（MVP 最小集合）
- 商品：GET /categories；GET /goods；GET /goods/:id
- 购物车：GET /cart；POST /cart；PATCH /cart/:itemId；DELETE /cart/:itemId
- 地址：GET /addresses；POST /addresses；PATCH /addresses/:id；DELETE /addresses/:id
- 订单：POST /orders；GET /orders；GET /orders/:id；POST /orders/:id/cancel；POST /orders/:id/confirm
- 支付：POST /pay/prepay（可先用模拟）

## 10. 需求进度与里程碑
### M1｜信息架构冻结
- [x] 页面清单与路由固定
- [x] TabBar 与导航规范确定
- [x] 数据对象字段表确定

### M2｜浏览与选款可用
- [x] 首页/分类/搜索/列表/详情可用
- [x] SKU（颜色+尺码）选择可用
- [x] 尺码表入口与规则展示（占位，可继续补内容）

### M3｜交易闭环可用
- [x] 购物车可用（数量、删除、合计）
- [x] 确认订单（地址、运费、金额计算）
- [x] 支付（模拟）与订单状态展示

### M4｜上线准备
- [ ] 空状态/错误兜底统一
- [ ] 性能优化（列表图片、懒加载）
- [ ] 微信隐私合规与授权策略
