"use client";

import * as React from "react";
import { ArrowDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
  pullThreshold?: number;
}

export function PullToRefresh({
  onRefresh,
  children,
  className,
  pullThreshold = 65,
}: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = React.useState(0);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const touchStartY = React.useRef(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const hasTriggeredVibration = React.useRef(false);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isRefreshing) return;
    const scrollContainer = containerRef.current;
    // Only allow pull-down if we are scrolled to the very top
    if (scrollContainer && scrollContainer.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
      hasTriggeredVibration.current = false;
    } else {
      touchStartY.current = 0;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartY.current || isRefreshing) return;
    const currentY = e.touches[0].clientY;
    const delta = currentY - touchStartY.current;

    if (delta > 0) {
      // Apply rubber-banding resistance
      const distance = Math.min(delta * 0.45, pullThreshold * 1.5);
      setPullDistance(distance);

      if (distance >= pullThreshold && !hasTriggeredVibration.current) {
        hasTriggeredVibration.current = true;
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(15);
          } catch {
            // Guarded
          }
        }
      }
    }
  };

  const handleTouchEnd = async () => {
    if (!touchStartY.current || isRefreshing) return;
    touchStartY.current = 0;

    if (pullDistance >= pullThreshold) {
      setIsRefreshing(true);
      setPullDistance(pullThreshold);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={cn("relative overflow-y-auto", className)}
    >
      {/* Animated Pull-to-Refresh Indicator */}
      <div
        style={{
          height: `${pullDistance}px`,
          opacity: Math.min(pullDistance / pullThreshold, 1),
        }}
        className="flex items-center justify-center overflow-hidden transition-[height,opacity] duration-150 ease-out"
        aria-hidden="true"
      >
        <div className="flex size-9 items-center justify-center rounded-full bg-card border border-border shadow-md text-primary">
          {isRefreshing ? (
            <Loader2 className="size-4.5 animate-spin" />
          ) : (
            <ArrowDown
              className={cn(
                "size-4.5 transition-transform duration-200",
                pullDistance >= pullThreshold ? "rotate-180 text-primary" : "text-muted-foreground"
              )}
            />
          )}
        </div>
      </div>

      {children}
    </div>
  );
}
