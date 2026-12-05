import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import { AccountMenu } from '@/components/molecules/account-menu';
import { SAMPLE_LOGO } from '@/components/molecules/photo-fixtures';
import { MakeUnclaimedDialog } from '@/components/organisms/make-unclaimed-dialog';
import { SiteFooter } from '@/components/organisms/site-footer';
import { SiteHeader } from '@/components/organisms/site-header';

import {
    OrganizationDashboardPage,
    OrganizationDashboardPageLoading,
} from './organization-dashboard-page';

const meta = {
    title: 'Pages/Organization Dashboard',
    component: OrganizationDashboardPage,
    parameters: { layout: 'fullscreen' },
    args: {
        name: 'South Bay Mutual Aid',
        handle: 'sbma',
        photo: SAMPLE_LOGO,
        role: 'owner',
        canEdit: true,
        canManageMembers: true,
        pendingRequests: 2,
        members: {
            people: [
                { uid: 'luis', displayName: 'Luis Hernández', role: 'owner' },
                {
                    uid: 'thanh',
                    displayName: 'Thanh Nguyễn',
                    role: 'moderator',
                },
                { uid: 'rosa', displayName: 'Rosa Martínez', role: 'member' },
                { uid: 'wei', displayName: 'Wei Chen', role: 'member' },
            ],
            total: 4,
            setting: 'members',
        },
    },
    decorators: [
        (Story) => (
            <>
                <SiteHeader
                    account={
                        <AccountMenu
                            name="Ada Lovelace"
                            email="ada@example.com"
                            locale="en"
                            signOutAction={fn()}
                        />
                    }
                />
                <main>
                    <Story />
                </main>
                <SiteFooter />
            </>
        ),
    ],
} satisfies Meta<typeof OrganizationDashboardPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An owner: the page, editing, and members with 2 requests waiting. */
export const AsOwner: Story = {};

/** A moderator with no requests waiting: no count on Manage members. */
export const AsModerator: Story = {
    args: { role: 'moderator', pendingRequests: 0, photo: undefined },
};

/** A member: only the public page, for now. */
export const AsMember: Story = {
    args: { role: 'member', canEdit: false, canManageMembers: false },
};

/** The requests couldn't be read: Manage members shows without a number. */
export const RequestsNotLoaded: Story = {
    args: { pendingRequests: undefined },
};

/** A group that keeps its list private: members see owners and moderators named, and a count. */
export const PrivateMemberList: Story = {
    args: {
        role: 'member',
        canEdit: false,
        canManageMembers: false,
        members: {
            people: [
                { uid: 'luis', displayName: 'Luis Hernández', role: 'owner' },
                {
                    uid: 'thanh',
                    displayName: 'Thanh Nguyễn',
                    role: 'moderator',
                },
            ],
            total: 4,
            setting: 'hidden',
        },
    },
};

/** The people read failed: the member list says so, Manage members has no count. */
export const MembersNotLoaded: Story = {
    args: { members: null, pendingRequests: undefined },
};

/** A long name wraps instead of being cut off. */
export const LongName: Story = {
    args: {
        name: 'Eastside Neighbors Mutual Aid and Community Food Distribution Network',
        photo: undefined,
    },
};

/** A super user who made it without ticking "unclaimed": Make unclaimed. */
export const SuperUserOwner: Story = {
    args: {
        pendingRequests: 0,
        makeUnclaimed: (
            <MakeUnclaimedDialog
                orgId="org1"
                name="South Bay Mutual Aid"
                handle="sbma"
                locale="en"
                formAction={fn()}
            />
        ),
    },
};

export const Loading: Story = {
    render: () => <OrganizationDashboardPageLoading />,
};
