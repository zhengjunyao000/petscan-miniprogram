# PetScan · AI 宠物肠胃健康检测小程序

> 拍一张照片，即可获得 AI 驱动的宠物粪便健康分析报告。

PetScan 是一款微信小程序，通过调用豆包（Doubao）视觉大模型对宠物粪便图片进行智能分析，输出健康评分、多维度指标与护理建议，帮助宠物主人随时掌握宠物的肠胃状态。

---

## 功能特性

| 模块 | 说明 |
|------|------|
| **AI 检测** | 上传或拍摄宠物粪便照片，调用豆包视觉 API 分析，返回 0–100 健康评分及形态 / 颜色 / 血迹 / 黏液四项指标 |
| **健康报告** | 可视化展示各项指标健康度，附带 AI 护理建议，状态以 😊 / 😟 / 😰 区分 |
| **历史记录** | 按日 / 周 / 月维度查看健康趋势柱状图，支持按宠物筛选，左滑单条记录可删除 |
| **宠物管理** | 完整的宠物档案增删改查，支持上传宠物头像，记录品种、年龄、性别等信息 |
| **灵动岛适配** | 自定义导航栏，精确适配 Dynamic Island / 刘海屏，内容不被系统 UI 遮挡 |

---

## 页面结构

```
pages/
├── index/        # 首页：扫描入口 + 近期记录列表
├── scan/         # AI 检测：选择宠物 → 上传图片 → 分析进度
├── result/       # 检测报告：健康评分 + 四维指标 + 护理建议
├── history/      # 记录页：健康趋势图表 + 历史记录列表
└── pets/
    ├── pets      # 宠物列表
    └── add/      # 新增 / 编辑宠物档案
```

底部 Tab Bar：**首页 · 记录 · 宠物**

---

## 技术栈

- **框架**：微信小程序原生（WXML / WXSS / JS），无 npm 依赖
- **AI 模型**：[豆包 doubao-1-5-vision-pro-32k](https://www.volcengine.com/product/doubao)（字节跳动 · 火山引擎）
- **图表**：Canvas 2D 原生绘制，不依赖第三方图表库

---

## 快速开始

### 前置条件

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) ≥ 稳定版 1.06
- 微信小程序 AppID（本地调试可使用测试号）
- 豆包视觉 API Key（[火山引擎控制台申请](https://www.volcengine.com/product/doubao)）

### 1. 克隆项目

```bash
git clone https://github.com/<your-username>/petscan-miniprogram.git
```

### 2. 配置 API Key

打开 `pages/scan/scan.js`，将第 4 行替换为你自己的 Key：

```js
const DOUBAO_API_KEY = 'YOUR_DOUBAO_API_KEY'   // ← 替换这里
```

> ⚠️ **安全提示**：请勿将真实 API Key 提交到公开仓库。建议通过微信云函数做服务端中转，避免 Key 暴露在客户端代码中。

### 3. 导入项目

在微信开发者工具中点击 **「导入项目」**，目录选择本仓库根目录，填入你的 AppID 即可预览运行。

---

## 评分规则

| 分段 | 状态 | 说明 |
|------|------|------|
| 80–100 | 😊 健康正常 (normal) | 肠胃状态良好 |
| 60–79  | 😟 轻度异常 (warn)   | 建议关注观察 |
| 0–59   | 😰 明显异常 (danger) | 建议咨询兽医 |

四项健康指标：**形态 · 颜色 · 血迹 · 黏液**，每项 `percent` 越高代表越健康。

---

## 目录说明

```
petscan-miniprogram/
├── app.js                  # 全局数据（pets / records）及 CRUD 方法
├── app.json                # 页面注册 & Tab Bar 配置
├── app.wxss                # 全局样式（flex 工具类等）
├── assets/                 # Tab Bar 图标（PNG）
├── pages/                  # 各页面（见上方结构）
├── utils/
│   ├── api.js              # 预留 API 工具封装
│   └── helper.js           # 通用辅助函数
├── project.config.json     # 微信开发者工具配置
└── sitemap.json
```

---

## 注意事项

- **数据持久化**：当前数据存储在 `app.globalData`（运行时内存），小程序重启后重置为示例数据。如需持久化，可接入 `wx.setStorageSync` 或微信云开发。
- **图片存储**：宠物头像以临时路径存储，小程序重启后路径会失效。生产环境建议上传至云存储（如微信云存储）。
- **API 降级**：豆包接口调用失败时，会自动使用本地模拟数据兜底，不影响主流程体验。

---

## License

[MIT](LICENSE)
