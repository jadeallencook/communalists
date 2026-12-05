import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslations } from 'next-intl';

import { FOCUS_AREA_ICONS } from '@/components/molecules/focus-area-icons';
import { focusAreaHref } from '@/lib/organizations/directory';
import {
    describedFocusAreas,
    FEATURED_FOCUS_AREAS,
} from '@/lib/organizations/options';

import { FocusAreaGuide } from './focus-area-guide';

/** Builds the section from the real copy, in the story's language. */
function FromMessages({
    icons = true,
    expanded = false,
}: {
    icons?: boolean;
    expanded?: boolean;
}) {
    const t = useTranslations('Home.focusAreas');
    const tOrg = useTranslations('Organizations');
    const areas = describedFocusAreas();
    return (
        <FocusAreaGuide
            key={String(expanded)}
            title={t('title')}
            intro={t('intro')}
            shown={FEATURED_FOCUS_AREAS}
            defaultExpanded={expanded}
            showAllLabel={t('showAll', { count: areas.length })}
            showFewerLabel={t('showFewer')}
            areas={areas.map((area) => {
                const label = tOrg(`focusAreas.${area}`);
                const Icon = icons ? FOCUS_AREA_ICONS[area] : undefined;
                return {
                    area,
                    label,
                    description: tOrg(`focusAreaDescriptions.${area}`),
                    href: focusAreaHref(area),
                    linkLabel: t('find', { area: label }),
                    icon: Icon && <Icon />,
                };
            })}
        />
    );
}

const meta = {
    title: 'Components/Organisms/FocusAreaGuide',
    component: FromMessages,
    parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FromMessages>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The homepage's default: the eight most common, then Show all. */
export const Folded: Story = {};

/** After Show all: every focus area except Other. */
export const Expanded: Story = { args: { expanded: true } };

/** If the icons don't earn their place, the cards still read well. */
export const WithoutIcons: Story = { args: { icons: false } };

export const WithoutIconsExpanded: Story = {
    args: { icons: false, expanded: true },
};

/** Vietnamese runs longest: labels and links must wrap cleanly. */
export const LongTranslations: Story = {
    args: { expanded: true },
    globals: { locale: 'vi' },
};

/** Spanish link text is long too ("Ver organizaciones de Ayuda en desastres"). */
export const Spanish: Story = {
    args: { expanded: true },
    globals: { locale: 'es' },
};
