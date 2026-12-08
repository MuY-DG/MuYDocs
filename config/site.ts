export interface NavSectionConfig {
  id: string;
  label: string;
  /** Optional default collapsed state when user has no saved preference */
  defaultCollapsed?: boolean;
}

export const siteConfig = {
  name: "BoardDocs",
  tagline: "技术文档与设计系统规范框架",
  description:
    "基于 Next.js App Router、Tailwind CSS v4 与 BoardUI 语义化设计系统构建的纯技术/产品与设计系统文档站点。",
  defaultSlug: "getting-started",
  version: "v1.0",
  githubUrl: "https://github.com/BoardUI/boardui",
  /** Ordered sidebar sections. Any doc whose frontmatter `section` matches is placed here. */
  sections: [
    { id: "getting-started", label: "快速入门" },
    { id: "product-tech", label: "产品与技术文档" },
    { id: "design-system", label: "设计系统规范" },
  ] as readonly NavSectionConfig[],
  /** Optional display labels for nested folder groups inside a section (e.g. `architecture/` -> "系统架构"). */
  groupLabels: {
    architecture: "系统架构",
    api: "接口与配置",
    foundations: "设计基础",
    guidelines: "使用规范",
  } as Record<string, string>,
} as const;
