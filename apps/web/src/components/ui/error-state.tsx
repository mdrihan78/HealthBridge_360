import * as React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  description = "An error occurred while loading this data. Please try again.",
  retryLabel = "Try again",
  onRetry,
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center animate-in fade-in-50",
        className
      )}
      {...props}
    >
      <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive mb-4">
        <AlertCircle className="size-7" />
      </div>
      <h3 className="text-base md:text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      {onRetry && (
        <Button
          variant="outline"
          onClick={onRetry}
          className="mt-5 gap-2 border-destructive/30 hover:bg-destructive/10 text-destructive"
        >
          <RefreshCw className="size-4" />
          <span>{retryLabel}</span>
        </Button>
      )}
    </div>
  );
}
