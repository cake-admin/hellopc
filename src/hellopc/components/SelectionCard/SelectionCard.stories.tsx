import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Columns2, LayoutGrid, Monitor, Moon, Square, Sun } from 'lucide-react';

import {
  SelectionCard,
  SelectionCardCheckboxGroup,
  SelectionCardRadioGroup,
  type SelectionCardLayout,
} from './SelectionCard';

/** A simple token-colored picture, sized per layout. */
const Picture = ({ icon, height = 80, width }: { icon: React.ReactNode; height?: number; width?: number }) => (
  <span
    style={{
      display: 'flex',
      flex: width ? 'none' : 1,
      width,
      height,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 'var(--radius-150)',
      background: 'var(--color-surface-on-container)',
      color: 'var(--color-content-primary)',
    }}
  >
    {icon}
  </span>
);

const pictureFor = (layout: SelectionCardLayout, icon: React.ReactNode) =>
  layout === 'tile' ? (
    <Picture icon={icon} />
  ) : layout === 'compact' ? (
    <Picture icon={icon} height={56} />
  ) : (
    <Picture icon={icon} height={40} width={72} />
  );

const LAYOUTS = [
  { value: 'single', label: 'Single', description: 'One window fills the screen.', icon: <Square /> },
  { value: 'split', label: 'Split', description: 'Two windows side by side.', icon: <Columns2 /> },
  { value: 'grid', label: 'Grid', description: 'Four windows, one per corner.', icon: <LayoutGrid /> },
];

const cards = (layout: SelectionCardLayout, { description = false } = {}) =>
  LAYOUTS.map((o) => (
    <SelectionCard
      key={o.value}
      value={o.value}
      label={o.label}
      description={description ? o.description : undefined}
      graphic={pictureFor(layout, o.icon)}
    />
  ));

const Stack = ({ children, width }: { children: React.ReactNode; width?: number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width, maxWidth: '100%' }}>{children}</div>
);

const GroupLabel = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <span
    id={id}
    style={{
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--type-size-body)',
      fontWeight: 'var(--font-weight-bold)',
      color: 'var(--color-content-primary)',
    }}
  >
    {children}
  </span>
);

