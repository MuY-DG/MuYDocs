import { cx } from "@/utils/cx";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cx("size-6 shrink-0", className)}
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="7"
        className="fill-text-primary"
      />
      <rect
        x="6.5"
        y="7"
        width="5.5"
        height="14"
        rx="2"
        className="fill-background-full"
      />
      <rect
        x="14"
        y="7"
        width="7.5"
        height="6"
        rx="2"
        className="fill-background-full opacity-90"
      />
      <rect
        x="14"
        y="15"
        width="7.5"
        height="6"
        rx="2"
        className="fill-accent-400"
      />
    </svg>
  );
}
