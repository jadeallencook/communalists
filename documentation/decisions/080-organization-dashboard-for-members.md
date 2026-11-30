# 080 · An organization dashboard for its members

**Date:** 2026-11-29
**Status:** Accepted
**Context:** Clicking one of your organizations on `/dashboard` opened its public page. Owners and moderators found **Edit organization** and **Manage members** in a "members' space" box partway down that page, mixed in with what visitors see. The user asked for your own organizations to open a dashboard for that organization instead, starting with editing it and viewing its page, and then asked for the member list to be on it too.
**Decision:**

- **`/organization/{handle}/dashboard`**, active members only. Anyone else, including super users on unclaimed organizations (they act as owners but aren't members), is sent to the public page. Signed-out visitors go to sign-in and come back.
- **What it shows:** **View organization page** for everyone. Owners and moderators also get **Edit organization** and **Manage members** (with the number of open requests). Then the **member list**, named as the organization's member list setting allows for this member, the same rule as the public page (`visibleMembers`). Super users who own an organization alone also get **Make unclaimed**, moved here from the public page. A note says the organization's tools will appear here.
- **Where it's linked from:** the cards under **Your organizations** on `/dashboard`, the account menu and the phone menu all open the dashboard. Cards elsewhere (nearby groups, search) still open the public page.
- **The public page's members' space** keeps the "You're {role}" line and **Leave group**, and swaps the staff buttons for one **Open dashboard** button (with the request count for owners and moderators). Management lives in one place.
- **Back links:** Manage members and Edit organization go back to the dashboard. Super users editing an unclaimed organization go back to its page.

**Alternatives:**

- `/dashboard/{handle}`: under the personal dashboard. Rejected: it splits an organization's pages across two addresses, and decision [#63](063-url-scheme-find-kinds-and-organization-addresses.md) puts everything an organization owns under its own address, where access is checked.
- Keeping Edit and Manage members on the public page as well: two places for the same thing. Rejected by the user.
- Only View page and Edit, as first asked: Manage members already existed, and leaving it off would have hidden it on the public page only.

**Consequences:** The dashboard is where the organization's tools and its own navigation will go ([features/13](../features/13-navigation-and-layout.md) → "Not built"). It reads the membership fresh (an access decision) and the organization's people from the cached, tagged `getOrgPeople`; if that read fails, the member list says so and the rest of the page works (decision [#68](068-firebase-failures-show-an-error-never-break-the-app.md)). Saving the edit form and creating an organization still land on the public page, so people see the result. Docs updated: [features/16](../features/16-organizations.md), [features/13](../features/13-navigation-and-layout.md).
