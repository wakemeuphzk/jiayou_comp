# 家政平台管理后台小程序 API 接口文档

## 📱 文档说明

- **项目名称**: 家政平台管理后台小程序（B端）
- **服务端口**: 38087（与Web端共用）
- **接口前缀**: `/admin`
- **后端服务**: `jiayou-admin-service`（与Web端共用）
- **版本**: v1.0
- **更新日期**: 2025-10-23

---

## 🎯 核心说明

### 与Web端的关系

| 对比项 | Web管理后台（A端） | 小程序管理后台（B端） |
|-------|------------------|---------------------|
| **后端服务** | jiayou-admin-service | **相同** - jiayou-admin-service |
| **接口地址** | http://localhost:38087/admin/* | **相同** - http://localhost:38087/admin/* |
| **认证方式** | JWT Token（Header） | **相同** - JWT Token（Header） |
| **支持角色** | 超管、公司管理员、试用、门店管理员 | **公司管理员、门店管理员**（子集） |
| **前端技术** | Vue3 + Element Plus | **UniApp + uView UI** |

### 接口复用原则

✅ **可以直接使用**：
- 所有认证接口
- 门店管理接口
- 阿姨管理接口
- 首页数据接口
- 企业设置接口（服务管理）

❌ **小程序不使用**：
- 超级管理员专用接口（公司审核、试用账号管理等）
- 系统配置接口（平台级配置）
- 角色资源管理接口（RBAC管理）

---

## 1. 认证授权接口

### 1.1 用户登录

**接口地址**: `POST /admin/login`

**请求参数**:
```json
{
  "username": "company_admin",
  "password": "123456"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "成功",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "tokenType": "Bearer",
    "userId": 2,
    "username": "company_admin",
    "realName": "张经理",
    "userType": 2,
    "userTypeName": "公司管理员",
    "companyId": 1,
    "companyName": "XX家政服务公司",
    "storeId": null,
    "permissions": [
      "store:list",
      "staff:list",
      "service_item:list"
    ],
    "menus": [
      {
        "id": 10,
        "resourceName": "门店管理",
        "resourceUrl": "/store",
        "icon": "store"
      }
    ]
  }
}
```

**说明**:
- 小程序使用相同的登录接口
- 返回的`permissions`和`menus`已经根据角色自动过滤
- 公司管理员和门店管理员的菜单不同

---

### 1.2 用户登出

**接口地址**: `POST /admin/logout`

**请求头**:
```
Authorization: Bearer {token}
```

---

### 1.3 刷新Token

**接口地址**: `POST /admin/refresh-token`

**说明**: 建议在小程序中设置定时器，Token过期前自动刷新

---

## 2. 首页管理接口

### 2.1 获取首页数据

**接口地址**: `GET /admin/dashboard/data`

**响应示例**:
```json
{
  "code": 200,
  "message": "成功",
  "data": {
    "userInfo": {
      "username": "store_manager_001",
      "realName": "李店长",
      "userType": "门店管理员",
      "companyName": "XX家政服务公司",
      "storeName": "朝阳区旗舰店"
    },
    "quickEntries": [
      {
        "icon": "order",
        "title": "订单管理",
        "description": "查看和处理订单",
        "route": "/pages/order/list",
        "permission": "order:list"
      },
      {
        "icon": "staff",
        "title": "阿姨管理",
        "description": "管理阿姨信息",
        "route": "/pages/staff/list",
        "permission": "staff:list"
      }
    ],
    "statistics": {
      "today": {
        "orderCount": 25,
        "revenue": 2580.50,
        "completedOrderCount": 18
      },
      "thisMonth": {
        "orderCount": 586,
        "revenue": 45780.80,
        "activeStaffCount": 35
      }
    },
    "todoItems": {
      "pendingOrderCount": 8,
      "expiringSoon": 3
    }
  }
}
```

**说明**:
- 数据根据用户角色自动过滤
- 门店管理员只能看到本门店数据
- 公司管理员可以看到所有门店数据

---

