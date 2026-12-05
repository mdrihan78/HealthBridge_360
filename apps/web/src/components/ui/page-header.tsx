import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  backHref,
  backLabel = "Back",
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 pb-6 pt-2 md:flex-row md:items-center md:justify-between",
        className
      )}
      {...props}
    >
      <div className="space-y-1">
        {backHref && (
          <div className="mb-2">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="-ml-2 h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <Link href={backHref}>
                <ArrowLeft className="size-3.5" />
                <span>{backLabel}</span>
              </Link>
            </Button>
          </div>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2 pt-2 md:pt-0">
          {actions}
        </div>
      )}
    </div>
  );
}
