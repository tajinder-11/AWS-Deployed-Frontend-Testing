import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string
  showWordmark?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
        <ShieldCheck className="size-5" aria-hidden="true" />
      </span>
      {showWordmark && (
        <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          Auth<span className="text-indigo-600 dark:text-indigo-400">Base</span>
        </span>
      )}
    </span>
  )
}