### 2.2 获取图表数据

**接口地址**: `GET /admin/dashboard/charts?days=7`

**请求参数**:
- `days`: 7-最近7天, 30-最近30天

**响应**: 同Web端，格式相同

---

## 3. 门店管理接口

### 3.1 查询门店列表

**接口地址**: `GET /admin/stores/list`

**权限标识**: `store:list`

**数据过滤**:
- 公司管理员：查看本公司所有门店
- 门店管理员：只能查看自己的门店

**请求参数**:
```javascript
{
  status: 1  // 0-禁用, 1-启用
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "成功",
  "data": [
    {
      "id": 1,
      "storeName": "朝阳区旗舰店",
      "storeCode": "S001",
      "managerName": "张店长",
      "managerPhone": "13800138000",
      "address": "朝阳路123号",
      "businessHours": "08:00-20:00",
      "status": 1,
      "statusName": "启用"
    }
  ]
}
```

**说明**: 小程序端通常使用不分页的列表接口，如需分页可使用 `/admin/stores/page`

---

### 3.2 查询门店详情

**接口地址**: `GET /admin/stores/{id}`

**权限标识**: `store:detail`

---

### 3.3 创建门店

**接口地址**: `POST /admin/stores`

**权限标识**: `store:create`

**说明**: 门店管理员通常无此权限，仅公司管理员可创建

---

### 3.4 更新门店

**接口地址**: `PUT /admin/stores`

**权限标识**: `store:update`

**说明**: 门店管理员可以更新自己门店的部分信息

---

## 4. 阿姨管理接口

### 4.1 分页查询阿姨列表

**接口地址**: `GET /admin/staff/page`

**权限标识**: `staff:list`

**数据过滤**:
- 公司管理员：查看本公司所有阿姨
- 门店管理员：查看本门店阿姨

**请求参数**:
```javascript
{
  page: 1,
  size: 10,
  realName: '',        // 姓名搜索
  phone: '',           // 手机号搜索
  staffType: 1,        // 1-企业全职, 2-企业兼职, 3-平台阿姨
  storeId: 1,          // 门店ID（公司管理员可用）
  isCertified: 1,      // 是否已认证
  status: 1            // 状态
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "成功",
  "data": {
    "records": [
      {
        "id": 1,
        "staffSn": "S1729400000001",
        "realName": "张阿姨",
        "phone": "13800138001",
        "avatar": "https://example.com/avatar1.jpg",
        "gender": 2,
        "genderName": "女",
        "age": 34,
        "skillList": ["保洁", "月嫂", "育儿"],
        "rating": 4.8,
        "totalOrders": 156,
        "status": 1,
        "statusName": "启用",
        "staffTypes": [
          {
            "type": 1,
            "typeName": "企业全职",
            "storeName": "朝阳区旗舰店"
          }
        ]
      }
    ],
    "total": 50,
    "size": 10,
    "current": 1
  }
}
```

---

### 4.2 查询阿姨详情

**接口地址**: `GET /admin/staff/{id}`

**权限标识**: `staff:detail`

---

### 4.3 创建阿姨

**接口地址**: `POST /admin/staff`

**权限标识**: `staff:create`

**请求参数**:
```json
{
  "realName": "李阿姨",
  "idCard": "110101199001010002",
  "phone": "13800138002",
  "password": "123456",
  "gender": 2,
  "birthday": "1990-02-01",
  "education": "高中",
  "skillList": ["保洁", "烹饪"],
  "provinceId": 110000,
  "cityId": 110100,
  "districtId": 110101,
  "address": "YY街道YY号",
  "status": 1,
  "staffTypes": [
    {
      "type": 1,
      "companyId": 1,
      "storeId": 1,
      "entryTime": "2025-01-01T09:00:00",
      "status": 1
    }
  ]
}
```

**说明**: `companyId`和`storeId`会根据当前登录用户自动设置

---

### 4.4 更新阿姨信息

**接口地址**: `PUT /admin/staff`

**权限标识**: `staff:update`

---

