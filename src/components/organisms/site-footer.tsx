import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { BuildInfo } from '@/lib/build-info';
import { REPOSITORY_URL } from '@/lib/build-info';

export interface SiteFooterProps {
    /** Which build is running. The layout passes currentBuild(); omit to hide it. */
    build?: BuildInfo;
}

/** The collective that builds Communalists. */
const TECHLETARIATS_URL = 'https://techletariats.com';

// Underlined at rest: clickable text must look clickable (accessibility.md).
const linkClass = 'underline underline-offset-4 hover:text-foreground';

/** Bottom of every page: who built it, the dictionary, the open-source link, and the running commit. */
export function SiteFooter({ build }: SiteFooterProps) {
    const t = useTranslations('Footer');

    return (
        <footer className="border-t">
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <p>
                    {t.rich('developedBy', {
                        link: (chunks) => (
                            <a href={TECHLETARIATS_URL} className={linkClass}>
                                {chunks}
                            </a>
                        ),
                    })}{' '}
                    · {t('region')} · {t('established')}
                </p>
                <p>
                    <Link href="/dictionary" className={linkClass}>
                        {t('dictionary')}
                    </Link>
                    {' · '}
                    <a
                        href={REPOSITORY_URL}
                        target="_blank"
                        rel="noreferrer"
                        className={linkClass}
                    >
                        {t('openSource')}
                    </a>
                    {build && (
                        <>
                            {' · '}
                            <BuildLabel build={build} />
                        </>
                    )}
                </p>
            </div>
        </footer>
    );
}

function BuildLabel({ build }: { build: BuildInfo }) {
    const t = useTranslations('Footer');
    if (!build.commitUrl || !build.commit) {
        return <span className="font-mono text-xs">dev</span>;
    }
    return (
        <a
            href={build.commitUrl}
            target="_blank"
            rel="noreferrer"
            title={t('build', { commit: build.commit })}
            aria-label={t('build', { commit: build.commit })}
            className={`font-mono text-xs ${linkClass}`}
        >
            {build.commit}
        </a>
    );
}
