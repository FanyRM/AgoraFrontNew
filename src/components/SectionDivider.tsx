import { Icon } from "@iconify/react"

interface SectionDividerProps {
  icon: string
  text: string
  className?: string
}

export function SectionDivider({ icon, text, className = "" }: SectionDividerProps) {
  return (
    <div className={`flex items-center gap-3 mb-6 ${className}`}>
      <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
      <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-full">
        <Icon icon={icon} className="w-4 h-4 text-slate-500" />
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{text}</span>
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
    </div>
  )
}