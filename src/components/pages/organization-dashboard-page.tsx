import {
    ArrowLeftIcon,
    ChevronRightIcon,
    EyeIcon,
    PencilIcon,
    UsersIcon,
    type LucideIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/atoms/button';
import { Skeleton } from '@/components/atoms/skeleton';
import { Avatar } from '@/components/molecules/avatar';
import {
    MemberList,
    type MemberListProps,
} from '@/components/organisms/member-list';
import { Link } from '@/i18n/navigation';
import { organizationPath } from '@/lib/paths';

export interface OrganizationDashboardPageProps {
    name: string;
    handle: string;
    /** The logo's large link, if it has one. */
    photo?: string;
    /** The viewer's role: only active members reach this page. */
    role: 'owner' | 'moderator' | 'member';
    /** Owners and moderators: Edit organization. */
    canEdit: boolean;
    /** Owners and moderators: Manage members. */
    canManageMembers: boolean;
    /**
     * Open requests to join, shown on Manage members. Undefined when the
     * count couldn't be read: the link still shows, without a number.
     */
    pendingRequests?: number;
    /** Super users who are its only owner and member: MakeUnclaimedDialog, wired by a container. */
    makeUnclaimed?: ReactNode;
    /**
     * The member list, named as the organization's setting allows for this
     * viewer. Null when it couldn't be read: the section says so.
     */
    members: MemberListProps | null;
}

/**
 * /organization/{handle}/dashboard: an organization's home for its members.
 * Links to the public page and, for owners and moderators, editing and
 * managing members; then the member list. Its tools will be added here.
 */
export function OrganizationDashboardPage({
    name,
    handle,
    photo,
    role,
    canEdit,
    canManageMembers,
    pendingRequests,
    makeUnclaimed,
    members,
}: OrganizationDashboardPageProps) {
    const t = useTranslations('OrganizationDashboard');
    const tr = useTranslations('Organizations');
    const tm = useTranslations('Membership');
    return (
        <section className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12">
            <header className="flex flex-col gap-4">
                <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="self-start"
                >
                    <Link href="/dashboard">
                        <ArrowLeftIcon aria-hidden />
                        {t('back')}
                    </Link>
                </Button>
                <div className="flex items-center gap-4">
                    <Avatar
                        name={name}
                        photo={photo}
                        shape="square"
                        size={64}
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        <p className="text-sm text-muted-foreground">
                            {t('eyebrow')}
                        </p>
                        <h1 className="font-heading text-3xl font-semibold tracking-tight break-words">
                            {name}
                        </h1>
                        <p>
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground">
                                {tr(`roles.${role}`)}
                            </span>
                        </p>
                    </div>
                </div>
            </header>

            <nav aria-label={t('linksLabel')}>
                <ul className="flex flex-col gap-2">
                    <DashboardLink
                        href={organizationPath(handle)}
                        icon={EyeIcon}
                        title={t('viewPage')}
                        body={t('viewPageBody')}
                    />
                    {canEdit && (
                        <DashboardLink
                            href={organizationPath(handle, 'edit')}
                            icon={PencilIcon}
                            title={tm('editOrganization')}
                            body={t('editBody')}
                        />
                    )}
                    {canManageMembers && (
                        <DashboardLink
                            href={organizationPath(handle, 'members')}
                            icon={UsersIcon}
                            title={tm('manage')}
                            body={t('manageBody')}
                            badge={
                                pendingRequests
                                    ? tm('requestCount', {
                                          count: pendingRequests,
                                      })
                                    : undefined
                            }
                        />
                    )}
                </ul>
            </nav>

            {makeUnclaimed && <div className="flex">{makeUnclaimed}</div>}

            {members ? (
                <MemberList {...members} viewerIsMember />
            ) : (
                <section className="flex flex-col gap-3">
                    <h2 className="font-heading text-lg font-semibold">
                        {tm('membersTitle')}
                    </h2>
                    <p
                        role="status"
                        className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground"
                    >
                        {t('membersFailed')}
                    </p>
                </section>
            )}

            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                {t('toolsSoon')}
            </p>
        </section>
    );
}

/** One row: an icon, what it opens, a line about it, and an optional count. */
function DashboardLink({
    href,
    icon: Icon,
    title,
    body,
    badge,
}: {
    href: string;
    icon: LucideIcon;
    title: string;
    body: string;
    badge?: string;
}) {
    return (
        <li>
            <Link
                href={href}
                className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
                <Icon aria-hidden className="size-5 shrink-0" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-medium">{title}</span>
                        {badge && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                                {badge}
                            </span>
                        )}
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {body}
                    </span>
                </span>
                <ChevronRightIcon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground"
                />
            </Link>
        </li>
    );
}

/** Shown while the organization and membership load. */
export function OrganizationDashboardPageLoading() {
    const t = useTranslations('OrganizationDashboard');
    return (
        <section className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12">
            <p role="status" className="sr-only">
                {t('loading')}
            </p>
            <header className="flex flex-col gap-4">
                <Skeleton className="h-8 w-40" />
                <div className="flex items-center gap-4">
                    <Skeleton className="size-16 rounded-xl" />
                    <div className="flex flex-1 flex-col gap-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-9 w-2/3" />
                        <Skeleton className="h-5 w-16" />
                    </div>
                </div>
            </header>
            <div className="flex flex-col gap-2">
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
            </div>
            <div className="flex flex-col gap-3">
                <Skeleton className="h-6 w-28" />
                <div className="grid gap-2 sm:grid-cols-2">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                </div>
            </div>
        </section>
    );
}
