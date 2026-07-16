import { Badge } from "@fluentui/react-components";

type StatusColor = "success" | "warning" | "danger" | "informative" | "subtle";

const statusColors: Record<string, StatusColor> = {
  Verified: "success",
  Confirmed: "success",
  Disbursed: "success",
  Repaid: "success",
  Received: "success",
  Synced: "success",
  Pending: "warning",
  "Pending verification": "warning",
  Queued: "warning",
  Draft: "subtle",
  Disputed: "danger",
  Rejected: "danger",
  Suspended: "danger",
  Failed: "danger",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      appearance="tint"
      color={statusColors[status] ?? "informative"}
      size="medium"
    >
      {status}
    </Badge>
  );
}
