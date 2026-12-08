"use client";

import { useState } from "react";
import {
  RiArrowLeftSLine,
  RiCheckLine,
  RiPaletteLine,
  RiRestartLine,
} from "@remixicon/react";
import {
  ACCENT_HUES,
  ACCENT_HUE_LABELS,
  ACCENT_PRESETS,
  DEFAULT_ACCENT_HUE,
  applyAccentSelection,
  formatAccentCss,
  hexToOklch,
  useAccentSelection,
  type AccentHue,
} from "@/lib/accent";
import {
  Dropdown,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { ThemeToggle } from "@/components/docs/theme-toggle";
import { cx } from "@/utils/cx";

/** Gloss highlight layers matching boardui.com GlossSwatch */
function GlossOverlay() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-linear-to-b from-white/0 to-white/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[3%] left-[12%] h-[36%] w-[76%] rounded-full bg-linear-to-b from-white/55 to-white/0 blur-[0.5px]"
      />
    </>
  );
}

function ActiveRing() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-[3px] rounded-full ring-2 ring-text-primary/80"
    />
  );
}

function GlossSwatch({
  hue,
  active,
}: {
  hue: AccentHue;
  active: boolean;
}) {
  const ramp = ACCENT_PRESETS[hue];
  return (
    <button
      type="button"
      aria-label={`切换到${ACCENT_HUE_LABELS[hue]}`}
      aria-pressed={active}
      title={ACCENT_HUE_LABELS[hue]}
      onClick={() => applyAccentSelection({ kind: "preset", hue })}
      className="relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full shadow-xs transition-transform duration-150 hover:scale-110 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      style={{
        background: `linear-gradient(180deg, ${ramp[400]} 0%, ${ramp[600]} 100%)`,
      }}
    >
      <GlossOverlay />
      {active && <ActiveRing />}
    </button>
  );
}

/**
 * 1:1 BoardUI bottom-right floating dock:
 * - Top `size-10` circular Accent Color Picker with 17 OKLCH glossy presets,
 *   custom HEX generator, Reset, and Copy theme CSS.
 * - Bottom `size-9` circular ThemeToggle with 820ms blurred-circle View Transition.
 */
