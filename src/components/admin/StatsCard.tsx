import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
    title: string
    value: number | string
    icon: LucideIcon
    color: 'violet' | 'yellow' | 'blue' | 'green' | 'emerald' | 'orange' | 'red'
    trend?: string
    sparklinePath?: string
}

const colorClasses = {
    violet: 'bg-[#EFEBFD] text-[#6D4AFF]',
    yellow: 'bg-[#FEF9C3] text-[#CA8A04]',
    blue: 'bg-[#EBF5FF] text-[#0284C7]',
    green: 'bg-[#E9F9EF] text-[#16A34A]',
    emerald: 'bg-[#E6FAF3] text-[#059669]',
    orange: 'bg-[#FFF3E8] text-[#EA580C]',
    red: 'bg-[#FEE2E2] text-[#DC2626]',
}

const strokeColors = {
    violet: '#6D4AFF',
    yellow: '#CA8A04',
    blue: '#0284C7',
    green: '#16A34A',
    emerald: '#059669',
    orange: '#EA580C',
    red: '#DC2626',
}

export default function StatsCard({ title, value, icon: Icon, color, trend, sparklinePath }: StatsCardProps) {
    return (
        <div className="clay-card clay-card-interactive p-4 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#5E5E76]">{title}</span>
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", colorClasses[color])}>
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
            </div>
            <div className="flex items-end justify-between gap-2">
                <div>
                    <h3 className="font-display text-2xl font-semibold text-[#181826] tabular-nums tracking-tight leading-none">
                        {value}
                    </h3>
                    {trend && (
                        <span className="text-[11px] font-medium text-[#16A34A] tabular-nums mt-1 block">
                            {trend} <span className="text-[#8C8CA1] font-normal">vs last mo</span>
                        </span>
                    )}
                </div>
                {sparklinePath && (
                    <svg viewBox="0 0 100 28" className="w-16 h-6 shrink-0" aria-hidden="true">
                        <path
                            d={sparklinePath}
                            fill="none"
                            stroke={strokeColors[color]}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                        />
                    </svg>
                )}
            </div>
        </div>
    )
}
