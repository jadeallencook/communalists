import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';

import { pickMessages, SHELL_NAMESPACES } from './pick-messages';

/**
 * Sends Client Components below it only the translations they use, instead
 * of the whole catalog (about 110 KB per page). Wrap a page, or one part of
 * it, and name every namespace its Client Components pass to
 * `useTranslations`; the shell's namespaces are added automatically, since
 * a nested provider replaces its parent's messages rather than adding to
 * them. Write `namespaces` as a literal array: a test reads it to check
 * nothing is missing. See documentation/technical/client-messages.md.
 */
export async function ClientMessages({
    namespaces,
    children,
}: {
    namespaces: readonly string[];
    children: ReactNode;
}) {
    const messages = await getMessages();
    return (
        <NextIntlClientProvider
            messages={pickMessages(messages, [
                ...SHELL_NAMESPACES,
                ...namespaces,
            ])}
        >
            {children}
        </NextIntlClientProvider>
    );
}
