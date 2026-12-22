import { useContext, type ReactNode } from 'react'
import {
  Wizard as RAWizard,
  WizardStepList,
  WizardStep,
  WizardPanels,
  WizardPanel,
  WizardStateContext,
  type WizardProps as RAWizardProps,
} from 'react-aria-components'
import { Check } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'

export interface WizardItem {
  id: string
  title: ReactNode
  description?: ReactNode
  content: ReactNode
  disabled?: boolean
}

interface WizardProps extends Omit<RAWizardProps, 'className' | 'children'> {
  /** Ordered list of step definitions */
  items: WizardItem[]
  className?: string
  /** Accessible name for the step list (default: 'Steps') */
  stepListLabel?: string
  /** Show the built-in Back / Next / Finish buttons (default: true) */
  showButtons?: boolean
  /** Label of the Back button (default: 'Back') */
  previousLabel?: ReactNode
  /** Label of the Next button (default: 'Next') */
  nextLabel?: ReactNode
  /** Label of the Finish button shown on the last step (default: 'Finish') */
  finishLabel?: ReactNode
  /** Called when Finish is pressed on the last step that isn't disabled */
  onComplete?: () => void
  /** Keep every panel mounted (hidden) so uncontrolled fields keep their values between steps (default: false) */
  shouldForceMount?: boolean
}

function WizardButtons({
  previousLabel = 'Back',
  nextLabel = 'Next',
  finishLabel = 'Finish',
  onComplete,
  isDisabled,
  lastEnabledIndex,
}: {
  previousLabel?: ReactNode
  nextLabel?: ReactNode
  finishLabel?: ReactNode
  onComplete?: () => void
  isDisabled?: boolean
  lastEnabledIndex: number
}) {
  const state = useContext(WizardStateContext)
  const selectedIndex =
    state?.selectedKey != null ? (state.collection.getItem(state.selectedKey)?.index ?? -1) : -1
  // Trailing disabled steps are unreachable, so Finish belongs on the last enabled one.
  const isLast = selectedIndex >= 0 && selectedIndex >= lastEnabledIndex

  return (
    <div className="flex justify-between gap-2 mt-4">
      <Button slot="previous" variant="secondary">
        {previousLabel}
      </Button>
      {isLast ? (
        <Button variant="primary" isDisabled={isDisabled} onPress={onComplete}>
          {finishLabel}
        </Button>
      ) : (
        <Button slot="next" variant="primary">
          {nextLabel}
        </Button>
      )}
    </div>
  )
}

export function Wizard({
  items,
  className,
  stepListLabel = 'Steps',
  showButtons = true,
  previousLabel,
  nextLabel,
  finishLabel,
  onComplete,
  shouldForceMount = false,
  orientation = 'horizontal',
  ...props
}: WizardProps) {
  const isHorizontal = orientation === 'horizontal'
  const disabledKeys = new Set(props.disabledKeys)
  const lastEnabledIndex = items.reduce(
    (last, item, index) => (item.disabled || disabledKeys.has(item.id) ? last : index),
    -1,
  )

  return (
    <RAWizard
      {...props}
      orientation={orientation}
      className={cn(
        'flex gap-4',
        isHorizontal ? 'flex-col' : 'flex-row',
        className,
      )}
    >
      <WizardStepList
        aria-label={stepListLabel}
        className={cn(
          'flex',
          isHorizontal ? 'flex-row items-start' : 'flex-col',
        )}
      >
        {items.map(item => (
          <WizardStep
            key={item.id}
            id={item.id}
            isDisabled={item.disabled}
            className={cn(
              'flex outline-none rounded-[var(--base-radius)]',
              'focus-visible:ring-2 focus-visible:ring-primary',
              isHorizontal ? 'flex-col items-center flex-1' : 'flex-row items-start',
            )}
          >
            {({ isSelected, isCompleted, stepNumber }) => {
              const isLast = stepNumber === items.length

              const dot = (
                <div
                  className={cn(
                    'shrink-0 flex items-center justify-center rounded-full border-2 font-medium transition-colors',
                    'w-8 h-8 text-sm',
                    isCompleted
                      ? 'bg-primary border-primary text-white'
                      : isSelected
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
                      'leading-tight text-sm',
                      isCompleted
                        ? 'text-fg'
                        : isSelected
                          ? 'text-primary font-semibold'
                          : 'text-fg-disabled',
                    )}
                  >
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-fg-muted">
                      {item.description}
                    </p>
                  )}
                </div>
              )

              return isHorizontal ? (
                <>
                  {/* Icon + connector row */}
                  <div className="flex flex-row items-center w-full pointer-events-none">
                    <div
                      className={cn(
                        'flex-1 h-0.5',
                        stepNumber === 1 && 'invisible',
                        isCompleted || isSelected ? 'bg-primary' : 'bg-border',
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
                  <div className="flex flex-col items-center self-stretch pointer-events-none">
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
              )
            }}
          </WizardStep>
        ))}
      </WizardStepList>

      <div className={cn('flex flex-col', isHorizontal ? undefined : 'flex-1 min-w-0')}>
        <WizardPanels className="flex-1 min-w-0">
          {items.map(item => (
            <WizardPanel
              key={item.id}
              id={item.id}
              shouldForceMount={shouldForceMount}
              className="outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[var(--base-radius)] data-[inert]:hidden"
            >
              {item.content}
            </WizardPanel>
          ))}
        </WizardPanels>

        {showButtons && (
          <WizardButtons
            previousLabel={previousLabel}
            nextLabel={nextLabel}
            finishLabel={finishLabel}
            onComplete={onComplete}
            isDisabled={props.isDisabled}
            lastEnabledIndex={lastEnabledIndex}
          />
        )}
      </div>
    </RAWizard>
  )
}
