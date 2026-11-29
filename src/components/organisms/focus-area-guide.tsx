'use client';

import { ArrowRightIcon, MinusIcon, PlusIcon } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';

import { Button } from '@/components/atoms/button';
import { Link } from '@/i18n/navigation';
import { track } from '@/lib/analytics';
import type { FocusArea } from '@/lib/organizations/options';

export interface FocusAreaGuideItem {
    area: FocusArea;
    /** The focus area's label, the same one used everywhere. */
    label: string;
    /** One sentence on what a visitor might find. */
    description: string;
    /** /find/organizations filtered by this focus area. */
    href: string;
    /** The link's text, naming where it goes ("Find Clothing organizations"). */
    linkLabel: string;
    /** A decorative icon, or none (Faith has none: no one symbol fits every faith). */
    icon?: ReactNode;
}

export interface FocusAreaGuideProps {
    title: string;
    intro?: ReactNode;
    /** In order, most common first. */
    areas: FocusAreaGuideItem[];
    /** How many show before "Show all". */
    shown: number;
    /** The button's text while folded ("Show all 19"). */
    showAllLabel: string;
    showFewerLabel: string;
    /** Start unfolded (for stories). */
    defaultExpanded?: boolean;
}

/**
 * What each focus area covers: its label, a sentence, and a link to
 * /find/organizations filtered by it. The common ones show first; "Show all"
 * reveals the rest in place and moves focus to the first new one.
 */
export function FocusAreaGuide({
    title,
    intro,
    areas,
    shown,
    showAllLabel,
    showFewerLabel,
    defaultExpanded = false,
}: FocusAreaGuideProps) {
    const [expanded, setExpanded] = useState(defaultExpanded);
    const firstHidden = useRef<HTMLAnchorElement>(null);
    const headingId = useId();
    const listId = useId();
    const extra = areas.length - shown;

    return (
        <section
            aria-labelledby={headingId}
            className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-20"
        >
            <div className="flex max-w-3xl flex-col gap-4">
                <h2
                    id={headingId}
                    className="font-heading text-3xl font-semibold tracking-tight"
                >
                    {title}
                </h2>
                {intro && (
                    <p className="text-lg text-pretty text-muted-foreground">
                        {intro}
                    </p>
                )}
            </div>
            <ul
                id={listId}
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
                {areas.map((item, i) => (
                    <li
                        key={item.area}
                        // Hidden, not removed: the list's count matches what shows.
                        hidden={!expanded && i >= shown}
                        className="flex flex-col gap-3 rounded-xl border bg-card p-6"
                    >
                        <h3 className="flex items-center gap-2 font-heading text-lg font-semibold break-words">
                            {item.icon && (
                                <span
                                    aria-hidden
                                    className="shrink-0 [&_svg]:size-5"
                                >
                                    {item.icon}
                                </span>
                            )}
                            {item.label}
                        </h3>
                        <p className="text-sm text-pretty text-muted-foreground">
                            {item.description}
                        </p>
                        <Link
                            ref={i === shown ? firstHidden : undefined}
                            href={item.href}
                            className="mt-auto inline-flex min-h-6 items-center gap-1 self-start rounded-sm py-1 text-sm font-medium text-primary underline underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            {...track('browse-focus-area', { area: item.area })}
                        >
                            {item.linkLabel}
                            <ArrowRightIcon
                                aria-hidden
                                className="size-4 shrink-0"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
            {extra > 0 && (
                <Button
                    type="button"
                    variant="outline"
                    className="self-start"
                    aria-expanded={expanded}
                    aria-controls={listId}
                    onClick={() => {
                        const next = !expanded;
                        setExpanded(next);
                        // Opening: go to the first new one, not the end of the list.
                        if (next)
                            requestAnimationFrame(() =>
                                firstHidden.current?.focus()
                            );
                    }}
                >
                    {expanded ? (
                        <MinusIcon aria-hidden />
                    ) : (
                        <PlusIcon aria-hidden />
                    )}
                    {expanded ? showFewerLabel : showAllLabel}
                </Button>
            )}
        </section>
    );
}
