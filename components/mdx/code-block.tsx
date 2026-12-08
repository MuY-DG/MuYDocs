import { CodeCopyButton } from "@/components/mdx/code-copy-button";
import { CliCommandLine, PrismCode } from "@/components/mdx/prism-code";

const BOX_GLYPHS = new Set(["│", "├", "└", "─", "┌", "┐", "┘", "┬", "┴", "┼"]);

/**
 * Renders each Unicode box-drawing glyph (`│`, `├`, `└`, `─`, …) as a crisp
 * inline `1ch × 100%` SVG vector so vertical stems align at exact `x = 50%`
 * and connect seamlessly across lines on every OS/browser (no font fallback drift).
 */
function BoxGlyph({ ch }: { ch: string }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block w-[1ch] self-stretch text-foreground-icon-tertiary select-none"
    >
      <svg
        viewBox="0 0 10 20"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
        fill="none"
      >
        {ch === "│" && (
          <line
            x1="5"
            y1="0"
            x2="5"
            y2="20"
            stroke="currentColor"
            strokeWidth="1.15"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {ch === "─" && (
          <line
            x1="0"
            y1="10"
            x2="10"
            y2="10"
            stroke="currentColor"
            strokeWidth="1.15"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {ch === "├" && (
          <>
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="20"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="5"
              y1="10"
              x2="10"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "└" && (
          <>
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="5"
              y1="10"
              x2="10"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "┌" && (
          <>
            <line
              x1="5"
              y1="10"
              x2="5"
              y2="20"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="5"
              y1="10"
              x2="10"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "┐" && (
          <>
            <line
              x1="5"
              y1="10"
              x2="5"
              y2="20"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="0"
              y1="10"
              x2="5"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "┘" && (
          <>
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="0"
              y1="10"
              x2="5"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "┬" && (
          <>
            <line
              x1="0"
              y1="10"
              x2="10"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="5"
              y1="10"
              x2="5"
              y2="20"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "┴" && (
          <>
            <line
              x1="0"
              y1="10"
              x2="10"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        {ch === "┼" && (
          <>
            <line
              x1="0"
              y1="10"
              x2="10"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="5"
              y1="0"
              x2="5"
              y2="20"
              stroke="currentColor"
              strokeWidth="1.15"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>
    </span>
  );
}

function BoxDrawingCode({ code }: { code: string }) {
  const lines = code.split("\n");

  return (
    <div
      role="code"
      className="flex flex-col font-mono text-[13.5px] leading-[22px] whitespace-pre text-text-secondary"
    >
      {lines.map((line, rowIdx) => {
        // Split inline trailing `# comment` so comments render softly muted
        const commentIdx = line.indexOf(" # ");
        const mainPart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
        const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : "";

        const segments: Array<{ kind: "glyph" | "text"; value: string }> = [];
        let buf = "";
        for (const ch of mainPart) {
          if (BOX_GLYPHS.has(ch)) {
            if (buf) {
              segments.push({ kind: "text", value: buf });
              buf = "";
            }
            segments.push({ kind: "glyph", value: ch });
          } else {
            buf += ch;
          }
        }
        if (buf) segments.push({ kind: "text", value: buf });

        return (
          <div key={rowIdx} className="flex h-[22px] items-center whitespace-pre">
            {segments.map((seg, segIdx) =>
              seg.kind === "glyph" ? (
                <BoxGlyph key={segIdx} ch={seg.value} />
              ) : (
                <span key={segIdx} className="text-text-primary">
                  {seg.value}
                </span>
              ),
            )}
            {commentPart && (
              <span className="text-neutral-500">{commentPart}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * 1:1 BoardUI CommandBlock / CodeFileBlock visual geometry:
 * - Capped at `max-w-[820px]` so collapsing sidebars expands prose cleanly
 *   without stretching code boxes into awkward wide strips.
 */
export function CodeBlock({
  code,
  lang = "text",
  title,
}: {
  code: string;
  lang?: string;
  title?: string;
}) {
  const trimmed = code.replace(/\n$/, "");
  const isSingleLineCommand =
    !title &&
    !trimmed.includes("\n") &&
    ["bash", "sh", "shell", "zsh"].includes(lang.toLowerCase());

  if (isSingleLineCommand) {
    return (
      <div className="my-4 flex w-full max-w-[760px] flex-col gap-0 rounded-2xl bg-background-secondary-default p-1">
        <div className="p-1">
          <div className="docs-code-surface flex h-14 items-center justify-between gap-3 overflow-x-auto rounded-xl bg-docs-code-background px-5 py-3">
            <CliCommandLine command={trimmed} />
            <CodeCopyButton code={trimmed} />
          </div>
        </div>
      </div>
    );
  }

  const hasBoxDrawing = /[├└│─┌┐┘┬┴┼]/.test(trimmed);

  return (
    <div className="my-4 flex w-full max-w-[820px] flex-col gap-0 rounded-2xl bg-background-secondary-default p-1">
      <div className="flex items-center justify-between py-0.5 ps-2">
        <p className="truncate font-mono text-[14px] leading-5 text-text-secondary">
          {title ?? (lang || "code")}
        </p>
        <div className="pe-1">
          <CodeCopyButton code={trimmed} />
        </div>
      </div>

      <div className="p-1">
        <div className="docs-code-surface docs-scrollbar max-h-[420px] overflow-auto rounded-xl bg-docs-code-background px-5 py-3">
          {hasBoxDrawing ? (
            <BoxDrawingCode code={trimmed} />
          ) : (
            <PrismCode code={trimmed} language={lang} />
          )}
        </div>
      </div>
    </div>
  );
}
