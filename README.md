# MuYDocs

基于 **Next.js App Router + Tailwind CSS v4 + BoardUI（MIT）设计系统** 构建的技术文档、产品文档与设计系统规范框架。

## 核心特性

- **BoardUI 1:1 视觉与动效体系**：悬浮圆角侧边栏（`rounded-3xl` + `shadow-sidebar`）、300ms Grid 分组折叠、行内筛选 + `⌘K` 滑动高亮命令面板、`SegmentedControl` 滑动胶囊、`motion` 代码逐行模糊淡入、820ms 圆形扩散浅/深色切换，以及右下角悬浮 OKLCH 主题强调色选择器（17 套预设 + 自定义 HEX 色阶 + 导出 CSS）。
- **双侧可折叠专注阅读**：左右边缘垂直居中提供若隐若现的收缩把手，支持独立收起导航栏与右侧目录；收起时正文自动扩展，代码块与卡片保持稳健舒适宽度（双侧全收起时展示卡片自动居中）。
- **纯 MDX 文件驱动**：在 `content/docs/` 下添加 `.md` / `.mdx` 文件，自动生成静态路由、侧边栏导航、中英文对齐的右侧目录、`⌘K` 全文索引、上下页导航、一键复制 Markdown / AI 上下文、`/api/raw/[...slug]` 与 `/llms.txt`。
- **像素级目录树对齐**：包含制表符（`│`、`├`、`└`、`─`）的代码块自动使用等宽 `1ch` 矢量 SVG 渲染，跨系统与浏览器保持 0px 错位。
- **设计系统专用组件**：内置 `TokenSwatches`、`AccentStrip`、`TypographyScale`、`TokenTable`、`SurfaceElevationDemo`、`DoDont`、`CardGrid`、`Steps`、`Callout` 与 `CodeTabs`。

## 快速开始

```bash
pnpm install
pnpm dev
```

打开 http://localhost:3000 即可预览。

### 生产构建

```bash
pnpm typecheck && pnpm build
```

## 目录说明

- `config/site.ts` — 品牌名、版本号、侧边栏大分区顺序与二级分组映射
- `content/docs/` — 所有 Markdown / MDX 文档源文件
- `components/docs/` — 文档三栏外壳、悬浮侧栏、`⌘K` 搜索、右侧目录、边缘伸缩把手与右下角配色/主题切换
- `components/mdx/` — 代码块、多标签代码切换、提示框、步骤条、卡片组与设计系统规范组件
- `styles/` — BoardUI MIT 语义化主题 Token、复合排版阶梯与文档样式

## 致谢

主题 Token、排版阶梯与部分基础交互原语移植自开源项目 [BoardUI/boardui](https://github.com/BoardUI/boardui)（MIT License）。
