'use client';

import { useLocale } from 'next-intl';

import { HeroSearch } from '@/components/organisms/hero-search';
import { useLocationPicker } from '@/hooks/use-location-picker';
import { useRouter } from '@/i18n/navigation';
import { DEFAULT_PLACE, homeSearchHref } from '@/lib/organizations/directory';
import { findPath } from '@/lib/paths';
import type { PlaceOption } from '@/lib/places/types';

/**
 * Wires the homepage search: the city box starts on the profile's city, or
 * San Francisco, and "Find organizations" opens /find/organizations on the
 * chosen city, or the starting city when none is chosen.
 */
export function HomeSearchContainer({
    startingCity,
}: {
    /** The profile's city, or San Francisco (DEFAULT_PLACE). */
    startingCity: PlaceOption;
}) {
    const locale = useLocale();
    const router = useRouter();
    const location = useLocationPicker({ locale, selected: startingCity });

    return (
        <HeroSearch
            action={`/${locale}${findPath('organizations')}`}
            location={location}
            onSubmit={(event) => {
                event.preventDefault();
                router.push(
                    homeSearchHref({
                        place: location.selected && {
                            ...location.selected,
                            country: location.country,
                        },
                        startingSlug: startingCity.slug ?? DEFAULT_PLACE.slug,
                    })
                );
            }}
        />
    );
}
