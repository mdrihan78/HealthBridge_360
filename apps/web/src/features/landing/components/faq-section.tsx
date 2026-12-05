"use client";

import * as React from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface FaqSectionProps {
  badge: string;
  title: string;
  items: FaqItem[];
}

export function FaqSection({ badge, title, items }: FaqSectionProps) {
  const [openId, setOpenId] = React.useState<string | null>(items[0]?.id || null);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-border bg-card/20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <Badge variant="teal" className="mb-1">
            <HelpCircle className="size-3.5 mr-1" />
            {badge}
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
        </div>

        <div className="space-y-3.5">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={cn(
                  "rounded-2xl border transition-all duration-200 overflow-hidden",
                  isOpen
                    ? "border-primary/40 bg-card shadow-sm"
                    : "border-border/80 bg-card/60 hover:border-primary/20"
                )}
              >
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-foreground font-semibold text-sm sm:text-base cursor-pointer gap-4 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                >
                  <span className="leading-snug">{item.question}</span>
                  <div
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 bg-primary/10 text-primary"
                    )}
                  >
                    <ChevronDown className="size-4" />
                  </div>
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${item.id}`}
                    role="region"
                    className="px-4 pb-5 pt-1 sm:px-5 text-xs sm:text-sm text-muted-foreground leading-relaxed animate-in fade-in duration-200"
                  >
                    <div className="border-t border-border/60 pt-3">
                      {item.answer}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
