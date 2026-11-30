# Personal OS · 个人数字档案与多端展示系统

以同级本地目录 `resume`（`个人档案.yaml` + `填报规则.md`）作为唯一事实源，构建口径严密、隐私隔离、可一键同步素材的多视图展示体系。

## 系统组成

- **`apps/slides`（Slidev 答辩应用）**：将 17 页《优秀学生标兵答辩》拆解为高保真底图、浏览器等比文字/表格组件与 17 项独立证书原件图层，支持演讲者模式、目录跳转与 PDF / PPTX 导出。
- **`apps/website`（Astro 极简双版本主页）**：根路径提供 0 KB 自定义 CSS 的经典原生 HTML 版，`/minimal/` 提供窄列排版版。
- **`apps/blog`（Next.js Bento 博客与数字花园）**：支持 5 种 UI 材质（Default / Glass / Neon / Paper / Sharp）、6 种强调色、Zenbot 3D 交互摆件与导览、像素地球、散落相册及 `Ctrl + K` 全局搜索。