### 4.5 修改阿姨状态

**接口地址**: `POST /admin/staff/{id}/status`

**权限标识**: `staff:update`

**请求参数**: `status=1`

---

### 4.6 审核阿姨认证

**接口地址**: `POST /admin/staff/{id}/approve`

**权限标识**: `staff:approve`

**请求参数**:
```json
{
  "approved": 1,
  "remarks": "认证资料齐全，审核通过"
}
```

---

### 4.7 批量导入阿姨

**接口地址**: `POST /admin/staff/import`

**权限标识**: `staff:import`

**请求类型**: `multipart/form-data`

**请求参数**:
- `file`: Excel文件

**UniApp上传示例**:
```javascript
uni.chooseFile({
  count: 1,
  extension: ['.xlsx', '.xls'],
  success: (res) => {
    uni.uploadFile({
      url: 'http://localhost:38087/admin/staff/import',
      filePath: res.tempFilePaths[0],
      name: 'file',
      header: {
        'Authorization': 'Bearer ' + uni.getStorageSync('token')
      },
      success: (uploadRes) => {
        const data = JSON.parse(uploadRes.data);
        if (data.code === 200) {
          uni.showToast({
            title: `导入成功${data.data.successCount}条`,
            icon: 'success'
          });
        }
      }
    });
  }
});
```

---

### 4.8 下载导入模板

**接口地址**: `GET /admin/staff/template`

**权限标识**: `staff:import`

**说明**: 小程序中可以提供"下载模板"按钮，引导用户在电脑端下载

---

### 4.9 导出阿姨数据

**接口地址**: `GET /admin/staff/export`

**权限标识**: `staff:export`

**说明**: 小程序中通常不支持直接导出，可以提供"发送到邮箱"功能

---

## 5. 订单管理接口

> ⚠️ **功能开发中**：订单相关接口正在开发中，后续会补充

**规划接口**:
- `GET /admin/orders/page` - 订单列表
- `GET /admin/orders/{id}` - 订单详情
- `POST /admin/orders` - 创建订单
- `POST /admin/orders/{id}/assign` - 指派订单
- `POST /admin/orders/{id}/cancel` - 取消订单
- `POST /admin/orders/{id}/complete` - 完成订单

**数据过滤**:
- 公司管理员：查看本公司所有订单
- 门店管理员：查看本门店订单

---

## 6. 服务管理接口（企业设置）

### 6.1 次卡管理

#### 6.1.1 查询次卡列表

**接口地址**: `GET /admin/service-cards/page`

**权限标识**: `service_card:list`

**数据过滤**: 自动按公司ID过滤

**请求参数**:
```javascript
{
  page: 1,
  size: 10,
  cardName: '',    // 次卡名称
  isEnabled: 1     // 是否启用
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "成功",
  "data": {
    "records": [
      {
        "id": 1,
        "cardName": "保洁10次卡",
        "coverImage": "https://example.com/card1.jpg",
        "serviceItemName": "日常保洁",
        "totalTimes": 10,
        "price": 1699.00,
        "originalPrice": 1990.00,
        "validDays": 180,
        "description": "10次日常保洁服务，半年有效",
        "isEnabled": 1
      }
    ],
    "total": 20
  }
}
```

#### 6.1.2 创建次卡

**接口地址**: `POST /admin/service-cards`

**权限标识**: `service_card:create`

---

### 6.2 套餐管理

#### 6.2.1 查询套餐列表

**接口地址**: `GET /admin/service-packages/page`

**权限标识**: `service_package:list`

**说明**: 接口用法同次卡管理

---

## 7. 财务报表接口

> ⚠️ **功能开发中**：财务报表接口正在开发中

**规划接口**:
- `GET /admin/finance/summary` - 财务汇总
- `GET /admin/finance/orders` - 订单财务明细
- `GET /admin/finance/staff-salary` - 员工工资结算
- `GET /admin/finance/export` - 导出财务报表

---

## 8. 日程管理接口

> ⚠️ **功能开发中**

