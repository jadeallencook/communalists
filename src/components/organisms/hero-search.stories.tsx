import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import { HeroSearch, HeroSearchPlaceholder } from './hero-search';

const location = {
    countries: [{ code: 'US' as const, name: 'United States' }],
    country: 'US' as const,
    onCountryChange: fn(),
    query: '',
    onQueryChange: fn(),
    options: [],
    selected: null,
    onSelect: fn(),
};

const meta = {
    title: 'Components/Organisms/Hero Search',
    component: HeroSearch,
    args: {
        action: '/en/find/organizations',
        location,
        onSubmit: fn((event) => event.preventDefault()),
    },
    parameters: { layout: 'fullscreen' },
    decorators: [
        (Story) => (
            <div className="dark overflow-hidden bg-neutral-800 py-8 text-foreground">
                <div className="mx-auto max-w-6xl px-4">
                    <Story />
                </div>
            </div>
        ),
    ],
} satisfies Meta<typeof HeroSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No city chosen yet (the app always starts on one: the profile's city or San Francisco). */
export const Empty: Story = {};
/** Signed in with a city: it's filled in. */
export const ProfileCity: Story = {
    args: {
        location: {
            ...location,
            selected: {
                id: '5378538',
                label: 'Oakland, California',
                slug: 'us/ca/oakland',
            },
        },
    },
};
/** While the session is checked: a skeleton the same size. */
export const Loading: Story = { render: () => <HeroSearchPlaceholder /> };
