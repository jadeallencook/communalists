// Copies the published dictionary into research/definitions/production.csv
// (git-ignored), in the import's columns, so `pnpm seed` (and Reset test data)
// loads the same words locally. Without it the local dictionary is empty and
// marked words (<Definition>) show as plain text. See
// documentation/features/19-dictionary.md → "Starter words".
//
//   pnpm definitions:pull           public API: words and short definitions
//   pnpm definitions:pull --full    production Firestore: also "More about it"
//                                   and related words (needs credentials)
//
// --full uses the real `communalists` project, with FIREBASE_SERVICE_ACCOUNT_KEY
// if set, else Application Default Credentials (`gcloud auth
// application-default login`). It reads every word once (one read each).

import { mkdirSync, writeFileSync } from 'node:fs';

import { applicationDefault, cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Plain TypeScript with no imports: Node strips the types.
import { toCsv } from '../src/lib/csv.ts';

const SITE = process.env.DEFINITIONS_SITE ?? 'https://communalists.com';
const LOCALES = ['en', 'es', 'vi', 'zh'];
const COLUMNS = [
    'slug',
    'related',
    ...LOCALES.flatMap((l) => [`${l}_word`, `${l}_definition`, `${l}_details`]),
];
const OUT_DIR = new URL('../research/definitions/', import.meta.url);
const OUT = new URL('production.csv', OUT_DIR);
const say = (message) => console.log(`\x1b[36m[definitions]\x1b[0m ${message}`);

/** { slug: { related, text: { [locale]: { word, definition, details } } } } */
async function fromApi() {
    const words = {};
    for (const locale of LOCALES) {
        const response = await fetch(
            `${SITE}/api/definitions?locale=${locale}`
        );
        if (!response.ok) {
            throw new Error(`${SITE}/api/definitions: ${response.status}`);
        }
        for (const [slug, preview] of Object.entries(await response.json())) {
            words[slug] ??= { related: [], text: {} };
            // A word not written in this language comes back in English.
            if (preview.lang === locale) {
                words[slug].text[locale] = {
                    word: preview.word,
                    definition: preview.definition,
                    details: '',
                };
            }
        }
    }
    return words;
}

async function fromFirestore() {
    const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    const app = initializeApp({
        credential: key ? cert(JSON.parse(key)) : applicationDefault(),
        projectId: 'communalists',
    });
    const snapshot = await getFirestore(app).collection('definitions').get();
    return Object.fromEntries(
        snapshot.docs.map((doc) => {
            const { related = [], text = {} } = doc.data();
            return [doc.id, { related, text }];
        })
    );
}

const full = process.argv.includes('--full');
const words = await (full ? fromFirestore() : fromApi());
const rows = Object.entries(words)
    .filter(([, { text }]) => text.en?.word)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, { related, text }]) => [
        slug,
        related.join(';'),
        ...LOCALES.flatMap((l) => [
            text[l]?.word ?? '',
            text[l]?.definition ?? '',
            text[l]?.details ?? '',
        ]),
    ]);

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, toCsv(COLUMNS, rows));
say(
    `Wrote ${rows.length} words to research/definitions/production.csv` +
        (full ? '.' : ' (short definitions only; --full adds the rest).') +
        ' Run `pnpm seed` (or Reset test data) to load them.'
);
