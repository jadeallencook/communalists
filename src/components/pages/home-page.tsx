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
import { HeroActions } from '@/components/molecules/hero-actions';
import { CallToAction } from '@/components/organisms/call-to-action';
import { ExplainerSection } from '@/components/organisms/explainer-section';
import { FeatureGrid } from '@/components/organisms/feature-grid';
import { HeroBanner } from '@/components/organisms/hero-banner';
import { Link } from '@/i18n/navigation';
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
    /** The banner's buttons. The app streams in <HeroActions> for the visitor's session. */
    heroActions?: ReactNode;
    /** The closing "Ready to organize?" band; the app leaves it out for signed-in users. */
    join?: ReactNode;
}

/** The public landing page. Static, except the session-dependent slots. */
export function HomePage({
    heroActions = <HeroActions signedIn={false} />,
    join = <HomeJoinBand />,
}: HomePageProps) {
    const t = useTranslations('Home');
    // Words marked in the copy (first use on the page only). Each language
    // tags its own words in messages/*.json. "Mutual aid" isn't marked: the
    // section right under the banner explains it and links to its page.
    const words = {
        network: (text: ReactNode) => (
            <Definition slug="mutual-aid-network">{text}</Definition>
        ),
        toolLibrary: (text: ReactNode) => (
            <Definition slug="tool-library">{text}</Definition>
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
                action={heroActions}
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
