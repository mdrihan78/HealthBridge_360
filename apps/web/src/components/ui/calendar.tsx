"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CalendarProps {
  selected?: Date;
  onSelect?: (date: Date) => void;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
}

export function Calendar({
  selected,
  onSelect,
  className,
  minDate,
  maxDate,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(
    selected || new Date()
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const days = [];
  for (let i = 0; i < firstDayIndex; i++) {
    days.push(<div key={`empty-${i}`} className="size-9" />);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const isSelected =
      selected &&
      selected.getDate() === d &&
      selected.getMonth() === month &&
      selected.getFullYear() === year;

    const isToday =
      new Date().getDate() === d &&
      new Date().getMonth() === month &&
      new Date().getFullYear() === year;

    const isDisabled =
      (minDate && date < minDate) || (maxDate && date > maxDate);

    days.push(
      <button
        key={`day-${d}`}
        type="button"
        disabled={isDisabled}
        onClick={() => onSelect?.(date)}
        className={cn(
          "size-9 rounded-lg text-sm font-medium transition-colors flex items-center justify-center cursor-pointer",
          isSelected
            ? "bg-primary text-primary-foreground font-semibold"
            : "hover:bg-muted text-foreground",
          isToday && !isSelected && "border border-primary text-primary",
          isDisabled && "opacity-30 cursor-not-allowed hover:bg-transparent"
        )}
      >
        {d}
      </button>
    );
  }

  return (
    <div className={cn("p-3 rounded-2xl bg-card border border-border w-fit", className)}>
      <div className="flex items-center justify-between pb-3">
        <h4 className="text-sm font-semibold">
          {monthNames[month]} {year}
        </h4>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="size-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="size-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground mb-1">
        <span>Su</span>
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span>Sa</span>
      </div>
      <div className="grid grid-cols-7 gap-1">{days}</div>
    </div>
  );
}