**规划接口**:
- `GET /admin/schedule/list` - 日程列表
- `GET /admin/schedule/{id}` - 日程详情
- `POST /admin/schedule` - 创建日程
- `PUT /admin/schedule` - 更新日程
- `DELETE /admin/schedule/{id}` - 删除日程

---

## 9. 耗材管理接口

> ⚠️ **功能开发中**

**规划接口**:
- `GET /admin/supplies/page` - 耗材列表
- `POST /admin/supplies/in` - 耗材入库
- `POST /admin/supplies/out` - 耗材出库
- `GET /admin/supplies/records` - 耗材记录

---

## 10. 通用响应格式

### 10.1 成功响应

```json
{
  "code": 200,
  "message": "成功",
  "data": { ... }
}
```

### 10.2 失败响应

```json
{
  "code": 400,
  "message": "操作失败，请重试",
  "data": null
}
```

### 10.3 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 业务异常 |
| 401 | 未登录或Token过期 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

---

## 11. 小程序特殊说明

### 11.1 请求Header

所有接口（除登录外）都需要携带Token：

```javascript
header: {
  'Authorization': 'Bearer ' + uni.getStorageSync('token'),
  'Content-Type': 'application/json'
}
```

### 11.2 Token过期处理

建议在`uni.request`拦截器中统一处理：

```javascript
// 401错误自动跳转登录
if (res.statusCode === 401) {
  uni.removeStorageSync('token');
  uni.reLaunch({
    url: '/pages/login/login'
  });
}
```

### 11.3 图片上传

小程序使用`uni.uploadFile`：

```javascript
uni.chooseImage({
  count: 1,
  success: (res) => {
    uni.uploadFile({
      url: 'http://localhost:38087/admin/upload/image',
      filePath: res.tempFilePaths[0],
      name: 'file',
      header: {
        'Authorization': 'Bearer ' + uni.getStorageSync('token')
      },
      success: (uploadRes) => {
        const data = JSON.parse(uploadRes.data);
        console.log('上传成功', data.data.url);
      }
    });
  }
});
```

### 11.4 下拉刷新

```javascript
onPullDownRefresh() {
  this.loadData().then(() => {
    uni.stopPullDownRefresh();
  });
}
```

### 11.5 上拉加载更多

```javascript
onReachBottom() {
  if (this.pagination.current < this.pagination.pages) {
    this.pagination.current++;
    this.loadMore();
  }
}
```

---

## 12. 权限标识清单（小程序可用）

### 12.1 门店管理
- `store:list` - 门店列表
- `store:detail` - 门店详情
- `store:create` - 创建门店（仅公司管理员）
- `store:update` - 更新门店
- `store:delete` - 删除门店（仅公司管理员）

### 12.2 阿姨管理
- `staff:list` - 阿姨列表
- `staff:detail` - 阿姨详情
- `staff:create` - 创建阿姨
- `staff:update` - 更新阿姨
- `staff:delete` - 删除阿姨
- `staff:approve` - 审核阿姨认证
- `staff:import` - 导入阿姨
- `staff:export` - 导出阿姨

### 12.3 订单管理（开发中）
- `order:list` - 订单列表
- `order:detail` - 订单详情
- `order:create` - 创建订单
- `order:assign` - 指派订单
- `order:cancel` - 取消订单
- `order:complete` - 完成订单

### 12.4 服务管理
- `service_card:list` - 次卡列表
- `service_card:create` - 创建次卡
- `service_card:update` - 更新次卡
- `service_card:delete` - 删除次卡
- `service_package:list` - 套餐列表
- `service_package:create` - 创建套餐
- `service_package:update` - 更新套餐
- `service_package:delete` - 删除套餐

---

## 13. 角色权限对比

### 13.1 公司管理员

**可访问功能**:
- ✅ 门店管理（所有门店）
- ✅ 订单管理（所有订单）
- ✅ 阿姨管理（所有阿姨）
- ✅ 财务报表（公司级别）
- ✅ 系统设置（企业设置）
- ✅ 日程管理
- ✅ 耗材管理
- ✅ 服务管理（次卡、套餐）

