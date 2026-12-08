"use client";

import { motion, useReducedMotion } from "motion/react";
import { Highlight, type PrismTheme } from "prism-react-renderer";

/**
 * 1:1 BoardUI Prism syntax theme extracted from boardui.com.
 * Uses semantic CSS variables for text/comments/punctuation paired with
 * BoardUI's signature lime (#7ccf00), emerald (#00bc7d), and blue (#2b7fff).
 */
const boarduiPrismTheme: PrismTheme = {
  plain: {
    color: "var(--color-text-secondary)",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "var(--color-neutral-500)" },
    },
    {
      types: ["punctuation"],
      style: { color: "var(--color-text-tertiary)" },
    },
    {
      types: [
        "keyword",
        "boolean",
        "operator",
        "module",
        "control-flow",
        "important",
        "atrule",
      ],
      style: { color: "#7ccf00" },
    },
    {
      types: [
        "string",
        "char",
        "attr-value",
        "template-string",
        "regex",
        "url",
      ],
      style: { color: "var(--color-neutral-500)" },
    },
    {
      types: ["class-name", "maybe-class-name", "builtin", "tag", "selector"],
      style: { color: "#00bc7d" },
    },
    {
      types: ["constant", "number", "symbol"],
      style: { color: "#2b7fff" },
    },
    {
      types: ["attr-name", "property", "parameter", "function"],
      style: { color: "var(--color-text-secondary)" },
    },
  ],
};

/** Exact boardui.com staggered blur-in line animation */
const codeContainerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.018,
    },
  },
};

const codeLineVariants = {
  hidden: {
    opacity: 0,
    y: 2,
    filter: "blur(2px)",
  },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.18,
      ease: "easeOut" as const,
    },
  },
};

const LANG_MAP: Record<string, string> = {
  ts: "tsx",
  typescript: "tsx",
  js: "jsx",
  javascript: "jsx",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  md: "markdown",
  mdx: "tsx",
  text: "markup",
  txt: "markup",
  plaintext: "markup",
};

export function PrismCode({
  code,
  language = "tsx",
  animate = false,
}: {
  code: string;
  language?: string;
  animate?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const shouldAnimate = animate && !prefersReduced;
  const rawLang = language.toLowerCase().trim();
  const prismLang = LANG_MAP[rawLang] ?? rawLang;

  return (
    <Highlight
      code={code.replace(/\n$/, "")}
      language={prismLang}
      theme={boarduiPrismTheme}
    >
      {({ tokens, getLineProps, getTokenProps }) => {
        const lines = tokens.map((line, lineIndex) => {
          const lineTokens = line.map((token, tokenIndex) => (
            <span key={tokenIndex} {...getTokenProps({ token })} />
          ));

          const lineProps = getLineProps({
            line,
            className: "block min-h-5",
          });

          if (shouldAnimate) {
            return (
              <motion.span
                key={lineIndex}
                variants={codeLineVariants}
                className={lineProps.className}
                style={lineProps.style}
              >
                {lineTokens}
              </motion.span>
            );
          }

          return (
            <span
              key={lineIndex}
              className={lineProps.className}
              style={lineProps.style}
            >
              {lineTokens}
            </span>
          );
        });

        if (shouldAnimate) {
          return (
            <motion.code
              className="block font-mono text-[14px] leading-5 whitespace-pre"
              variants={codeContainerVariants}
              initial="hidden"
              animate="show"
            >
              {lines}
            </motion.code>
          );
        }

        return (
          <code className="block font-mono text-[14px] leading-5 whitespace-pre">
            {lines}
          </code>
        );
      }}
    </Highlight>
  );
}

/**
 * 1:1 BoardUI CLI single-line command highlighter:
 * Command runner (`npx`, `pnpm`, `npm`, `curl`, ...) in #fb64b6 pink,
 * arguments in `text-docs-command-accent` purple.
 */
export function CliCommandLine({ command }: { command: string }) {
  const trimmed = command.trim();
  // Keep multi-word package runners like "pnpm dlx" or "yarn dlx" together
  const dlxMatch = trimmed.match(/^((?:pnpm|yarn|bun)\s+(?:dlx|add|install|run)|npx|npm\s+install|npm\s+run|curl|git|claude)\s+(.+)$/);
  const fallbackSpace = trimmed.indexOf(" ");

  let head = trimmed;
  let tail = "";
  if (dlxMatch) {
    head = dlxMatch[1];
    tail = dlxMatch[2];
  } else if (fallbackSpace > 0) {
    head = trimmed.slice(0, fallbackSpace);
    tail = trimmed.slice(fallbackSpace + 1);
  }

  return (
    <code className="font-mono text-[14px] leading-5 whitespace-nowrap">
      <span className="text-[#fb64b6]">{head}</span>
      {tail ? (
        <>
          <span className="text-text-secondary"> </span>
          <span className="text-docs-command-accent">{tail}</span>
        </>
      ) : null}
    </code>
  );
}
