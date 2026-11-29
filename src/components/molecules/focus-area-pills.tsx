'use client';

import { MinusIcon, PlusIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

export interface FocusAreaOption {
    value: string;
    /** Already translated, e.g. "Food". */
    label: string;
}

export interface FocusAreaPillsProps {
    /** In the order to show them (broadest and most common first). */
    options: FocusAreaOption[];
    /** How many show before "+ N more". Leave out to show every one. */
    shown?: number;
    /** The chosen key, or null for any focus area. */
    selected: string | null;
    onSelect: (value: string | null) => void;
    /** Field name for the hidden input, so the form submits the choice. */
    name?: string;
    /** Start with every pill shown (for previews). */
    defaultExpanded?: boolean;
    className?: string;
}

const pillClass =
    'inline-flex min-h-8 items-center gap-1 rounded-full border px-3 text-sm whitespace-nowrap transition-colors select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none';

/**
 * Pick one focus area (a "tag") from pills. Clicking a pill picks it,
 * clicking another switches, and clicking the chosen one clears it. Each
 * pill is as wide as its label, and they wrap onto as many lines as the
 * space needs. With `shown`, the first few show and "+ N more" (the last
 * pill) adds the rest; a chosen pill stays visible when they're folded.
 */
export function FocusAreaPills({
    options,
    shown = options.length,
    selected,
    onSelect,
    name = 'focusAreas',
    defaultExpanded = false,
    className,
}: FocusAreaPillsProps) {
    const t = useTranslations('FocusAreaPills');
    const labelId = useId();
    const groupId = useId();
    const [expanded, setExpanded] = useState(defaultExpanded);
    const firstNew = useRef<HTMLButtonElement>(null);
    const extra = Math.max(0, options.length - shown);
    // Folded, the chosen pill stays at the end so the choice is never hidden.
    const visible = expanded
        ? options
        : options.filter((option, i) => i < shown || option.value === selected);
    // The first pill that opening adds, for focus to move to.
    const firstNewValue = options
        .slice(shown)
        .find((option) => option.value !== selected)?.value;

    return (
        <div className={cn('flex min-w-0 flex-col gap-2', className)}>
            <input type="hidden" name={name} value={selected ?? ''} />
            <span
                id={labelId}
                className="text-sm leading-snug font-medium select-none"
            >
                {t('label')}
            </span>
            <div
                id={groupId}
                role="group"
                aria-labelledby={labelId}
                className="flex flex-wrap gap-1.5"
            >
                {visible.map((option) => {
                    const pressed = option.value === selected;
                    return (
                        <button
                            key={option.value}
                            ref={
                                option.value === firstNewValue
                                    ? firstNew
                                    : undefined
                            }
                            type="button"
                            aria-pressed={pressed}
                            onClick={() =>
                                onSelect(pressed ? null : option.value)
                            }
                            className={cn(
                                pillClass,
                                pressed
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-control hover:bg-muted'
                            )}
                        >
                            {option.label}
                        </button>
                    );
                })}
                {extra > 0 && (
                    <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={groupId}
                        onClick={() => {
                            const next = !expanded;
                            setExpanded(next);
                            // Opening: go to the first new pill, not the end of the list.
                            if (next)
                                requestAnimationFrame(() =>
                                    firstNew.current?.focus()
                                );
                        }}
                        className={cn(
                            pillClass,
                            'border-dashed border-control text-muted-foreground hover:text-foreground'
                        )}
                    >
                        {expanded ? (
                            <MinusIcon aria-hidden className="size-3.5" />
                        ) : (
                            <PlusIcon aria-hidden className="size-3.5" />
                        )}
                        {expanded ? t('fewer') : t('more', { count: extra })}
                    </button>
                )}
            </div>
        </div>
    );
}
