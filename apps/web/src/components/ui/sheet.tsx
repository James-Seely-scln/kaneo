"use client";

import {
  Drawer,
  type DrawerSize,
} from "@blueprintjs/core";
import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type SheetContextValue = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheetContext() {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error("Sheet components must be used within <Sheet>");
  return ctx;
}

function Sheet({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <SheetContext.Provider
      value={{
        open: open ?? false,
        onOpenChange: onOpenChange ?? (() => { }),
      }}
    >
      {children}
    </SheetContext.Provider>
  );
}

type Side = "right" | "left" | "top" | "bottom";

function SheetPopup({
  className,
  children,
  side = "right",
  variant = "default",
  size = 900,
}: {
  className?: string;
  children?: ReactNode;
  showCloseButton?: boolean;
  side?: Side;
  variant?: "default" | "inset";
  size?: number | string | DrawerSize;
}) {
  const { open, onOpenChange } = useSheetContext();

  return (
    <Drawer
      isOpen={open}
      onClose={() => onOpenChange(false)}
      position={side}
      size={size}
      className={cn(
        variant === "inset" && "sm:m-4 sm:rounded-2xl",
        className,
      )}
    >
      {children}
    </Drawer>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-2 p-6 max-sm:pb-4", className)}
      data-slot="sheet-header"
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "font-heading font-semibold text-xl leading-none",
        className,
      )}
      data-slot="sheet-title"
      {...props}
    />
  );
}

function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="sheet-description"
      {...props}
    />
  );
}

export {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPopup,
  SheetPopup as SheetContent,
  SheetTitle,
};