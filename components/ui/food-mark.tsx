import * as React from "react";
import { cn } from "@/lib/utils";

interface FoodMarkProps {
  isVeg: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Standard Indian FSSAI Veg / Non-Veg Indicator Symbol.
 * Green square with dot for Vegetarian.
 * Red square with triangle for Non-Vegetarian.
 */
export function FoodMark({ isVeg, className, size = "md" }: FoodMarkProps) {
  const sizeStyles = {
    sm: "w-3.5 h-3.5 border-[1.5px]",
    md: "w-4 h-4 border-[1.5px]",
    lg: "w-5 h-5 border-2",
  };

  const dotSize = {
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-2.5 h-2.5",
  };

  if (isVeg) {
    return (
      <span
        title="Vegetarian"
        aria-label="Vegetarian"
        className={cn(
          "inline-flex items-center justify-center rounded-[3px] border-success bg-white shrink-0",
          sizeStyles[size],
          className
        )}
      >
        <span className={cn("rounded-full bg-success", dotSize[size])} />
      </span>
    );
  }

  return (
    <span
      title="Non-Vegetarian"
      aria-label="Non-Vegetarian"
      className={cn(
        "inline-flex items-center justify-center rounded-[3px] border-danger bg-white shrink-0",
        sizeStyles[size],
        className
      )}
    >
      <span
        className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-danger"
      />
    </span>
  );
}
