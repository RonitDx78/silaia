import { cn } from "@/lib/utils";
import type { OrderStage } from "@/lib/data";
import { STAGE_LABELS } from "@/lib/data";

export function StageBadge({ stage, className }: { stage: OrderStage; className?: string }) {
  return (
    <span className={cn("stage-" + stage, "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold", className)}>
      {STAGE_LABELS[stage]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: "normal" | "urgent" | "vip" }) {
  const styles = {
    normal: "bg-gray-100 text-gray-600",
    urgent: "bg-orange-50 text-orange-600",
    vip:    "bg-yellow-50 text-yellow-700",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold", styles[priority])}>
      {priority.toUpperCase()}
    </span>
  );
}
