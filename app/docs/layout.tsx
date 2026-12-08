import type { ReactNode } from "react";
import { getSearchIndex, getSidebarTree } from "@/lib/docs";
import { DocsShell } from "@/components/docs/docs-shell";

export default function DocsLayout({ children }: { children: ReactNode }) {
  const sections = getSidebarTree();
  const searchRecords = getSearchIndex();

  return (
    <DocsShell sections={sections} searchRecords={searchRecords}>
      {children}
    </DocsShell>
  );
}
