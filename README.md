# 家政平台管理后台小程序（B端）

## 项目介绍

这是家政平台的企业管理端小程序，用于企业管理员和门店管理员管理门店、阿姨、服务等业务。

## 技术栈

- **框架**：UniApp + Vue 3
- **状态管理**：Pinia
- **UI组件**：uni-ui
- **构建工具**：Vite

## 项目结构

```
jiayou_comp/
├── api/                    # API接口封装
│   ├── request.js         # 请求封装
│   ├── auth.js            # 认证接口
│   ├── store.js           # 门店接口
│   ├── staff.js           # 阿姨接口
│   ├── service.js         # 服务接口
│   └── index.js           # 接口导出
├── components/             # 公共组件
│   └── TutorialButton.vue
├── config/                 # 配置文件
│   └── config.js          # 基础配置
├── pages/                  # 页面
│   ├── login/             # 登录页
│   ├── index/             # 首页
│   ├── store/             # 门店管理
│   │   ├── list.vue       # 门店列表
│   │   ├── detail.vue     # 门店详情
│   │   └── edit.vue       # 编辑门店
│   ├── staff/             # 阿姨管理
│   │   └── list.vue       # 阿姨列表
│   ├── service/           # 服务管理
│   │   ├── card-list.vue  # 次卡列表
│   │   └── package-list.vue # 套餐列表
│   └── user/              # 个人中心
│       └── index.vue
├── static/                 # 静态资源
│   ├── images/            # 图片资源
│   └── logo.png
├── store/                  # Pinia状态管理
│   ├── index.js           # Store入口
│   ├── user.js            # 用户状态
│   └── app.js             # 应用状态
├── styles/                 # 样式文件
│   └── mixins.scss
├── utils/                  # 工具类
│   ├── permission.js      # 权限判断
│   ├── validator.js       # 表单验证
│   ├── constants.js       # 常量定义
│   └── upload.js          # 文件上传
├── App.vue                 # 应用入口
├── main.js                 # 主入口
├── pages.json              # 页面配置
├── manifest.json           # 应用配置
└── uni.scss                # 全局样式

```

## 功能模块

### 已实现功能

- ✅ 用户登录/登出
- ✅ 首页数据展示
- ✅ 门店管理（列表、详情、编辑）
- ✅ 阿姨管理（列表）
- ✅ 服务管理（次卡、套餐列表）
- ✅ 个人中心
- ✅ 权限控制

### 待完善功能

- ⏳ 阿姨详情、新增、编辑页面
- ⏳ 次卡、套餐详情和编辑
- ⏳ 订单管理（后端开发中）
- ⏳ 财务报表（后端开发中）
- ⏳ 日程管理（后端开发中）
- ⏳ 耗材管理（后端开发中）

## 环境配置

### 1. 修改后端接口地址

编辑 `config/config.js`：

```javascript
export const baseURL = process.env.NODE_ENV === 'development' 
   ? 'http://localhost:38087/admin'      // 开发环境
   : 'https://api.yourdomain.com/admin'  // 生产环境
```

### 2. 配置微信小程序AppID

编辑 `manifest.json`：

```json
{
  "mp-weixin": {
    "appid": "你的小程序AppID"
  }
}
```

## 运行项目

### 开发环境

```bash
# 微信小程序
npm run dev:mp-weixin
```

### 生产打包

```bash
# 微信小程序
npm run build:mp-weixin
```

### 使用微信开发者工具

1. 使用微信开发者工具打开项目根目录
2. 选择 `dist/dev/mp-weixin` 或 `dist/build/mp-weixin`

## 角色权限

### 公司管理员

- 查看所有门店数据
- 管理门店、阿姨、服务
- 查看财务报表
- 企业设置

### 门店管理员

- 仅查看本门店数据
- 管理本门店阿姨
- 查看本门店财务
- 无企业设置权限

## API接口

所有接口基于 `jiayou-admin-service` 后端服务。

### 认证接口

- `POST /admin/login` - 用户登录
- `POST /admin/logout` - 用户登出

### 门店管理

- `GET /admin/stores/list` - 门店列表
- `GET /admin/stores/{id}` - 门店详情
- `POST /admin/stores` - 创建门店
- `PUT /admin/stores` - 更新门店

### 阿姨管理

- `GET /admin/staff/page` - 阿姨列表
- `GET /admin/staff/{id}` - 阿姨详情
- `POST /admin/staff` - 创建阿姨
- `PUT /admin/staff` - 更新阿姨

### 服务管理

- `GET /admin/service-cards/page` - 次卡列表
- `GET /admin/service-packages/page` - 套餐列表

详细接口文档请查看：[小程序API接口文档.md](./小程序API接口文档.md)

## 注意事项

1. **域名配置**：需要在微信公众平台配置服务器域名白名单
2. **Token管理**：Token有效期24小时，过期自动跳转登录页
3. **权限控制**：后端已自动按角色过滤数据，前端只需控制UI显示
4. **图片上传**：使用 `utils/upload.js` 中的上传方法
5. **表单验证**：使用 `utils/validator.js` 中的验证方法

## 开发建议

1. **复用Web端逻辑**：API调用和权限判断与Web端完全相同
2. **移动端优化**：简化复杂操作，引导用户在PC端完成
3. **权限按钮**：使用 `v-if="hasPermission('xxx')"` 控制按钮显示
4. **状态管理**：使用Pinia统一管理用户状态和权限

## 相关文档

- [需求文档.md](./需求文档.md) - 完整需求说明
- [小程序API接口文档.md](./小程序API接口文档.md) - API接口详情
- [小程序对接指南.md](./小程序对接指南.md) - 开发指南
- [小程序实现方案说明.md](./小程序实现方案说明.md) - 实现方案

## 版本信息

- **版本号**：v1.0.0
- **更新日期**：2025-10-24
- **开发团队**：家政平台开发组

## 技术支持

如有问题，请参考相关文档或联系开发团队。

