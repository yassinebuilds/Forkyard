import clsx from "clsx";

const palette = [
  "border-mint/30 bg-mint/10 text-mint",
  "border-sky/30 bg-sky/10 text-sky",
  "border-gold/30 bg-gold/10 text-gold",
  "border-fuchsia-300/30 bg-fuchsia-300/10 text-fuchsia-200",
  "border-rose-300/30 bg-rose-300/10 text-rose-200"
];

export function SkillTag({ label, className }: { label: string; className?: string }) {
  const color = palette[Math.abs(hashCode(label)) % palette.length];

  return (
    <span className={clsx("inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium", color, className)}>
      {label}
    </span>
  );
}

function hashCode(value: string) {
  return value.split("").reduce((hash, char) => char.charCodeAt(0) + ((hash << 5) - hash), 0);
}
