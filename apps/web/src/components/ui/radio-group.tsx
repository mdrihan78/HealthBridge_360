"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface RadioGroupContextValue {
  name: string;
  value?: string;
  onValueChange?: (val: string) => void;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (val: string) => void;
  name?: string;
}

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, value, defaultValue, onValueChange, name, children, ...props }, ref) => {
    const [selected, setSelected] = React.useState(defaultValue || "");
    const generatedName = React.useId();
    const actualName = name || generatedName;
    const actualValue = value !== undefined ? value : selected;

    const handleValueChange = (val: string) => {
      if (value === undefined) setSelected(val);
      onValueChange?.(val);
    };

    return (
      <RadioGroupContext.Provider
        value={{ name: actualName, value: actualValue, onValueChange: handleValueChange }}
      >
        <div ref={ref} role="radiogroup" className={cn("grid gap-2", className)} {...props}>
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  }
);
RadioGroup.displayName = "RadioGroup";

export interface RadioGroupItemProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  value: string;
}

const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className, value, ...props }, ref) => {
    const ctx = React.useContext(RadioGroupContext);
    const checked = ctx?.value === value;

    return (
      <label className="relative inline-flex items-center cursor-pointer select-none">
        <input
          type="radio"
          ref={ref}
          name={ctx?.name}
          value={value}
          checked={checked}
          onChange={() => ctx?.onValueChange?.(value)}
          className="sr-only peer"
          {...props}
        />
        <div
          className={cn(
            "size-5 shrink-0 rounded-full border border-input transition-all flex items-center justify-center bg-card peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-checked:border-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
            className
          )}
        >
          {checked && <div className="size-2.5 rounded-full bg-primary" />}
        </div>
      </label>
    );
  }
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };
