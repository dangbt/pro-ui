import type { ReactNode } from 'react'
import {
  ProgressList as RAProgressList,
  ProgressListItem as RAProgressListItem,
  ProgressListItemContent,
  type ProgressListProps as RAProgressListProps,
} from 'react-aria-components'
import { Check } from 'lucide-react'
import { cn } from '../lib/cn'

export interface ProgressListItemDef {
  id: string
  title: ReactNode
  description?: ReactNode
}

interface ProgressListProps
  extends Omit<RAProgressListProps<ProgressListItemDef>, 'className' | 'children'> {
  /** Ordered list of step definitions */
  items: ProgressListItemDef[]
  /** Layout direction (default: 'horizontal') */
  direction?: 'horizontal' | 'vertical'
  /** Size preset (default: 'md') */
  size?: 'sm' | 'md'
  className?: string
}

const sizeCfg = {
  sm: { dot: 'w-6 h-6 text-xs', title: 'text-xs', desc: 'text-[11px]' },
  md: { dot: 'w-8 h-8 text-sm', title: 'text-sm', desc: 'text-xs' },
}

export function ProgressList({
  items,
  direction = 'horizontal',
  size = 'md',
  className,
  ...props
}: ProgressListProps) {
  const sz = sizeCfg[size]
  const isHorizontal = direction === 'horizontal'

  return (
    <RAProgressList
      {...props}
      items={items}
      className={cn(
        'flex',
        isHorizontal ? 'flex-row items-start' : 'flex-col',
        className,
      )}
    >
      {item => (
        <RAProgressListItem
          id={item.id}
          className={cn(
            'flex',
            isHorizontal ? 'flex-col items-center flex-1' : 'flex-row items-start',
          )}
        >
          {({ isCurrent, isCompleted, stepNumber }) => {
            const isLast = stepNumber === items.length

            const dot = (
              <div
                className={cn(
                  'shrink-0 flex items-center justify-center rounded-full border-2 font-medium transition-colors',
                  sz.dot,
                  isCompleted
                    ? 'bg-primary border-primary text-white'
                    : isCurrent
                      ? 'bg-surface border-primary text-primary ring-2 ring-primary/20'
                      : 'bg-surface border-border text-fg-disabled',
                )}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                ) : (
                  <span>{stepNumber}</span>
                )}
              </div>
            )

            const label = (
              <div
                className={cn(
                  isHorizontal ? 'text-center mt-2 px-1 w-full' : 'ml-3 pb-6',
                )}
              >
                <p
                  className={cn(
                    'leading-tight',
                    sz.title,
                    isCompleted
                      ? 'text-fg'
                      : isCurrent
                        ? 'text-primary font-semibold'
                        : 'text-fg-disabled',
                  )}
                >
                  {item.title}
                </p>
                {item.description && (
                  <p className={cn('mt-0.5 text-fg-muted', sz.desc)}>
                    {item.description}
                  </p>
                )}
              </div>
            )

            return (
              <ProgressListItemContent
                className={cn(
                  'flex w-full',
                  isHorizontal ? 'flex-col items-center' : 'flex-row items-start',
                )}
              >
                {isHorizontal ? (
                  <>
                    {/* Icon + connector row */}
                    <div className="flex flex-row items-center w-full">
                      <div
                        className={cn(
                          'flex-1 h-0.5',
                          stepNumber === 1 && 'invisible',
                          isCompleted || isCurrent ? 'bg-primary' : 'bg-border',
                        )}
                      />
                      {dot}
                      <div
                        className={cn(
                          'flex-1 h-0.5',
                          isLast && 'invisible',
                          isCompleted ? 'bg-primary' : 'bg-border',
                        )}
                      />
                    </div>
                    {label}
                  </>
                ) : (
                  <>
                    {/* Circle column with vertical connector */}
                    <div className="flex flex-col items-center self-stretch">
                      {dot}
                      {!isLast && (
                        <div
                          className={cn(
                            'w-0.5 flex-1 min-h-[1.5rem] mt-1',
                            isCompleted ? 'bg-primary' : 'bg-border',
                          )}
                        />
                      )}
                    </div>
                    {label}
                  </>
                )}
              </ProgressListItemContent>
            )
          }}
        </RAProgressListItem>
      )}
    </RAProgressList>
  )
}
