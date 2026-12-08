import {
  CodeTabsClient,
  type CodeTabItem,
} from "@/components/mdx/code-tabs-client";

export interface CodeTabInput {
  label: string;
  lang?: string;
  code: string;
}

export function CodeTabs({ items }: { items: CodeTabInput[] }) {
  const normalized: CodeTabItem[] = items.map((item) => ({
    label: item.label,
    lang: item.lang ?? "bash",
    code: item.code.replace(/\n$/, ""),
  }));

  return <CodeTabsClient items={normalized} />;
}