const meta = {
  title: 'Components/Selection Card',
  component: SelectionCardRadioGroup,
  subcomponents: { SelectionCard, SelectionCardCheckboxGroup },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A card that is a choice (Figma \`hellopc.selection.card\`, node 22061:1769). Use
it for 2 to 6 options where a graphic explains the difference better than words:
layouts, presets, modes, device setups. For plain text options use **Radio** or
**Checkbox**, to open content or navigate use **Card**, and to turn one setting
on or off use **Switch**.

Every color, radius, spacing and type value resolves from the hello pc design
tokens as CSS custom properties, whose names mirror the Figma variables. The
**Theme** toolbar toggle re-themes every example on this page live; nothing is
hardcoded.

The group decides the behavior. **\`SelectionCardRadioGroup\`** picks exactly one
card and **\`SelectionCardCheckboxGroup\`** picks any number; both hold
**\`SelectionCard\`** options and work controlled or uncontrolled. The whole card
is the control (a Radix \`RadioGroup.Item\` or \`Checkbox.Root\`), so the radio or
checkbox drawn inside is only a picture of the state. \`layout\` and
\`showControl\` are set on the group because every card in a group looks the same.

## Usage

\`\`\`tsx
<SelectionCardRadioGroup defaultValue="split" aria-labelledby="layout-label">
  <SelectionCard value="single" label="Single" graphic={<SingleArt />} />
  <SelectionCard value="split" label="Split" graphic={<SplitArt />} />
</SelectionCardRadioGroup>

// Any number of cards
<SelectionCardCheckboxGroup defaultValue={['mail']} aria-label="Apps to pin">…</SelectionCardCheckboxGroup>

// Compact or row layout
<SelectionCardRadioGroup layout="compact" aria-label="Theme">…</SelectionCardRadioGroup>

// No radio or checkbox: a check badge marks the selection
<SelectionCardRadioGroup layout="compact" showControl={false} aria-label="Theme">…</SelectionCardRadioGroup>

// Supporting text, and one disabled option
<SelectionCard value="grid" label="Grid" description="Four windows." graphic={<GridArt />} disabled />
\`\`\`

## Design tokens used

| Part · state | Tokens |
| --- | --- |
| Surface | \`--color-surface-container\`, \`--elevation-0\`, \`--border-width-100\` \`--color-stroke-border-low\` |
| Hover | \`--color-stroke-border\`, \`--elevation-1\` |
| Pressed | \`--color-surface-on-container\`, \`--color-stroke-border-high\`, \`--elevation-0\` |
| Selected | \`--color-surface-primary-tint\`, \`--border-width-200\` \`--color-control-selected-fill\` (hover \`-hover\`, pressed \`-press\`) |
| Focus ring | \`--border-width-200\` \`--color-control-focus-ring\`, 1px gap |
| Label / description | \`--color-content-primary\` / \`--color-content-secondary\`, \`--type-size-body\`; label \`--font-weight-bold\` (tile) or \`--font-weight-medium\` |
| Selected badge | \`--color-control-selected-fill\` with a \`--color-control-on-selected\` check |
| Disabled | text, selected border and badge \`--color-content-disabled\`; graphic at 40% |
| Radius | \`--radius-300\` (tile), \`--radius-200\` (compact, row) |
| Padding / gap | \`--spacing-200\` (row inline \`--spacing-300\`); gap \`--spacing-200\` (compact \`--spacing-100\`) |
| Space between cards | \`--spacing-300\` tile, \`--spacing-200\` compact, \`--spacing-100\` row |

In win hct the tint is Window and the border is Highlight, so the checked radio
or checkbox stays visible on a selected card.

## Accessibility

- Radix provides the roles and keyboard. Radio cards: one tab stop, arrow keys
  move the selection. Checkbox cards: each card is a tab stop and Space toggles it.
- **Name the group.** Point \`aria-labelledby\` at a visible label, or pass
  \`aria-label\` when there isn't one.
- \`label\` is the card's accessible name and \`description\` is announced after
  it. The graphic is hidden from assistive tech, so never let it carry meaning
  the text doesn't.
- Selection never relies on color alone: the control or badge, the border weight
  and the fill all change.
- The focus ring is drawn on \`:focus-visible\` and never removed.

## Do / Don't

| Do | Don't |
| --- | --- |
| Use for 2 to 6 options a picture makes clearer. | Use for long lists or plain text options. |
| Preselect a sensible default in a radio group. | Leave a radio group empty when a default is obvious. |
| Keep compact labels to one or two words. | Put a sentence in a 112px card. |
| Keep the whole card one target. | Put buttons or links inside a card. |
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    defaultValue: 'split',
    layout: 'tile',
    showControl: true,
    disabled: false,
    'aria-label': 'Window layout',
    onValueChange: fn(),
    children: null,
  },
  argTypes: {
    children: { control: false, table: { category: 'Content' } },
    'aria-label': { control: 'text', table: { category: 'Content' } },
    'aria-labelledby': { control: 'text', table: { category: 'Content' } },
    name: { control: 'text', table: { category: 'Content' } },
    layout: {
      control: 'inline-radio',
      options: ['tile', 'compact', 'row'],
      table: { category: 'Appearance' },
    },
    showControl: { control: 'boolean', table: { category: 'Appearance' } },
    value: { control: 'text', table: { category: 'State' } },
    defaultValue: { control: 'text', table: { category: 'State' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    required: { control: 'boolean', table: { category: 'State' } },
    onValueChange: { action: 'valueChange', table: { category: 'Events' } },
  },
} satisfies Meta<typeof SelectionCardRadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Interactive playground — drive every prop from the Controls panel below. */
export const Playground: Story = {
  render: (args) => (
    <Stack width={800}>
      <SelectionCardRadioGroup {...args}>{cards(args.layout ?? 'tile')}</SelectionCardRadioGroup>
    </Stack>
  ),
};

/** Pick one with a radio group, or any number with a checkbox group. */
export const SingleAndMultiple: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack width={800}>
      <GroupLabel id="sc-one">Window layout</GroupLabel>
      <SelectionCardRadioGroup defaultValue="split" aria-labelledby="sc-one">
        {cards('tile')}
      </SelectionCardRadioGroup>
      <GroupLabel id="sc-many">Layouts to show in the menu</GroupLabel>
      <SelectionCardCheckboxGroup defaultValue={['single', 'grid']} aria-labelledby="sc-many">
        {cards('tile')}
      </SelectionCardCheckboxGroup>
    </Stack>
  ),
};

/**
 * `tile` suits rows of 2 to 4, `compact` suits 4 or more options or tight space,
 * and `row` suits lists, side sheets and narrow panes.
 */
export const Layouts: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack width={800}>
      <SelectionCardRadioGroup layout="tile" defaultValue="single" aria-label="Tile layout">
        {cards('tile')}
      </SelectionCardRadioGroup>
      <SelectionCardRadioGroup layout="compact" defaultValue="single" aria-label="Compact layout">
        {cards('compact')}
      </SelectionCardRadioGroup>
      <div style={{ width: 392 }}>
        <SelectionCardRadioGroup layout="row" defaultValue="single" aria-label="Row layout">
          {cards('row')}
        </SelectionCardRadioGroup>
      </div>
    </Stack>
  ),
};

/**
 * With `showControl={false}` a check badge, the border and the tint mark the
 * selected card. Use it for compact pickers where the graphic carries the meaning.
 */
export const WithoutControl: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <SelectionCardRadioGroup layout="compact" showControl={false} defaultValue="light" aria-label="Theme">
      <SelectionCard value="light" label="Light" graphic={<Picture icon={<Sun />} height={56} />} />
      <SelectionCard value="dark" label="Dark" graphic={<Picture icon={<Moon />} height={56} />} />
      <SelectionCard value="system" label="System" graphic={<Picture icon={<Monitor />} height={56} />} />
    </SelectionCardRadioGroup>
  ),
};

/** A `description` adds a line under the label. The graphic is optional. */
export const Content: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack width={800}>
      <SelectionCardRadioGroup defaultValue="split" aria-label="With descriptions">
        {cards('tile', { description: true })}
      </SelectionCardRadioGroup>
      <div style={{ width: 392 }}>
        <SelectionCardRadioGroup layout="row" defaultValue="split" aria-label="Without graphics">
          {LAYOUTS.map((o) => (
            <SelectionCard key={o.value} value={o.value} label={o.label} description={o.description} />
          ))}
        </SelectionCardRadioGroup>
      </div>
    </Stack>
  ),
};

/** Disable one card, or the whole group. Text uses `--color-content-disabled` and the graphic drops to 40%. */
export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack width={800}>
      <SelectionCardRadioGroup defaultValue="single" aria-label="One card disabled">
        <SelectionCard value="single" label="Single" graphic={<Picture icon={<Square />} />} />
        <SelectionCard value="split" label="Split" graphic={<Picture icon={<Columns2 />} />} disabled />
      </SelectionCardRadioGroup>
      <SelectionCardCheckboxGroup disabled defaultValue={['single']} aria-label="Group disabled">
        {cards('tile')}
      </SelectionCardCheckboxGroup>
    </Stack>
  ),
};

/** QA matrix: control × layout × selected × disabled. Audit it in every theme with the **Theme** toolbar. */
export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack width={800}>
      {(['tile', 'compact', 'row'] as const).map((layout) =>
        (['radio', 'checkbox', 'none'] as const).map((control) => {
          const name = `${layout} ${control}`;
          const options = (
            <>
              <SelectionCard value="on" label="Option label" graphic={pictureFor(layout, <Square />)} />
              <SelectionCard value="off" label="Option label" graphic={pictureFor(layout, <Columns2 />)} />
              <SelectionCard value="off-disabled" label="Option label" graphic={pictureFor(layout, <LayoutGrid />)} disabled />
            </>
          );
          return control === 'radio' ? (
            <SelectionCardRadioGroup key={name} layout={layout} defaultValue="on" aria-label={name}>
              {options}
            </SelectionCardRadioGroup>
          ) : (
            <SelectionCardCheckboxGroup
              key={name}
              layout={layout}
              showControl={control === 'checkbox'}
              defaultValue={['on', 'on-disabled']}
              aria-label={name}
            >
              {options}
              <SelectionCard value="on-disabled" label="Option label" graphic={pictureFor(layout, <Square />)} disabled />
            </SelectionCardCheckboxGroup>
          );
        }),
      )}
    </Stack>
  ),
};

/** Pure interaction test (hidden from the docs page). */
export const RadioCardsSelectOne: Story = {
  tags: ['!autodocs'],
  render: (args) => <SelectionCardRadioGroup {...args}>{cards('tile')}</SelectionCardRadioGroup>,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Grid' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('grid');
    await expect(canvas.getByRole('radio', { name: 'Grid' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Split' })).not.toBeChecked();
    // The group wraps, so the next card after the last is the first.
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Single' })).toHaveFocus();
  },
};

const onManyChange = fn();

/** Pure interaction test (hidden from the docs page). */
export const CheckboxCardsToggle: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SelectionCardCheckboxGroup defaultValue={['split']} onValueChange={onManyChange} aria-label="Layouts">
      {cards('tile', { description: true })}
    </SelectionCardCheckboxGroup>
  ),
  play: async ({ canvasElement }) => {
    onManyChange.mockClear();
    const canvas = within(canvasElement);
    const grid = canvas.getByRole('checkbox', { name: 'Grid' });
    await expect(grid).toHaveAccessibleDescription('Four windows, one per corner.');
    await userEvent.click(grid);
    await expect(onManyChange).toHaveBeenLastCalledWith(['split', 'grid']);
    await userEvent.keyboard(' ');
    await expect(onManyChange).toHaveBeenLastCalledWith(['split']);
    await expect(grid).not.toBeChecked();
  },
};

/** Pure interaction test (hidden from the docs page). */
export const CompactBadgeClearsLabel: Story = {
  tags: ['!autodocs'],
  render: () => (
    <SelectionCardRadioGroup layout="compact" showControl={false} defaultValue="a" aria-label="No graphic">
      <SelectionCard value="a" label="Automatic" />
    </SelectionCardRadioGroup>
  ),
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole('radio', { name: 'Automatic' });
    const badge = card.querySelector('svg')!.parentElement!.getBoundingClientRect();
    const label = card.querySelector('[id$="-label"]')!.getBoundingClientRect();
    await expect(label.top).toBeGreaterThanOrEqual(badge.bottom);
  },
};
