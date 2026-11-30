"use client";

import {
  Button,
  Drawer,
  type DrawerSize,
} from "@blueprintjs/core";
import { XIcon } from "lucide-react";
import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { i18n } from "@/lib/i18n";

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
  showCloseButton = true,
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
      isCloseButtonShown={false}
      className={cn(
        variant === "inset" && "sm:m-4 sm:rounded-2xl",
        className,
      )}
    >
      {children}
      {showCloseButton && (
        <Button
          size="small"
          variant="outlined"
          aria-label={i18n.t("common:actions.close")}
          onClick={() => onOpenChange(false)}
          className="absolute end-2 top-2"
        >
          <XIcon />
        </Button>
      )}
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