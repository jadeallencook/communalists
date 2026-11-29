import type { ReactNode } from 'react';

export interface ExplainerPoint {
    id: string;
    /** A few words, shown in bold before the sentence. */
    title: string;
    body: string;
}

export interface ExplainerSectionProps {
    title: string;
    /** Text, or rich text (for example with marked words). */
    intro: ReactNode;
    points: ExplainerPoint[];
    /** Usually a "Read more" link. */
    action?: ReactNode;
}

/** A heading, a short paragraph and a list of points that explain one idea in plain words. */
export function ExplainerSection({
    title,
    intro,
    points,
    action,
}: ExplainerSectionProps) {
    return (
        <section className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-20">
            <div className="flex max-w-3xl flex-col gap-4">
                <h2 className="font-heading text-3xl font-semibold tracking-tight">
                    {title}
                </h2>
                <p className="text-lg text-pretty text-muted-foreground">
                    {intro}
                </p>
            </div>
            <ul className="grid gap-6 md:grid-cols-3">
                {points.map(({ id, title: point, body }) => (
                    <li
                        key={id}
                        className="flex flex-col gap-1 border-l-4 border-primary pl-4"
                    >
                        <strong className="font-semibold">{point}</strong>
                        <span className="text-pretty text-muted-foreground">
                            {body}
                        </span>
                    </li>
                ))}
            </ul>
            {action}
        </section>
    );
}
