import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import styled from 'styled-components';
import { Clipboard } from 'lucide-react';

import { InlineNotification, type InlineNotificationStatus } from './InlineNotification';

const STATUSES: InlineNotificationStatus[] = ['info', 'success', 'warning', 'error', 'neutral', 'ai'];

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const meta = {
  title: 'Components/Inline Notification',
  component: InlineNotification,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A message that sits **in the page flow**, next to the content it is about
(Figma \`hellopc.inline.notification\`, new in the dev kit with hello pc 1.4.0).
It doesn't float, doesn't time out, and isn't part of a notification center:
use Toast for short-lived feedback and Notification for a notification-center
list.

Every color, spacing and radius value resolves from hello pc token custom
properties, so the **Theme** toolbar re-themes every example, including the four
Windows high contrast themes.

## Usage

\`\`\`tsx
<InlineNotification
  status="info"
  title="Sync paused"
  description="Reconnect to keep your files up to date."
  primaryActionLabel="Reconnect"
  secondaryActionLabel="Learn more"
  onDismiss={() => setOpen(false)}
/>

<InlineNotification
  status="ai"
  layout="compact"
  title="Clipboard Enhanced Search"
  description="Search what you copied with AI."
  primaryActionLabel="Try it"
/>
\`\`\`

## Statuses and layouts

- **Statuses:** \`info\`, \`success\`, \`warning\`, \`error\`, \`neutral\`, and \`ai\`.
  \`ai\` uses the AI segment gradient surface (\`segment\`, default consumer) and
  the AI search glyph. Use it for messages about an AI feature.
- **\`stacked\`** (default): text on top, then a primary fill + secondary ghost
  action row lined up with the text.
- **\`compact\`**: one row with a single secondary fill action before the close
  button, for short messages in narrow spots.
- **Icon slot:** \`icon\` replaces the status glyph with any 24px glyph, or
  \`null\` hides it.

## Design tokens used

| Part | Tokens |
| --- | --- |
| Surface | \`--color-surface-on-container-high\`; \`ai\`: \`--color-ai-<segment>-surface-start\` → \`-end\` gradient |
| Edge | 1px inside \`--color-stroke-border-low\` |
| Shape | \`--radius-300\`, \`--spacing-300\` padding |
| Gaps | stacked rows \`--spacing-200\`; icon ↔ text and compact items \`--spacing-300\`; title ↔ description \`--spacing-075\`; actions \`--spacing-100\` |
| Title | \`--color-content-primary\`, \`--type-size-subject\` medium |
| Description | \`--color-content-secondary\`, \`--type-size-body\` regular |
| Status glyph | ModalIcon colors (\`--color-info-fill\`, \`--color-success-fill\`, …); \`ai\` glyph \`--color-content-on-surface\` |

## Accessibility

- It renders a plain \`<div>\`. When it appears because of something the person
  did, add \`role="status"\` (or \`role="alert"\` for an error) so screen readers
  announce it. Don't add a role to messages that are there on page load.
- The status glyph is decorative; the title carries the meaning, so always
  write a title that says what happened.
- The close button is an IconButton with the accessible name from
  \`dismissLabel\` (default "Dismiss").

## Do / Don't

| Do | Don't |
| --- | --- |
| Put it right next to the content it is about. | Use it for transient "saved" feedback — that's Toast. |
| Use \`compact\` for one short line and one action. | Squeeze two actions into \`compact\`. |
| Use \`ai\` only for messages about AI features. | Use \`ai\` to make an ordinary message stand out. |
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    status: 'info',
    layout: 'stacked',
    title: 'Notification title',
    description: 'Supporting text that explains what happened and what the person can do next.',
    primaryActionLabel: 'Primary',
    secondaryActionLabel: 'Secondary',
    onPrimaryAction: fn(),
    onSecondaryAction: fn(),
    onDismiss: fn(),
  },
  argTypes: {
    status: { control: 'inline-radio', options: STATUSES, table: { category: 'Appearance' } },
    layout: { control: 'inline-radio', options: ['stacked', 'compact'], table: { category: 'Appearance' } },
    segment: {
      control: 'inline-radio',
      options: ['consumer', 'commercial', 'internal'],
      table: { category: 'Appearance' },
    },
    title: { control: 'text', table: { category: 'Content' } },
    description: { control: 'text', table: { category: 'Content' } },
    icon: { control: false, table: { category: 'Content' } },
    actions: { control: false, table: { category: 'Content' } },
    primaryActionLabel: { control: 'text', table: { category: 'Content' } },
    secondaryActionLabel: { control: 'text', table: { category: 'Content' } },
    dismissLabel: { control: 'text', table: { category: 'Accessibility' } },
    onPrimaryAction: { action: 'primary action', table: { category: 'Events' } },
    onSecondaryAction: { action: 'secondary action', table: { category: 'Events' } },
    onDismiss: { action: 'dismiss', table: { category: 'Events' } },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 632, maxWidth: '100%', padding: 24, boxSizing: 'border-box' }}>{Story()}</div>
    ),
  ],
} satisfies Meta<typeof InlineNotification>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Interactive playground — drive every prop from the Controls panel below. */
export const Playground: Story = {};

/** Every status in the stacked layout. */
export const Statuses: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stack>
      {STATUSES.map((status) => (
        <InlineNotification key={status} {...args} status={status} title={`Status: ${status}`} />
      ))}
    </Stack>
  ),
};

/** Compact: one row, one secondary fill action. */
export const Compact: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stack>
      {STATUSES.map((status) => (
        <InlineNotification
          key={status}
          {...args}
          layout="compact"
          status={status}
          title={`Status: ${status}`}
          primaryActionLabel="Action"
        />
      ))}
    </Stack>
  ),
};

/** The icon slot: a custom glyph, or none. */
export const IconSlot: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stack>
      <InlineNotification {...args} status="ai" icon={<Clipboard />} title="Clipboard Enhanced Search" />
      <InlineNotification {...args} icon={null} title="No icon" />
    </Stack>
  ),
};

/** QA matrix — status × layout. Audit under every theme via the toolbar. */
export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stack>
      {(['stacked', 'compact'] as const).flatMap((layout) =>
        STATUSES.map((status) => (
          <InlineNotification
            key={`${layout}-${status}`}
            {...args}
            layout={layout}
            status={status}
            title={`${status} · ${layout}`}
          />
        )),
      )}
    </Stack>
  ),
};

/** The actions and close button fire their handlers. */
export const ActionsFire: Story = {
  parameters: { controls: { disable: true } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Primary' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Secondary' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(args.onPrimaryAction).toHaveBeenCalledTimes(1);
    await expect(args.onSecondaryAction).toHaveBeenCalledTimes(1);
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
};
