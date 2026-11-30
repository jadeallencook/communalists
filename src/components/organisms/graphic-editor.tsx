'use client';

import {
    ArrowLeftIcon,
    ArrowRightIcon,
    ChevronDownIcon,
    DownloadIcon,
    ImageIcon,
    Share2Icon,
    Trash2Icon,
    TriangleAlertIcon,
    WandSparklesIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { Button } from '@/components/atoms/button';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '@/components/atoms/field';
import { Input } from '@/components/atoms/input';
import { Textarea } from '@/components/atoms/textarea';
import { ChoiceGroup } from '@/components/molecules/choice-group';
import { StepBar } from '@/components/molecules/step-bar';
import { ThumbnailChoice } from '@/components/molecules/thumbnail-choice';
import { Link } from '@/i18n/navigation';
import { localeNames, routing, type Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import {
    CUSTOM_COLOR_ROLES,
    CUSTOM_PALETTE,
    CONTENT_LIMITS,
    FORMAT_KEYS,
    GRAPHIC_STEPS,
    LAYOUTS,
    PALETTES,
    PHOTO_FOCUS,
    TEMPLATE_KEYS,
    usesPhoto,
    type ColorProblem,
    type ContentField,
    type CustomColorRole,
    type CustomColors,
    type FormatKey,
    type GraphicContent,
    type GraphicStep,
    type LayoutKey,
    type PaletteChoice,
    type PaletteKey,
    type PhotoFocus,
    type TemplateKey,
} from '@/lib/graphics';
import { cn } from '@/lib/utils';

export interface GraphicEditorProps {
    step: GraphicStep;
    setStep: (step: GraphicStep) => void;
    /** Pictures for the pickers, drawn with the person's words (missing while drawn). */
    thumbnails: {
        templates: Partial<Record<TemplateKey, string>>;
        layouts: Partial<Record<LayoutKey, string>>;
    };
    /** The template's suggestions first, then the rest. */
    layoutChoices: { suggested: LayoutKey[]; rest: LayoutKey[] };
    paletteChoices: { suggested: PaletteKey[]; rest: PaletteKey[] };
    switchToPhotoLayout: () => void;
    /** Width ÷ height of the chosen size, for the pickers' pictures. */
    aspect: number;
    template: TemplateKey;
    setTemplate: (template: TemplateKey) => void;
    format: FormatKey;
    setFormat: (format: FormatKey) => void;
    layout: LayoutKey;
    setLayout: (layout: LayoutKey) => void;
    palette: PaletteChoice;
    setPalette: (palette: PaletteChoice) => void;
    /** "Your own colours": the ones chosen, or the set they start from. */
    customColors: CustomColors;
    setCustomColor: (role: CustomColorRole, value: string) => void;
    /** Moves a hard-to-read colour to the closest shade that reads. */
    fixColor: (problem: ColorProblem) => void;
    /** Your own colours that are hard to read (saving waits for a fix). */
    colorProblems: ColorProblem[];
    graphicLocale: Locale;
    setGraphicLocale: (locale: Locale) => void;
    content: GraphicContent;
    setField: (field: ContentField, value: string) => void;
    /** The QR link was typed but isn't a web address. */
    linkInvalid: boolean;
    hasPhoto: boolean;
    pickPhoto: (file: File) => void;
    removePhoto: () => void;
    photoFocus: PhotoFocus;
    setPhotoFocus: (focus: PhotoFocus) => void;
    hasLogo: boolean;
    pickLogo: (file: File) => void;
    removeLogo: () => void;
    /** The last step ends with Save (and Share where the device can). */
    ready: boolean;
    save: () => void;
    share?: () => void;
    /** "Fill in from your organization" (FillFromOrganization), streamed in with the session. */
    fillSlot?: ReactNode;
    /** Shown next to what caused it. */
    error?: 'picture' | 'fill' | 'save' | null;
}

/**
 * The form for a graphic, one step at a time: what it's for, the words,
 * photo and logo, then size, layout, colours and language. People can jump
 * between steps. No logic: it renders its props.
 */
export function GraphicEditor(props: GraphicEditorProps) {
    const t = useTranslations('Graphics');
    const id = useId();
    const headingRef = useRef<HTMLHeadingElement>(null);
    // Focus follows a step change the person made (not the first render).
    const moved = useRef(false);
    useEffect(() => {
        if (moved.current) headingRef.current?.focus();
    }, [props.step]);

    const index = GRAPHIC_STEPS.indexOf(props.step);
    const previous = GRAPHIC_STEPS[index - 1];
    const next = GRAPHIC_STEPS[index + 1];
    const go = (step: GraphicStep) => {
        moved.current = true;
        props.setStep(step);
    };
    const stepLabel = (step: GraphicStep) => t(`steps.${step}`);

    return (
        <div className="flex flex-col gap-6">
            <StepBar
                label={t('steps.label')}
                steps={GRAPHIC_STEPS.map((value) => ({
                    value,
                    label: stepLabel(value),
                }))}
                current={props.step}
                onChange={go}
            />

            <section
                aria-labelledby={`${id}-step`}
                className="flex flex-col gap-6"
            >
                <h2
                    ref={headingRef}
                    id={`${id}-step`}
                    tabIndex={-1}
                    aria-label={t('steps.current', {
                        number: index + 1,
                        total: GRAPHIC_STEPS.length,
                        step: stepLabel(props.step),
                    })}
                    className="font-heading text-xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {stepLabel(props.step)}
                </h2>
                {props.step === 'template' && <TemplateStep {...props} />}
                {props.step === 'words' && <WordsStep {...props} />}
                {props.step === 'pictures' && <PicturesStep {...props} />}
                {props.step === 'look' && <LookStep {...props} />}
            </section>

            <div className="flex flex-col gap-3 border-t pt-4">
                {!next && <p className="text-sm">{t('doneHint')}</p>}
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {previous ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => go(previous)}
                        >
                            <ArrowLeftIcon aria-hidden />
                            {t('steps.back')}
                        </Button>
                    ) : (
                        <span />
                    )}
                    {next ? (
                        <Button type="button" onClick={() => go(next)}>
                            {t('steps.next', { step: stepLabel(next) })}
                            <ArrowRightIcon aria-hidden />
                        </Button>
                    ) : (
                        <div className="flex flex-wrap items-center justify-end gap-2">
                            {props.colorProblems.length > 0 && (
                                <p className="text-sm">
                                    {t('palette.custom.blocked')}
                                </p>
                            )}
                            {props.share && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    aria-disabled={!props.ready || undefined}
                                    onClick={() =>
                                        props.ready && props.share?.()
                                    }
                                >
                                    <Share2Icon aria-hidden />
                                    {t('share')}
                                </Button>
                            )}
                            <Button
                                type="button"
                                aria-disabled={!props.ready || undefined}
                                onClick={() => props.ready && props.save()}
                            >
                                <DownloadIcon aria-hidden />
                                {t('save')}
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function TemplateStep({
    template,
    setTemplate,
    thumbnails,
    aspect,
}: GraphicEditorProps) {
    const t = useTranslations('Graphics');
    return (
        <ThumbnailChoice
            name="template"
            legend={t('steps.template')}
            // The step's heading already says it.
            legendHidden
            groups={[
                {
                    options: TEMPLATE_KEYS.map((key) => ({
                        value: key,
                        label: t(`templates.${key}.label`),
                        description: t(`templates.${key}.description`),
                        image: thumbnails.templates[key],
                    })),
                },
            ]}
            value={template}
            onChange={(value) => setTemplate(value as TemplateKey)}
            aspect={aspect}
        />
    );
}

function WordsStep({
    content,
    setField,
    linkInvalid,
    fillSlot,
}: GraphicEditorProps) {
    const t = useTranslations('Graphics');
    const id = useId();
    const [moreOpen, setMoreOpen] = useState(false);

    const textField = (
        field: Exclude<ContentField, 'date' | 'startTime' | 'endTime'>,
        options: {
            multiline?: boolean;
            hint?: string;
            error?: string;
            type?: string;
        } = {}
    ) => {
        const fieldId = `${id}-${field}`;
        const hintId = `${fieldId}-hint`;
        const shared = {
            id: fieldId,
            value: content[field],
            maxLength: CONTENT_LIMITS[field],
            'aria-invalid': options.error ? true : undefined,
            'aria-describedby':
                options.error || options.hint ? hintId : undefined,
        };
        return (
            <Field data-invalid={!!options.error}>
                <FieldLabel htmlFor={fieldId}>
                    {t(`fields.${field}`)}
                </FieldLabel>
                {options.multiline ? (
                    <Textarea
                        {...shared}
                        rows={4}
                        onChange={(e) => setField(field, e.target.value)}
                    />
                ) : (
                    <Input
                        {...shared}
                        type={options.type ?? 'text'}
                        inputMode={options.type === 'url' ? 'url' : undefined}
                        autoComplete="off"
                        onChange={(e) => setField(field, e.target.value)}
                    />
                )}
                {options.error ? (
                    <FieldError id={hintId}>{options.error}</FieldError>
                ) : options.hint ? (
                    <FieldDescription id={hintId}>
                        {options.hint}
                    </FieldDescription>
                ) : null}
            </Field>
        );
    };

    const timeField = (field: 'date' | 'startTime' | 'endTime') => (
        <Field>
            <FieldLabel htmlFor={`${id}-${field}`}>
                {t(`fields.${field}`)}
            </FieldLabel>
            <Input
                id={`${id}-${field}`}
                type={field === 'date' ? 'date' : 'time'}
                value={content[field]}
                onChange={(e) => setField(field, e.target.value)}
            />
        </Field>
    );

    return (
        <FieldGroup>
            <p className="text-sm text-muted-foreground">{t('detailsHint')}</p>
            {fillSlot}
            {textField('title')}
            {textField('tagline')}
            <div className="grid gap-4 sm:grid-cols-3">
                {timeField('date')}
                {timeField('startTime')}
                {timeField('endTime')}
            </div>
            {textField('place', { hint: t('fields.placeHint') })}
            {/* Opens by itself when something in it needs fixing. */}
            <details
                open={moreOpen || linkInvalid}
                onToggle={(e) => setMoreOpen(e.currentTarget.open)}
                className="group rounded-lg border border-control"
            >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-4 py-2 font-medium outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                    {t('more')}
                    <ChevronDownIcon
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    />
                </summary>
                <div className="flex flex-col gap-6 px-4 pb-4">
                    {textField('details', { multiline: true })}
                    {textField('host', { hint: t('fields.hostHint') })}
                    {textField('link', {
                        type: 'url',
                        hint: t('fields.linkHint'),
                        error: linkInvalid ? t('fields.linkError') : undefined,
                    })}
                </div>
            </details>
        </FieldGroup>
    );
}

function PicturesStep(props: GraphicEditorProps) {
    const t = useTranslations('Graphics');
    const shown = usesPhoto(LAYOUTS[props.layout]);
    return (
        <FieldGroup>
            <p className="text-sm text-muted-foreground">{t('picturesHint')}</p>
            <PictureField
                legend={t('photo.legend')}
                hint={t('photo.hint')}
                has={props.hasPhoto}
                onPick={props.pickPhoto}
                onRemove={props.removePhoto}
                labels={{
                    pick: t('photo.pick'),
                    change: t('photo.change'),
                    remove: t('photo.remove'),
                }}
            />
            {props.hasPhoto && !shown && (
                <div className="flex flex-col items-start gap-2 rounded-lg border border-control p-3 text-sm">
                    <p>{t('photo.notShown')}</p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={props.switchToPhotoLayout}
                    >
                        <ImageIcon aria-hidden />
                        {t('photo.useLayout')}
                    </Button>
                </div>
            )}
            {props.hasPhoto && shown && (
                <ChoiceGroup
                    kind="radio"
                    name="photo-focus"
                    legend={t('photo.focus')}
                    value={props.photoFocus}
                    onChange={(value) =>
                        props.setPhotoFocus(value as PhotoFocus)
                    }
                    columns
                    options={PHOTO_FOCUS.map((focus) => ({
                        value: focus,
                        label: t(`photo.focusOptions.${focus}`),
                    }))}
                />
            )}
            <PictureField
                legend={t('logo.legend')}
                hint={t('logo.hint')}
                has={props.hasLogo}
                onPick={props.pickLogo}
                onRemove={props.removeLogo}
                labels={{
                    pick: t('logo.pick'),
                    change: t('logo.change'),
                    remove: t('logo.remove'),
                }}
            />
            {props.error === 'picture' && (
                <p role="alert" className="text-sm text-destructive">
                    {t('photo.error')}
                </p>
            )}
        </FieldGroup>
    );
}

/** Sizes for social posts; print sizes wait behind "Show more sizes". */
const MAIN_FORMATS: FormatKey[] = ['square', 'portrait', 'story'];

/** What a "Show more" list shows: the first options, plus the chosen one if it's further down. */
const shownWith = <T extends string>(shown: T[], chosen: string): T[] =>
    shown.includes(chosen as T) ? shown : [...shown, chosen as T];

function ShowMoreButton({
    open,
    onToggle,
    more,
    less,
}: {
    open: boolean;
    onToggle: () => void;
    more: string;
    less: string;
}) {
    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            aria-expanded={open}
            onClick={onToggle}
        >
            <ChevronDownIcon
                aria-hidden
                className={cn(
                    'transition-transform motion-reduce:transition-none',
                    open && 'rotate-180'
                )}
            />
            {open ? less : more}
        </Button>
    );
}

function LookStep(props: GraphicEditorProps) {
    const t = useTranslations('Graphics');
    const [allFormats, setAllFormats] = useState(false);
    const [allLayouts, setAllLayouts] = useState(false);
    const [allPalettes, setAllPalettes] = useState(false);
    const templateName = t(`templates.${props.template}.label`);
    const layoutOption = (key: LayoutKey) => ({
        value: key,
        label: t(`layout.options.${key}`),
        image: props.thumbnails.layouts[key],
    });
    const paletteOption = (key: PaletteKey) => ({
        value: key,
        label: t(`palette.options.${key}`),
        swatches: [
            PALETTES[key].background,
            PALETTES[key].accent,
            PALETTES[key].text,
        ],
    });
    const { suggested, rest } = props.layoutChoices;
    const otherFormats = FORMAT_KEYS.filter(
        (key) => !MAIN_FORMATS.includes(key)
    );
    const formats = allFormats
        ? FORMAT_KEYS
        : FORMAT_KEYS.filter((key) =>
              shownWith(MAIN_FORMATS, props.format).includes(key)
          );
    const layouts = allLayouts ? suggested : shownWith(suggested, props.layout);
    const palettes = allPalettes
        ? props.paletteChoices.suggested
        : props.palette === CUSTOM_PALETTE
          ? props.paletteChoices.suggested
          : shownWith(props.paletteChoices.suggested, props.palette);
    const custom = props.customColors;
    return (
        <FieldGroup>
            <p className="text-sm text-muted-foreground">{t('lookHint')}</p>
            <div className="flex flex-col gap-2">
                <ChoiceGroup
                    kind="radio"
                    name="format"
                    legend={t('format.legend')}
                    value={props.format}
                    onChange={(value) => props.setFormat(value as FormatKey)}
                    columns
                    options={formats.map((key) => ({
                        value: key,
                        label: t(`format.options.${key}.label`),
                        description: t(`format.options.${key}.description`),
                    }))}
                />
                <ShowMoreButton
                    open={allFormats}
                    onToggle={() => setAllFormats(!allFormats)}
                    more={t('showMore.sizes', { count: otherFormats.length })}
                    less={t('showLess.sizes')}
                />
            </div>
            <ThumbnailChoice
                name="layout"
                legend={t('layout.legend')}
                groups={[
                    {
                        label: t('layout.groups.suggested', {
                            template: templateName,
                        }),
                        options: layouts.map(layoutOption),
                        after: (
                            <ShowMoreButton
                                open={allLayouts}
                                onToggle={() => setAllLayouts(!allLayouts)}
                                more={t('showMore.layouts', {
                                    count: rest.length,
                                })}
                                less={t('showLess.layouts')}
                            />
                        ),
                    },
                    ...(allLayouts ? (['type', 'photo'] as const) : [])
                        .map((group) => ({
                            label: t(`layout.groups.${group}`),
                            options: rest
                                .filter((key) => LAYOUTS[key].group === group)
                                .map(layoutOption),
                        }))
                        .filter((group) => group.options.length),
                ]}
                value={props.layout}
                onChange={(value) => props.setLayout(value as LayoutKey)}
                aspect={props.aspect}
            />
            <div className="flex flex-col gap-4">
                <ThumbnailChoice
                    name="palette"
                    legend={t('palette.legend')}
                    hint={t('palette.hint')}
                    groups={[
                        {
                            label: t('palette.groups.suggested', {
                                template: templateName,
                            }),
                            options: palettes.map(paletteOption),
                            after: (
                                <ShowMoreButton
                                    open={allPalettes}
                                    onToggle={() =>
                                        setAllPalettes(!allPalettes)
                                    }
                                    more={t('showMore.colors', {
                                        count: props.paletteChoices.rest.length,
                                    })}
                                    less={t('showLess.colors')}
                                />
                            ),
                        },
                        ...(allPalettes
                            ? [
                                  {
                                      label: t('palette.groups.more'),
                                      options:
                                          props.paletteChoices.rest.map(
                                              paletteOption
                                          ),
                                  },
                              ]
                            : []),
                        {
                            label: t('palette.groups.custom'),
                            options: [
                                {
                                    value: CUSTOM_PALETTE,
                                    label: t('palette.custom.option'),
                                    swatches: [
                                        custom.background,
                                        custom.accent,
                                        custom.text,
                                    ],
                                },
                            ],
                        },
                    ]}
                    value={props.palette}
                    onChange={(value) =>
                        props.setPalette(value as PaletteChoice)
                    }
                    size="wide"
                />
                {props.palette === CUSTOM_PALETTE && (
                    <CustomColorsField
                        colors={custom}
                        setColor={props.setCustomColor}
                        fixColor={props.fixColor}
                        problems={props.colorProblems}
                    />
                )}
            </div>
            <ChoiceGroup
                kind="radio"
                name="graphic-language"
                legend={t('language.label')}
                hint={t('language.hint')}
                value={props.graphicLocale}
                onChange={(value) => props.setGraphicLocale(value as Locale)}
                columns
                options={routing.locales.map((locale) => ({
                    value: locale,
                    label: localeNames[locale],
                }))}
            />
        </FieldGroup>
    );
}

/**
 * "Your own colours": a colour input per role, and a plain-words warning
 * with a one-press fix for each colour that's hard to read.
 */
function CustomColorsField({
    colors,
    setColor,
    fixColor,
    problems,
}: {
    colors: CustomColors;
    setColor: (role: CustomColorRole, value: string) => void;
    fixColor: (problem: ColorProblem) => void;
    problems: ColorProblem[];
}) {
    const t = useTranslations('Graphics.palette.custom');
    const id = useId();
    const inputs = useRef<Partial<Record<CustomColorRole, HTMLInputElement>>>(
        {}
    );
    const problemId = (problem: ColorProblem) => `${id}-${problem}-problem`;
    return (
        <FieldSet className="rounded-lg border border-control p-4">
            <FieldLegend variant="label">{t('legend')}</FieldLegend>
            <FieldDescription>{t('hint')}</FieldDescription>
            <div className="grid gap-4 sm:grid-cols-3">
                {CUSTOM_COLOR_ROLES.map((role) => {
                    const problem = problems.find((p) => p === role);
                    return (
                        <Field key={role} data-invalid={!!problem || undefined}>
                            <FieldLabel htmlFor={`${id}-${role}`}>
                                {t(`roles.${role}`)}
                            </FieldLabel>
                            <div className="flex items-center gap-2">
                                <input
                                    ref={(el) => {
                                        if (el) inputs.current[role] = el;
                                    }}
                                    id={`${id}-${role}`}
                                    type="color"
                                    value={colors[role].toLowerCase()}
                                    onChange={(e) =>
                                        setColor(role, e.target.value)
                                    }
                                    aria-invalid={!!problem || undefined}
                                    aria-describedby={
                                        problem ? problemId(problem) : undefined
                                    }
                                    className="h-11 w-16 shrink-0 cursor-pointer rounded-md border border-control bg-transparent p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
                                />
                                <span
                                    aria-hidden
                                    className="font-mono text-sm text-muted-foreground"
                                >
                                    {colors[role]}
                                </span>
                            </div>
                        </Field>
                    );
                })}
            </div>
            {/* Announced as colours change; each warning names its fix. */}
            <div aria-live="polite" className="flex flex-col gap-2">
                {problems.map((problem) => (
                    <div
                        key={problem}
                        className="flex flex-col items-start gap-2 rounded-md border border-destructive p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <p
                            id={problemId(problem)}
                            className="flex items-start gap-2 text-sm"
                        >
                            <TriangleAlertIcon
                                aria-hidden
                                className="mt-0.5 size-4 shrink-0 text-destructive"
                            />
                            {t(`problems.${problem}`)}
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                fixColor(problem);
                                // The warning (and this button) goes away: stay on the colour.
                                inputs.current[problem]?.focus();
                            }}
                        >
                            {t(`fix.${problem}`)}
                        </Button>
                    </div>
                ))}
            </div>
        </FieldSet>
    );
}

