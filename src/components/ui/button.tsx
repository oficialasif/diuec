import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] text-sm font-medium transition-[transform,box-shadow,background-color,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "clay-btn-primary text-white",
        destructive:
          "bg-[#DC2626] text-white shadow-[0_8px_18px_-6px_rgba(220,38,38,0.4),inset_0_1px_2px_rgba(255,255,255,0.28)] hover:brightness-105 active:scale-[0.985]",
        outline:
          "clay-btn-secondary text-[#2D2D42]",
        secondary:
          "bg-[#ECEAF4] text-[#2D2D42] shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_2px_6px_-2px_rgba(32,28,64,0.06)] hover:bg-[#E4E1F0]",
        ghost: "text-[#52526B] hover:bg-[#ECEAF4]/80 hover:text-[#181826]",
        link: "text-[#6D4AFF] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-[12px] px-3.5 text-xs",
        lg: "h-11 rounded-[16px] px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
