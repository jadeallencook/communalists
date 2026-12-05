import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import { MakeUnclaimedDialog } from './make-unclaimed-dialog';

const meta = {
    title: 'Components/Organisms/Make Unclaimed Dialog',
    component: MakeUnclaimedDialog,
    args: {
        orgId: 'org1',
        name: 'South Bay Mutual Aid',
        handle: 'sbma',
        locale: 'en',
        formAction: fn(),
    },
} satisfies Meta<typeof MakeUnclaimedDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The button; it opens a confirmation before anything changes. */
export const Default: Story = {};
