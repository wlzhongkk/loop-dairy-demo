import type { ReactNode } from "react";

export function PhoneFrame({
  children,
  variant = "smartphone",
  label,
}: {
  children: ReactNode;
  variant?: "smartphone" | "feature-phone";
  label: string;
}) {
  return (
    <div className={`phone-frame phone-frame--${variant}`} aria-label={label}>
      <div className="phone-frame__speaker" />
      <div className="phone-frame__screen">{children}</div>
      <div className="phone-frame__home" />
    </div>
  );
}