**数据范围**: 本公司所有门店和阿姨

---

### 13.2 门店管理员

**可访问功能**:
- ✅ 门店管理（仅本门店，查看/编辑）
- ✅ 订单管理（本门店订单）
- ✅ 阿姨管理（本门店阿姨）
- ✅ 财务报表（门店级别）
- ✅ 日程管理（本门店）
- ✅ 耗材管理（本门店）
- ❌ 系统设置（无权限）
- ❌ 服务管理（无权限）

**数据范围**: 仅本门店数据

---

## 14. 测试账号

### 14.1 公司管理员测试账号

```
用户名: company_admin
密码: 123456
公司: 测试家政公司
数据范围: 该公司所有门店
```

### 14.2 门店管理员测试账号

```
用户名: store_manager_001
密码: 123456
公司: 测试家政公司
门店: 朝阳区旗舰店
数据范围: 仅朝阳区旗舰店
```

---

## 15. 接口调用流程

### 15.1 登录流程

```
1. 用户输入账号密码
   ↓
2. 调用 POST /admin/login
   ↓
3. 获取token和用户信息
   ↓
4. 保存token到本地存储
   ↓
5. 保存用户信息和权限列表
   ↓
6. 跳转到首页
```

### 15.2 业务请求流程

```
1. 从本地存储读取token
   ↓
2. 在请求Header中携带token
   ↓
3. 调用业务接口
   ↓
4. 处理响应
   ├─ 200: 成功，更新页面
   ├─ 401: Token过期，跳转登录
   ├─ 403: 无权限，提示用户
   └─ 其他: 错误提示
```

---

## 16. 开发注意事项

1. **Token管理**: 
   - Token有效期24小时
   - 建议在App启动时检查Token是否有效
   - Token过期自动跳转登录页

2. **权限控制**:
   - 根据返回的`permissions`数组控制按钮显示
   - 使用自定义指令或条件渲染
   - 示例：`v-if="hasPermission('staff:create')"`

3. **数据过滤**:
   - 后端已自动按角色过滤数据
   - 前端无需额外处理数据权限
   - 但要注意不同角色的UI差异

4. **错误处理**:
   - 统一在请求拦截器中处理
   - 401自动跳转登录
   - 403提示"无权限访问"
   - 其他错误显示具体错误信息

5. **性能优化**:
   - 列表数据使用分页加载
   - 图片使用懒加载
   - 合理使用缓存减少请求

6. **网络请求**:
   - 建议封装统一的request方法
   - 使用Promise处理异步
   - 支持loading状态显示

7. **UI适配**:
   - 小程序端简化部分复杂操作
   - 优化移动端交互体验
   - 考虑不同屏幕尺寸适配

---

## 17. 常见问题

### Q1: 小程序是否需要单独的后端服务？

**A**: 不需要。小程序使用与Web端相同的`jiayou-admin-service`服务，只是前端技术栈不同。

---

### Q2: 为什么小程序没有超级管理员功能？

**A**: 超级管理员涉及平台级管理（公司审核、系统配置等），通常需要在PC端进行，小程序端专注于移动场景下的日常运营管理。

---

### Q3: 如何处理Token过期？

**A**: 建议在请求拦截器中统一处理401错误，自动清除本地Token并跳转到登录页。

---

### Q4: 小程序支持导入导出吗？

**A**: 
- **导入**: 支持，但需要先在电脑端准备好Excel文件
- **导出**: 建议提供"发送到邮箱"功能，在电脑端查看

---

### Q5: 门店管理员能看到其他门店的数据吗？

**A**: 不能。后端会自动过滤数据，门店管理员只能看到自己门店的数据。

---

## 18. 更新日志

| 版本 | 日期 | 更新内容 |
|------|------|----------|
| v1.0 | 2025-10-23 | 初始版本，基于Web端接口整理 |

---

**文档维护**: 开发团队  
**技术支持**: 详见《小程序对接指南.md》


