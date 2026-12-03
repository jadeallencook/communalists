import { describe, expect, it } from 'vitest';

import { shareCardPath, shareCardVersion, stripMarkup } from './index';

describe('shareCardVersion', () => {
    it('is stable for the same parts', () => {
        expect(shareCardVersion('Maya', 'public', 'abc')).toBe(
            shareCardVersion('Maya', 'public', 'abc')
        );
    });

    it('changes when anything the card shows changes', () => {
        const base = shareCardVersion('Maya', 'public', 'abc');
        expect(shareCardVersion('Maya', 'groups', 'abc')).not.toBe(base);
        expect(shareCardVersion('Maya', 'public', 'def')).not.toBe(base);
        expect(shareCardVersion('Maya', 'public', undefined)).not.toBe(base);
    });

    it('keeps parts apart ("ab" + "c" isn’t "a" + "bc")', () => {
        expect(shareCardVersion('ab', 'c')).not.toBe(
            shareCardVersion('a', 'bc')
        );
    });
});

describe('shareCardPath', () => {
    it('puts the kind, id and version in the link', () => {
        expect(shareCardPath('person', 'maya-thompson', 'x1')).toBe(
            '/api/share-cards/person/maya-thompson?v=x1'
        );
    });
});

describe('stripMarkup', () => {
    it.each([
        [
            'Communalists gives <network>mutual aid networks</network> the tools.',
            'Communalists gives mutual aid networks the tools.',
        ],
        ['No tags here.', 'No tags here.'],
        ['<a>one</a> and <tool-library>two</tool-library>', 'one and two'],
        ['5 < 6 and 7 > 3', '5 < 6 and 7 > 3'],
    ])('%s', (message, plain) => {
        expect(stripMarkup(message)).toBe(plain);
    });

    it('leaves every language of the homepage subtitle without tags', async () => {
        for (const locale of ['en', 'es', 'vi', 'zh']) {
            const { default: messages } = await import(
                `../../../messages/${locale}.json`
            );
            expect(stripMarkup(messages.Home.banner.subtitle)).not.toMatch(
                /[<>]/
            );
        }
    });
});