export function FloatingThemeDock() {
  const selection = useAccentSelection();
  const [view, setView] = useState<"grid" | "custom">("grid");
  const [customHex, setCustomHex] = useState("#6366f1");
  const [copiedCss, setCopiedCss] = useState(false);

  const activeHue: AccentHue | null =
    selection?.kind === "preset"
      ? selection.hue
      : selection === null
        ? DEFAULT_ACCENT_HUE
        : null;
  const isCustom = selection?.kind === "custom";

  const applyCustomHex = (raw: string) => {
    setCustomHex(raw);
    const normalized = raw.startsWith("#") ? raw : `#${raw}`;
    if (hexToOklch(normalized)) {
      applyAccentSelection({ kind: "custom", hex: normalized.toLowerCase() });
    }
  };

  const handleCopyCss = async () => {
    const css = formatAccentCss(selection);
    try {
      await navigator.clipboard.writeText(css);
      setCopiedCss(true);
      window.setTimeout(() => setCopiedCss(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="fixed end-4 bottom-4 z-[60] flex flex-col items-center gap-2 sm:end-6 sm:bottom-6">
      <Dropdown
        onOpenChange={(open) => {
          if (!open) setView("grid");
          if (open && selection?.kind === "custom") {
            setCustomHex(selection.hex);
          }
        }}
      >
        <DropdownTrigger
          aria-label="主题强调色"
          className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-secondary shadow-dropdown backdrop-blur-sm button-press-motion transition-colors duration-150 hover:bg-background-primary-hover hover:text-foreground-icon-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <span className="relative flex items-center justify-center">
            <RiPaletteLine className="size-5" aria-hidden="true" />
            <span className="absolute -end-1 -bottom-1 size-2.5 rounded-full bg-accent-500 ring-2 ring-background-primary-default" />
          </span>
        </DropdownTrigger>

        <DropdownPopover
          aria-label="主题强调色设置"
          placement="top end"
          className="w-[248px] rounded-3xl p-2.5"
        >
          {view === "grid" ? (
            <>
              <div className="flex items-center justify-between px-1 pb-2">
                <span className="text-caption-1-medium text-text-secondary">
                  主题强调色
                </span>
                <button
                  type="button"
                  onClick={() => applyAccentSelection(null)}
                  className="flex cursor-pointer items-center gap-1 rounded-md px-1 py-0.5 text-caption-1-medium text-text-tertiary transition-colors hover:text-text-primary"
                >
                  <RiRestartLine className="size-3" aria-hidden="true" />
                  重置
                </button>
              </div>

              <div className="grid grid-cols-6 gap-1.5 px-1">
                {ACCENT_HUES.map((hue) => (
                  <GlossSwatch
                    key={hue}
                    hue={hue}
                    active={hue === activeHue}
                  />
                ))}

                {/* 18th slot: Rainbow custom color button */}
                <button
                  type="button"
                  aria-label="自定义强调色"
                  title="自定义颜色"
                  onClick={() => setView("custom")}
                  className="relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full shadow-xs transition-transform duration-150 hover:scale-110 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  style={{
                    background:
                      "conic-gradient(from 0deg, #ff4d4f, #ffa940, #fadb14, #52c41a, #13c2c2, #1677ff, #722ed1, #eb2f96, #ff4d4f)",
                  }}
                >
                  <GlossOverlay />
                  {isCustom && <ActiveRing />}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between pb-2">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  className="-ms-1 flex cursor-pointer items-center gap-0.5 rounded-md py-0.5 pe-1.5 ps-0.5 text-caption-1-medium text-text-tertiary transition-colors hover:text-text-primary"
                >
                  <RiArrowLeftSLine className="size-4" aria-hidden="true" />
                  自定义颜色
                </button>
                <button
                  type="button"
                  onClick={() => applyAccentSelection(null)}
                  className="flex cursor-pointer items-center gap-1 rounded-md px-1 py-0.5 text-caption-1-medium text-text-tertiary transition-colors hover:text-text-primary"
                >
                  <RiRestartLine className="size-3" aria-hidden="true" />
                  重置
                </button>
              </div>

              <div className="flex flex-col gap-2.5 px-0.5">
                <div className="flex items-center gap-2">
                  <label className="relative flex size-8 shrink-0 cursor-pointer overflow-hidden rounded-2lg border border-border-button-default shadow-xs">
                    <input
                      type="color"
                      aria-label="选择自定义颜色"
                      value={
                        /^#[0-9a-f]{6}$/i.test(customHex)
                          ? customHex
                          : "#2b7fff"
                      }
                      onChange={(e) => applyCustomHex(e.target.value)}
                      className="absolute -inset-2 size-12 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                  <input
                    type="text"
                    aria-label="输入十六进制色值"
                    value={customHex}
                    onChange={(e) => applyCustomHex(e.target.value)}
                    placeholder="#2b7fff"
                    className="h-8 w-full min-w-0 rounded-2lg bg-background-tertiary-default px-2.5 font-mono text-[13px] text-text-primary outline-none ring-inset focus:ring-2 focus:ring-border-button-active"
                  />
                </div>
                <div className="flex gap-1">
                  {[100, 300, 500, 600, 700].map((stop) => (
                    <span
                      key={stop}
                      className="h-4 flex-1 rounded-sm"
                      style={{
                        backgroundColor: `var(--color-accent-${stop})`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={handleCopyCss}
            className={cx(
              "mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2lg border border-border-button-default px-2 py-1.5 text-caption-1-medium text-text-secondary button-press-motion transition-colors hover:bg-background-primary-hover hover:text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            )}
          >
            {copiedCss ? (
              <>
                <RiCheckLine className="size-3.5 text-text-primary" />
                已复制主题 CSS
              </>
            ) : (
              "复制主题 CSS"
            )}
          </button>
        </DropdownPopover>
      </Dropdown>

      {/* Bottom circular Theme Toggle matching boardui.com */}
      <ThemeToggle className="size-9 rounded-full border border-border-button-default bg-background-primary-default shadow-dropdown backdrop-blur-sm button-press-motion hover:bg-background-primary-hover" />
    </div>
  );
}
