import { meterPercent } from "./f1-format";

export function F1Meter({ value }: { value: number | null | undefined }) {
  const percent = meterPercent(value);

  return (
    <div
      aria-hidden="true"
      className="h-2 w-30 overflow-hidden rounded-sm bg-muted"
    >
      <div
        className="h-full bg-primary"
        style={{ width: `${String(percent)}%` }}
      />
    </div>
  );
}
