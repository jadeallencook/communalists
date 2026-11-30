// Colour sets for graphics. People pick a set, never single colours, so every
// graphic stays readable: a test checks each set's contrast (WCAG AA).

export const PALETTE_KEYS = [
    'paper',
    'night',
    'garden',
    'sky',
    'rose',
    'sun',
    'mint',
    'clay',
    'grape',
    'ocean',
    'forest',
    'punk',
] as const;
export type PaletteKey = (typeof PALETTE_KEYS)[number];

export interface Palette {
    background: string;
    /** Body text on the background. */
    text: string;
    /** Headlines, labels and bands. Large text only on the background. */
    accent: string;
    /** Text on an accent band. */
    onAccent: string;
}

export const PALETTES: Record<PaletteKey, Palette> = {
    paper: {
        background: '#F4EFE6',
        text: '#141414',
        accent: '#C4211A',
        onAccent: '#FFFFFF',
    },
    night: {
        background: '#141414',
        text: '#F4EFE6',
        accent: '#FFD23F',
        onAccent: '#141414',
    },
    garden: {
        background: '#1F4D2B',
        text: '#FFF8E7',
        accent: '#F2C14E',
        onAccent: '#1F4D2B',
    },
    sky: {
        background: '#E3EEFF',
        text: '#0B2545',
        accent: '#1D4ED8',
        onAccent: '#FFFFFF',
    },
    rose: {
        background: '#FFE4EA',
        text: '#3B0A1A',
        accent: '#A3123A',
        onAccent: '#FFFFFF',
    },
    sun: {
        background: '#FFC93C',
        text: '#1A1A1A',
        accent: '#7A1F00',
        onAccent: '#FFFFFF',
    },
    mint: {
        background: '#DFF5EA',
        text: '#0E3B2E',
        accent: '#0B6E4F',
        onAccent: '#FFFFFF',
    },
    clay: {
        background: '#F3E2D3',
        text: '#3A1F14',
        accent: '#9C3D1A',
        onAccent: '#FFFFFF',
    },
    grape: {
        background: '#2D1B4E',
        text: '#F7F0FF',
        accent: '#FFB347',
        onAccent: '#2D1B4E',
    },
    ocean: {
        background: '#0A2A43',
        text: '#EAF4FB',
        accent: '#5BC0EB',
        onAccent: '#0A2A43',
    },
    forest: {
        background: '#0F3D2E',
        text: '#F5F1E8',
        accent: '#B8E05C',
        onAccent: '#0F3D2E',
    },
    punk: {
        background: '#FF4FA3',
        text: '#111111',
        accent: '#111111',
        onAccent: '#FF4FA3',
    },
};

export const isPaletteKey = (value: string): value is PaletteKey =>
    (PALETTE_KEYS as readonly string[]).includes(value);

const channel = (hex: string, at: number) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** Relative luminance of a `#RRGGBB` colour (WCAG). */
export function luminance(hex: string): number {
    return (
        0.2126 * channel(hex, 1) +
        0.7152 * channel(hex, 3) +
        0.0722 * channel(hex, 5)
    );
}

/** WCAG contrast ratio between two `#RRGGBB` colours, 1 to 21. */
export function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

// --- Your own colours. People pick background, text and accent; text on
// an accent band is picked for them. Every pair that layouts put words on
// must pass the same contrast as the sets above, or the graphic can't be
// saved until it's fixed.

/** The colour picker's value for "Your own colours". */
export const CUSTOM_PALETTE = 'custom';
export type PaletteChoice = PaletteKey | typeof CUSTOM_PALETTE;

/** WCAG AA for normal text: every word on a graphic meets it. */
export const MIN_CONTRAST = 4.5;

/** The colours people choose themselves. */
export type CustomColors = Pick<Palette, 'background' | 'text' | 'accent'>;
export type CustomColorRole = keyof CustomColors;
export const CUSTOM_COLOR_ROLES = ['background', 'text', 'accent'] as const;

export const isHexColor = (value: string): boolean =>
    /^#[0-9a-f]{6}$/i.test(value);

/**
 * Text on an accent band: the background or text colour when it reads well
 * (so the set looks like one), otherwise black or white, whichever reads
 * better. One of black and white always passes 4.5:1.
 */
export function onAccentFor(colors: CustomColors): string {
    const fit = [colors.background, colors.text].find(
        (c) => contrast(c, colors.accent) >= MIN_CONTRAST
    );
    if (fit) return fit;
    return contrast('#FFFFFF', colors.accent) >=
        contrast('#000000', colors.accent)
        ? '#FFFFFF'
        : '#000000';
}

export const customPalette = (colors: CustomColors): Palette => ({
    ...colors,
    onAccent: onAccentFor(colors),
});

/** A colour people chose that is hard to read on the background. */
export type ColorProblem = 'text' | 'accent';

/**
 * The colours that are too hard to read. Layouts put words in only these
 * pairs (a test checks it): text and accent on the background (either way
 * round) and onAccent on the accent.
 */
export function colorProblems(palette: Palette): ColorProblem[] {
    const problems: ColorProblem[] = [];
    if (contrast(palette.text, palette.background) < MIN_CONTRAST)
        problems.push('text');
    if (contrast(palette.accent, palette.background) < MIN_CONTRAST)
        problems.push('accent');
    return problems;
}

const toHex = (n: number) =>
    Math.round(Math.min(1, Math.max(0, n)) * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase();

function hexToHsl(hex: string): [number, number, number] {
    const [r, g, b] = [1, 3, 5].map(
        (i) => parseInt(hex.slice(i, i + 2), 16) / 255
    );
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h =
        max === r
            ? (g - b) / d + (g < b ? 6 : 0)
            : max === g
              ? (b - r) / d + 2
              : (r - g) / d + 4;
    return [h / 6, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
    if (s === 0) return `#${toHex(l)}${toHex(l)}${toHex(l)}`;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue = (t: number) => {
        const x = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
        if (x < 1 / 6) return p + (q - p) * 6 * x;
        if (x < 1 / 2) return q;
        if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
        return p;
    };
    return `#${toHex(hue(h + 1 / 3))}${toHex(hue(h))}${toHex(hue(h - 1 / 3))}`;
}

/**
 * The closest shade of `color` (same hue, lighter or darker) that reads on
 * `against`. Returns `color` itself when it already does.
 */
export function readableShade(color: string, against: string): string {
    if (contrast(color, against) >= MIN_CONTRAST) return color.toUpperCase();
    const [h, s, l] = hexToHsl(color);
    for (let step = 0.01; step <= 1; step += 0.01) {
        const passing = [l - step, l + step]
            .filter((x) => x >= 0 && x <= 1)
            .map((x) => hslToHex(h, s, x))
            .filter((c) => contrast(c, against) >= MIN_CONTRAST)
            .sort((a, b) => contrast(b, against) - contrast(a, against));
        if (passing[0]) return passing[0];
    }
    // Black or white always reads on something.
    return contrast('#FFFFFF', against) >= contrast('#000000', against)
        ? '#FFFFFF'
        : '#000000';
}
