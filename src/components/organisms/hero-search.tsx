import { useTranslations } from 'next-intl';
import type { FormEvent } from 'react';

import { Button } from '@/components/atoms/button';
import { Skeleton } from '@/components/atoms/skeleton';
import {
    LocationField,
    type LocationFieldProps,
} from '@/components/molecules/location-field';
import { track } from '@/lib/analytics';

export interface HeroSearchProps {
    /** Where the form goes without JavaScript: /{locale}/find/organizations, which redirects to the city's path. */
    action: string;
    location: Omit<LocationFieldProps, 'chevron' | 'error' | 'hint'>;
    /** With JavaScript: go to /find/organizations on the chosen city. */
    onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * The homepage banner's search: the city, then "Find organizations", which
 * opens /find/organizations on it. With no city, /find/organizations opens on
 * the visitor's starting city. A frosted panel right under the banner's
 * paragraph (the banner puts it in the dark theme), only as wide as what's in
 * it, so it reads as part of the headline. On phones the two stack.
 */
export function HeroSearch({ action, location, onSubmit }: HeroSearchProps) {
    const t = useTranslations('Home.search');
    return (
        <form
            role="search"
            aria-label={t('label')}
            action={action}
            method="get"
            onSubmit={onSubmit}
            className="flex w-full flex-col gap-3 rounded-xl border border-white/15 bg-black/45 p-4 backdrop-blur-md sm:w-auto sm:flex-row sm:items-start"
        >
            <div className="flex flex-col sm:w-80">
                {/* Only the GeoNames credit: the label and button say what the city does. No icons, by the user's call. */}
                <LocationField {...location} hint={null} chevron={false} />
            </div>
            <div className="flex flex-col gap-2 sm:shrink-0">
                {/* Lines the button up with the city box under its label. */}
                <span
                    aria-hidden
                    className="hidden text-sm leading-snug select-none sm:invisible sm:block"
                >
                    &nbsp;
                </span>
                <Button
                    type="submit"
                    {...track('browse-organizations', { from: 'hero' })}
                >
                    {t('submit')}
                </Button>
            </div>
        </form>
    );
}

/** While the session (and so the profile's city) is checked: a block the same size. */
export function HeroSearchPlaceholder() {
    return (
        <Skeleton
            aria-hidden
            className="h-44 w-full rounded-xl bg-white/15 sm:h-28 sm:w-[32rem]"
        />
    );
}
