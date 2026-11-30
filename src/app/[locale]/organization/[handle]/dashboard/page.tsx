import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { MakeUnclaimedDialog } from '@/components/organisms/make-unclaimed-dialog';
import {
    OrganizationDashboardPage,
    OrganizationDashboardPageLoading,
} from '@/components/pages/organization-dashboard-page';
import { isPlatformAdmin } from '@/lib/auth/platform-admin';
import { requireAccount } from '@/lib/auth/require-account';
import {
    getMembershipFresh,
    getOrganizationByHandle,
    getOrganizationByHandleFresh,
    getOrgPeople,
} from '@/lib/organizations';
import { handleProblem } from '@/lib/organizations/handle';
import { makeUnclaimedProblem } from '@/lib/organizations/lifecycle';
import {
    isStaff,
    sortMembers,
    visibleMembers,
} from '@/lib/organizations/membership';
import { getComradeUids } from '@/lib/comrades/store';
import { profileViewer, visiblePhoto } from '@/lib/profiles';
import { redirect } from '@/i18n/navigation';
import { organizationPath } from '@/lib/paths';

import { makeUnclaimedAction } from '../actions';

type Props = PageProps<'/[locale]/organization/[handle]/dashboard'>;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations('OrganizationDashboard');
    return { title: t('metaTitle'), robots: { index: false } };
}

// Active members only. Reads the session, so it streams behind <Suspense>.
export default function Page({ params }: Props) {
    return (
        <Suspense fallback={<OrganizationDashboardPageLoading />}>
            <OrganizationDashboardContainer params={params} />
        </Suspense>
    );
}

async function OrganizationDashboardContainer({
    params,
}: Pick<Props, 'params'>) {
    const handle = decodeURIComponent((await params).handle).toLowerCase();
    if (handleProblem(handle)) notFound();
    const { user } = await requireAccount(
        organizationPath(handle, 'dashboard')
    );
    const org =
        (await getOrganizationByHandle(handle)) ??
        (await getOrganizationByHandleFresh(handle));
    if (!org) notFound();

    // Access decision: fresh. Everyone else (super users on unclaimed
    // organizations included: they aren't members) goes to the public page.
    const [membership, locale] = await Promise.all([
        getMembershipFresh(org.id, user.uid),
        getLocale(),
    ]);
    const role = membership?.status === 'active' ? membership.role : null;
    if (!role) return redirect({ href: organizationPath(handle), locale });

    const staff = isStaff(role);
    // A section (decision #68): if it fails, the member list says so, Manage
    // members shows without a count and Make unclaimed stays hidden; the
    // rest of the page still works.
    const [people, comrades] = await Promise.all([
        getOrgPeople(org.id).catch((error: Error) => {
            console.error('[org] dashboard people read failed', error.message);
            return null;
        }),
        // Only for photos: if it fails, comrades just see initials.
        getComradeUids(user.uid).catch(() => new Set<string>()),
    ]);
    const active = people
        ? sortMembers(
              people.filter((p) => p.status === 'active'),
              locale
          )
        : null;
    // Named as the organization's setting allows for this member's role.
    const named =
        active && visibleMembers(org.memberListVisibility, role) === 'everyone'
            ? active
            : active?.filter((p) => p.role !== 'member');
    const canMakeUnclaimed =
        active !== null &&
        // Shown only when it would work; the action checks again.
        makeUnclaimedProblem({
            platformAdmin: isPlatformAdmin(user.uid),
            role,
            unclaimed: org.unclaimed,
            activeMembers: active.length,
        }) === null;

    return (
        <OrganizationDashboardPage
            name={org.name}
            handle={org.handle}
            photo={org.photo?.large}
            role={role}
            canEdit={staff}
            canManageMembers={staff}
            pendingRequests={
                staff
                    ? people?.filter((p) => p.status === 'pending').length
                    : undefined
            }
            members={
                active && named
                    ? {
                          people: named.map(
                              ({
                                  uid,
                                  displayName,
                                  username,
                                  role: theirs,
                                  photo,
                                  visibility,
                              }) => ({
                                  uid,
                                  displayName,
                                  username,
                                  role: theirs,
                                  // Each person's photo follows their own
                                  // profile visibility.
                                  photo: visiblePhoto(
                                      photo,
                                      visibility ?? 'name',
                                      profileViewer({
                                          isSelf: uid === user.uid,
                                          signedIn: true,
                                          sharesGroup: true,
                                          isComrade: comrades.has(uid),
                                      })
                                  ),
                              })
                          ),
                          total: active.length,
                          setting: org.memberListVisibility,
                      }
                    : null
            }
            makeUnclaimed={
                canMakeUnclaimed ? (
                    <MakeUnclaimedDialog
                        orgId={org.id}
                        name={org.name}
                        handle={org.handle}
                        locale={locale}
                        formAction={makeUnclaimedAction}
                    />
                ) : undefined
            }
        />
    );
}
