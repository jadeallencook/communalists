import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { ExplainerSection } from './explainer-section';

const meta = {
    title: 'Components/Organisms/Explainer Section',
    component: ExplainerSection,
    parameters: { layout: 'fullscreen' },
    args: {
        title: 'What is mutual aid?',
        intro: 'Mutual aid is people sharing with each other as equals.',
        points: [
            {
                id: 'everyone',
                title: 'Everyone gives and gets.',
                body: "You don't need a lot to take part.",
            },
            {
                id: 'members',
                title: 'Run by the people in it.',
                body: 'Groups are run by their members.',
            },
            {
                id: 'local',
                title: 'Close to home.',
                body: 'Most groups work in one neighborhood or city.',
            },
        ],
        action: (
            <a href="#" className="w-fit font-medium underline">
                Read more about mutual aid
            </a>
        ),
    },
} satisfies Meta<typeof ExplainerSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** No link: the section still reads as a whole. */
export const WithoutAction: Story = { args: { action: undefined } };

/** Long points wrap within their column and stack on phones. */
export const LongText: Story = {
    args: {
        intro: 'Mutual aid is people sharing with each other as equals. '.repeat(
            4
        ),
        points: [
            {
                id: 'everyone',
                title: 'Everyone gives and gets, whatever they have to offer.',
                body: "You don't need a lot to take part. Everyone has something to share, and everyone needs something sometimes. ".repeat(
                    2
                ),
            },
            {
                id: 'members',
                title: 'Run by the people in it.',
                body: 'Groups are run by their members, not by an agency or a company.',
            },
            {
                id: 'local',
                title: 'Close to home.',
                body: 'Most groups work in one neighborhood or city, so the people you meet live near you.',
            },
        ],
    },
};
