import {
    ArrowRightIcon,
    BookOpenIcon,
    CalendarDaysIcon,
    ClipboardListIcon,
    UsersIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import foodServe from '@/assets/food-serve.jpg';
import { Button } from '@/components/atoms/button';
import { Definition } from '@/components/molecules/definition';
import { FOCUS_AREA_ICONS } from '@/components/molecules/focus-area-icons';
import { CallToAction } from '@/components/organisms/call-to-action';
import { ExplainerSection } from '@/components/organisms/explainer-section';
import { FeatureGrid } from '@/components/organisms/feature-grid';
import { FocusAreaGuide } from '@/components/organisms/focus-area-guide';
import { HeroBanner } from '@/components/organisms/hero-banner';
import { Link } from '@/i18n/navigation';
import { focusAreaHref } from '@/lib/organizations/directory';
import {
    describedFocusAreas,
    FEATURED_FOCUS_AREAS,
} from '@/lib/organizations/options';
import { definitionPath } from '@/lib/paths';

const features = [
    { id: 'organizations', icon: UsersIcon },
    { id: 'requests', icon: ClipboardListIcon },
    { id: 'library', icon: BookOpenIcon },
    { id: 'planning', icon: CalendarDaysIcon },
] as const;

/** The "What is mutual aid?" points, in order. */
const mutualAidPoints = ['everyone', 'members', 'local'] as const;

export interface HomePageProps {
    /** The banner's search (<HeroSearch>). The app streams it in, filled with the profile's city. */
    heroSearch?: ReactNode;
    /** The closing "Ready to organize?" band; the app leaves it out for signed-in users. */
    join?: ReactNode;
}

/** The public landing page. Static, except the session-dependent slots. */
export function HomePage({
    heroSearch,
    join = <HomeJoinBand />,
}: HomePageProps) {
    const t = useTranslations('Home');
    const tOrg = useTranslations('Organizations');
    // Words marked in the copy (first use on the page only). Each language
    // tags its own words in messages/*.json. "Mutual aid" isn't marked: the
    // section right under the banner explains it and links to its page.
    const focusAreas = describedFocusAreas();
    const words = {
        toolLibrary: (text: ReactNode) => (
            <Definition slug="tool-library">{text}</Definition>
        ),
        community: (text: ReactNode) => (
            <Definition slug="community">{text}</Definition>
        ),
        org: (text: ReactNode) => (
            <Definition slug="organization">{text}</Definition>
        ),
    };

    return (
        <>
            <HeroBanner
                image={foodServe}
                imageAlt={t('banner.imageAlt')}
                title={t('banner.title')}
                subtitle={t.rich('banner.subtitle', words)}
                action={heroSearch}
            />
            <ExplainerSection
                title={t('whatIs.title')}
                intro={t('whatIs.body')}
                points={mutualAidPoints.map((id) => ({
                    id,
                    title: t(`whatIs.points.${id}.title`),
                    body: t(`whatIs.points.${id}.body`),
                }))}
                action={
                    <Link
                        href={definitionPath('mutual-aid')}
                        className="inline-flex w-fit items-center gap-2 rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        {t('whatIs.readMore')}
                        <ArrowRightIcon aria-hidden className="size-4" />
                    </Link>
                }
            />
            {/* Links have no city: /find/organizations sends visitors to their
                starting city with the filter kept, so this page stays static. */}
            <FocusAreaGuide
                title={t('focusAreas.title')}
                intro={t('focusAreas.intro')}
                shown={FEATURED_FOCUS_AREAS}
                showAllLabel={t('focusAreas.showAll', {
                    count: focusAreas.length,
                })}
                showFewerLabel={t('focusAreas.showFewer')}
                areas={focusAreas.map((area) => {
                    const label = tOrg(`focusAreas.${area}`);
                    const Icon = FOCUS_AREA_ICONS[area];
                    return {
                        area,
                        label,
                        description: tOrg(`focusAreaDescriptions.${area}`),
                        href: focusAreaHref(area),
                        linkLabel: t('focusAreas.find', { area: label }),
                        icon: Icon && <Icon />,
                    };
                })}
            />
            <FeatureGrid
                title={t('about.title')}
                intro={t.rich('about.body', words)}
                note={t('about.languages')}
                features={features.map(({ id, icon }) => ({
                    id,
                    icon,
                    title: t(`features.${id}.title`),
                    description: t(`features.${id}.body`),
                }))}
                footnote={t('earlyDays')}
            />
            {join}
        </>
    );
}

/** "Ready to organize?" with a Create account button. For signed-out visitors. */
export function HomeJoinBand() {
    const t = useTranslations('Home');
    return (
        <CallToAction
            title={t('join.title')}
            description={t('join.body')}
            action={
                <Button asChild size="lg">
                    <Link href="/sign-up">{t('cta')}</Link>
                </Button>
            }
        />
    );
}
