import type { ReactNode } from "react";

export function Metric({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="metric">
      <div className="metric__icon" aria-hidden="true">
        {icon}
      </div>
      <div>
        <span className="metric__label">{label}</span>
        <strong className="metric__value">{value}</strong>
        <span className="metric__detail">{detail}</span>
      </div>
    </div>
  );
}
