import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from '../Button/Button';
import { CoachMark, CoachMarkSurface, type CoachMarkArrow } from './CoachMark';

const meta = {
  title: 'Components/Coach Mark',
  component: CoachMarkSurface,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Coach Mark points at one part of the interface to teach a feature or walk
through an onboarding tour (Figma \`hellopc.coachmark\`, node 21357:760). It
replaces using Rich Tooltip for onboarding.

## Guidance

- Use one coach mark at a time, pointed at the control it explains.
- Keep it short: a title, one or two sentences, and at most two actions.
- Use \`stepper\` ("Step 1 of 4") only for real multi-step tours, and
  \`showClose\` so people can leave a tour early.
- Use \`badge\` (e.g. "New") for feature announcements.
- It is **not inverse**. Tooltips and toasts use \`color/inverse/*\`; coach marks
  sit on the container blur high surface with regular text and Buttons.
- The arrow has a rounded tip (no sharp points), and it sits on the edge
  facing the target. Figma \`arrow=left\` means the target is to the left, which
  is \`side="right"\` on the anchored \`CoachMark\`.

## Usage

\`\`\`tsx
// Anchored to a target (tours usually control \`open\`)
<CoachMark
  target={<Button>Store</Button>}
  open={step === 0}
  side="bottom"
  title="Lenovo Store"
  badge="New"
  stepper="Step 1 of 4"
  showClose
  primaryActionLabel="Next"
  onPrimaryAction={() => setStep(1)}
>
  Browse accessories and upgrades that work with your PC.
</CoachMark>

// Static card, e.g. in a layout or a spec
<CoachMarkSurface title="Lenovo Store" arrow="top start">…</CoachMarkSurface>
\`\`\`

## Design tokens used

| Part | Tokens |
| --- | --- |
| surface | \`--color-surface-container-blur-high\`, 45px backdrop blur (Figma 90) |
| edge | 1px inside \`--color-stroke-border-low\` |
| elevation | Figma \`elevation/5\`: 0 8 24 \`--color-elevation-drop-shadow-light\` + 0 4 48 \`--color-elevation-drop-shadow-heavy\` |
| shape | 24px radius (\`--radius-400\`), soft 20 × 12px arrow, 34px from the corner at start / end |
| padding / gaps | \`--spacing-400\` \`--spacing-500\`, \`--spacing-300\`, \`--spacing-100\` |
| title | \`--type-size-subtitle\`, \`--font-weight-medium\`, \`--color-content-primary\` |
| body / stepper | \`--type-size-body\`, \`--color-content-secondary\` |
| badge / actions | \`Badge\` (primary solid), \`Button\` (secondary ghost + primary), \`IconButton\` close |

In win hct the surface maps to Window with a WindowText edge, so the whole
outline, arrow included, stays visible in every contrast theme.

## Accessibility

- \`CoachMark\` is a Radix Popover (\`role="dialog"\`), labelled by its title and
  described by its body. Focus moves into it when it opens.
- Escape closes it. Outside presses don't, so a tour isn't lost by accident
  (\`dismissOnOutsideClick\` turns that on).
- The close IconButton has an accessible name (\`closeLabel\`, default "Close").
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    title: 'Lenovo Store',
    children: 'Browse accessories and upgrades that work with your PC.',
    badge: 'New',
    secondaryActionLabel: 'Got it',
    primaryActionLabel: 'Visit store',
    arrow: 'none',
  },
  argTypes: {
    arrow: {
      control: 'select',
      options: [
        'none', 'top start', 'top', 'top end', 'bottom start', 'bottom', 'bottom end',
        'left start', 'left', 'left end', 'right start', 'right', 'right end',
      ],
    },
  },
} satisfies Meta<typeof CoachMarkSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [(S) => <div style={{ padding: 32 }}><S /></div>],
};

export const TourStep: Story = {
  args: {
    badge: undefined,
    title: 'Check your battery',
    children: 'See charge level, health and charging mode at a glance.',
    stepper: 'Step 1 of 4',
    showClose: true,
    secondaryActionLabel: 'Skip',
    primaryActionLabel: 'Next',
    arrow: 'top start',
  },
  decorators: [(S) => <div style={{ padding: 32 }}><S /></div>],
};

const PLACEMENTS: CoachMarkArrow[] = [
  'top start', 'top', 'top end',
  'bottom start', 'bottom', 'bottom end',
  'left start', 'left', 'left end',
  'right start', 'right', 'right end',
];

export const ArrowPlacements: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'All 12 Figma `arrow` placements plus `none`. The arrow is part of one outline with the surface, so the blur, edge and shadow follow it.',
      },
    },
  },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 400px)', gap: 48, padding: 48 }}>
      <CoachMarkSurface {...args} arrow="none" style={{ gridColumn: '1 / -1' }} />
      {PLACEMENTS.map((arrow) => (
        <CoachMarkSurface key={arrow} {...args} arrow={arrow} title={`arrow=${arrow}`} badge={undefined} />
      ))}
    </div>
  ),
};

const TOUR = [
  { side: 'bottom', align: 'start', title: 'Lenovo Store', body: 'Browse accessories and upgrades that work with your PC.' },
  { side: 'bottom', align: 'center', title: 'Battery', body: 'See charge level, health and charging mode at a glance.' },
  { side: 'left', align: 'center', title: 'Settings', body: 'Change device settings in one place.' },
] as const;

export const AnchoredTour: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`CoachMark` anchors the card to a target and flips the arrow to face it. Next walks a three-step tour; Escape or the close button ends it.',
      },
    },
  },
  render: () => {
    const [step, setStep] = React.useState<number | null>(0);
    const targets = ['Store', 'Battery', 'Settings'];
    return (
      <div style={{ display: 'flex', gap: 160, padding: '48px 64px 260px 64px', alignItems: 'flex-start' }}>
        {targets.map((label, i) => {
          const s = TOUR[i];
          return (
            <CoachMark
              key={label}
              target={<Button intent="secondary">{label}</Button>}
              open={step === i}
              onOpenChange={(o) => !o && setStep(null)}
              side={s.side}
              align={s.align}
              title={s.title}
              badge={i === 0 ? 'New' : undefined}
              stepper={`Step ${i + 1} of ${targets.length}`}
              showClose
              secondaryActionLabel={i === 0 ? 'Skip' : 'Back'}
              onSecondaryAction={() => setStep(i === 0 ? null : i - 1)}
              primaryActionLabel={i === targets.length - 1 ? 'Done' : 'Next'}
              onPrimaryAction={() => setStep(i === targets.length - 1 ? null : i + 1)}
            >
              {s.body}
            </CoachMark>
          );
        })}
        {step === null ? (
          <Button size="md" onClick={() => setStep(0)}>Restart tour</Button>
        ) : null}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole('dialog', { name: 'Lenovo Store' });
    await waitFor(() => expect(dialog).toBeVisible());
  },
};
