import { cn } from "@/utils/cn";
import { AlertTriangle, CheckCircle, Info, XCircle } from "lucide-react";
import { ReactNode } from "react";

type MessageType = "info" | "success" | "warning" | "error";

interface CenteredMessageProps {
  title?: string;
  message: string;
  type?: MessageType;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function CenteredMessage({
  title,
  message,
  type = "info",
  icon,
  action,
  className,
}: CenteredMessageProps) {
  const getIcon = () => {
    if (icon) return icon;

    switch (type) {
      case "success":
        return <CheckCircle className="h-12 w-12 text-green-500" />;
      case "warning":
        return <AlertTriangle className="h-12 w-12 text-amber-500" />;
      case "error":
        return <XCircle className="h-12 w-12 text-destructive" />;
      case "info":
      default:
        return <Info className="h-12 w-12 text-blue-500" />;
    }
  };

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center p-8 text-center",
        className,
      )}
    >
      <div className="rounded-lg border bg-card p-8 shadow-sm">
        <div className="mx-auto flex justify-center">{getIcon()}</div>
        {title && <h2 className="mt-4 text-xl font-semibold">{title}</h2>}
        <p className="mt-2 text-muted-foreground">{message}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}
