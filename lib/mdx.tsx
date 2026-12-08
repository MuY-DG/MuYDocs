import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import type { ReactNode } from "react";
import { createSlugger } from "@/lib/slug";
import { mdxComponents } from "@/components/mdx/mdx-components";

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  data?: { meta?: string };
  children?: HastNode[];
}

function getTextContent(node: HastNode): string {
  if (node.type === "text" && typeof node.value === "string") {
    return node.value;
  }
  if (!Array.isArray(node.children)) return "";
  return node.children.map(getTextContent).join("");
}

function walkTree(node: HastNode, visitor: (n: HastNode) => void) {
  visitor(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walkTree(child, visitor);
    }
  }
}

/**
 * Custom rehype plugin:
 * 1. Assigns deterministic IDs to h2/h3 headings using the exact same slugger
 *    as `extractToc` in `lib/docs.ts`.
 * 2. Copies fenced code block meta (e.g. `title="app/layout.tsx"`) onto
 *    `data-meta` so the server-side `CodeBlock` component can render file chips.
 */
function rehypeDocsEnhancements() {
  return (tree: HastNode) => {
    const slugify = createSlugger();

    walkTree(tree, (node) => {
      if (node.type !== "element") return;

      if (node.tagName === "h2" || node.tagName === "h3") {
        const text = getTextContent(node).trim();
        if (text) {
          node.properties = node.properties ?? {};
          node.properties.id = slugify(text);
        }
      }

      if (node.tagName === "code" && node.data?.meta) {
        node.properties = node.properties ?? {};
        node.properties["data-meta"] = node.data.meta;
      }
    });
  };
}

export async function renderMdx(source: string): Promise<ReactNode> {
  const { default: MDXContent } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeDocsEnhancements],
  });

  return <MDXContent components={mdxComponents} />;
}