export interface FillFromOrganizationProps {
    /** Signed-in members: their organizations, to fill in from. */
    organizations?: { handle: string; name: string }[];
    fill?: (handle: string) => void;
    filling?: boolean;
    /** Signed out: where "Sign in" goes (back here afterwards). */
    signInHref?: string;
    /** The last fill failed. */
    error?: boolean;
}

/** Fills the host, link, place and logo from one of your organizations, or offers to sign in. */
export function FillFromOrganization({
    organizations,
    fill,
    filling,
    signInHref,
    error,
}: FillFromOrganizationProps) {
    const t = useTranslations('Graphics');
    const id = useId();
    const [handle, setHandle] = useState(organizations?.[0]?.handle ?? '');

    if (!organizations?.length || !fill) {
        if (!signInHref) return null;
        return (
            <p className="text-sm">
                <Link
                    href={signInHref}
                    className="underline underline-offset-4"
                >
                    {t('fill.signIn')}
                </Link>{' '}
                {t('fill.signInHint')}
            </p>
        );
    }
    return (
        <div className="flex flex-col gap-2 rounded-lg border p-4">
            <Field>
                <FieldLabel htmlFor={`${id}-org`}>{t('fill.label')}</FieldLabel>
                <div className="flex flex-col gap-2 sm:flex-row">
                    {/* The browser's own arrow ignores padding, so draw our own. */}
                    <div className="relative min-w-0 flex-1">
                        <select
                            id={`${id}-org`}
                            value={handle}
                            onChange={(e) => setHandle(e.target.value)}
                            aria-describedby={`${id}-org-hint`}
                            className="h-9 w-full appearance-none rounded-md border border-control bg-transparent pr-9 pl-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
                        >
                            {organizations.map((org) => (
                                <option key={org.handle} value={org.handle}>
                                    {org.name}
                                </option>
                            ))}
                        </select>
                        <ChevronDownIcon
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        aria-disabled={filling || undefined}
                        onClick={() => !filling && fill(handle)}
                        {...track('graphic-fill')}
                    >
                        <WandSparklesIcon aria-hidden />
                        {t('fill.button')}
                    </Button>
                </div>
                <FieldDescription id={`${id}-org-hint`}>
                    {t('fill.hint')}
                </FieldDescription>
            </Field>
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {t('fill.error')}
                </p>
            )}
        </div>
    );
}

