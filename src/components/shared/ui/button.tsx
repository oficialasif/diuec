import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'ghost' | 'outline' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[14px] text-sm font-medium transition-[transform,box-shadow,background-color,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF]/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
          {
            'clay-btn-primary text-white': variant === 'default',
            'bg-transparent text-[#52526B] hover:bg-[#ECEAF4]/80 hover:text-[#181826]': variant === 'ghost',
            'clay-btn-secondary text-[#2D2D42]': variant === 'outline',
            'bg-[#DC2626] text-white shadow-[0_8px_18px_-6px_rgba(220,38,38,0.4)] hover:brightness-105': variant === 'destructive',
            'h-10 py-2 px-5': size === 'default',
            'h-8 px-3.5 text-xs rounded-[12px]': size === 'sm',
            'h-11 px-7 text-base rounded-[16px]': size === 'lg',
            'h-10 w-10 p-0': size === 'icon',
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