function PictureField({
    legend,
    hint,
    has,
    onPick,
    onRemove,
    labels,
}: {
    legend: string;
    hint: string;
    has: boolean;
    onPick: (file: File) => void;
    onRemove: () => void;
    labels: { pick: string; change: string; remove: string };
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const pickRef = useRef<HTMLButtonElement>(null);
    const hintId = useId();
    return (
        <FieldSet>
            <FieldLegend variant="label">{legend}</FieldLegend>
            <FieldDescription id={hintId}>{hint}</FieldDescription>
            <div className="flex flex-wrap gap-2">
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        // Let the same file be picked again later.
                        event.target.value = '';
                        if (file) onPick(file);
                    }}
                />
                <Button
                    ref={pickRef}
                    type="button"
                    variant="outline"
                    aria-describedby={hintId}
                    onClick={() => inputRef.current?.click()}
                >
                    <ImageIcon aria-hidden />
                    {has ? labels.change : labels.pick}
                </Button>
                {has && (
                    <Button
                        type="button"
                        variant="outline"
                        className="border-destructive text-destructive"
                        onClick={() => {
                            onRemove();
                            // The button goes away: keep focus on this field.
                            pickRef.current?.focus();
                        }}
                    >
                        <Trash2Icon aria-hidden />
                        {labels.remove}
                    </Button>
                )}
            </div>
        </FieldSet>
    );
}
