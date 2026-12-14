import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, fn } from 'storybook/test';
import { ArrowRight, Plus } from 'lucide-react';

import { Button } from './Button';

const meta = {
  title: 'Components/Button/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
The hello pc action trigger — pill-shaped and token-driven.

Pick emphasis by importance: **fill** is the single main action in a view;
**outline** and **tonal** are secondary emphasis; **ghost** is the lowest —
dense UIs, toolbars, and inline actions. Cross any of those with an **intent**
(\`primary\` indigo / \`secondary\` ink / \`destructive\` error) and a **size**
(\`xs\`–\`lg\`). Use \`destructive\` only for actions that delete data or can't be
undone, and keep a non-destructive way out next to it. On inverse surfaces
(toasts, snackbars, tooltips) set \`tone="inverse"\`.

Every color, radius, spacing, and type value resolves from the hello pc design
tokens as CSS custom properties (\`--color-*\`, \`--space-*\`, \`--radius-*\`,
\`--type-*\`), whose names mirror the Figma variables 1:1 — nothing is
hardcoded, so the **Theme** toolbar toggle re-themes every example on this
page live via \`[data-theme]\`.

Always renders a real \`<button type="button">\`. Icon-only buttons are
intentionally unsupported here — that's the separate IconButton component.

## Usage

\`\`\`tsx
<Button>Save changes</Button>
<Button intent="secondary">Cancel</Button>
<Button variant="outline">Preview</Button>
<Button variant="tonal">Duplicate</Button>
<Button variant="ghost">Dismiss</Button>
<Button size="lg" fullWidth>Continue</Button>
<Button startIcon={<Plus />}>Add item</Button>
<Button intent="destructive">Delete profile</Button>
<Button tone="inverse" size="sm">Undo</Button>
\`\`\`

## Design tokens used

Custom-property names mirror the Figma variables (\`color/primary/primaryHover\`
⇄ \`--color-primary-fill-hover\`).

| Variant · intent | Background | Text | Hover / Press |
| --- | --- | --- | --- |
| fill · primary | \`--color-button-primary-fill\` + \`--border-width-100\` \`--color-button-primary-border\` inset stroke | \`--color-button-on-primary-fill\` (hover/press \`--color-content-on-primary\`) | \`--color-primary-fill-hover\` / \`-press\` |
| fill · secondary | \`--color-button-secondary-fill\` + 1px \`--color-button-secondary-border\` | \`--color-button-on-secondary-fill\` (hover/press \`--color-content-inverse\`) | \`--color-secondary-fill-hover\` / \`-press\` (focus \`--color-surface-inverse-container\`) |
| outline · primary | transparent + 2px \`--color-button-primary-outline\` (hover 2px \`--color-primary-fill\`) | \`--color-button-primary-text\` (hover/press \`--color-on-tint-primary-fill\`) | \`--color-primary-overlay\` / \`-overlay-hover\` |
| outline · secondary | transparent + 2px \`--color-button-secondary-outline\` (hover 2px \`--color-surface-inverse-container\`) | \`--color-button-secondary-text\` (hover/press \`--color-on-tint-surface-inverse-container\`) | \`--color-secondary-overlay\` / \`-overlay-hover\` |
| tonal · primary | \`--color-button-tonal-fill\` + 1px \`--color-button-tonal-border\` | \`--color-button-on-tonal-fill\` (hover/press \`--color-content-on-tonal\`) | \`--color-tonal-overlay-hover\` / \`-press\` |
| tonal · secondary | \`--color-button-secondary-tonal-fill\` + 1px border | \`--color-button-on-secondary-tonal-fill\` (hover/press \`--color-on-tint-on-tonal-secondary\`) | \`--color-tonal-secondary-overlay-hover\` / \`-press\` |
| ghost · primary | transparent | \`--color-button-primary-text\` (hover/press \`--color-on-tint-primary-fill\`) | \`--color-primary-overlay\` / \`-overlay-hover\` |
| ghost · secondary | transparent | \`--color-button-secondary-text\` (label underlined; hover/press \`--color-on-tint-surface-inverse-container\`) | \`--color-secondary-overlay\` / \`-overlay-hover\` |
| fill · destructive | \`--color-button-destructive-fill\` + 1px \`--color-button-destructive-border\` | \`--color-button-on-destructive-fill\` (hover/press \`--color-on-tint-inverse\`) | \`--color-error-fill-hover\` / \`-press\` |
| outline · destructive | transparent + \`--border-width-200\` \`--color-button-destructive-outline\` inset stroke | \`--color-button-destructive-text\` (hover/press \`--color-on-tint-error-text\`) | \`--color-error-overlay-hover\` / \`-overlay-press\` (focus \`-overlay\`) |
| tonal · destructive | \`--color-button-destructive-tonal-fill\` + 1px \`--color-button-destructive-tonal-border\` | \`--color-button-on-destructive-tonal-fill\` (hover/press \`--color-on-tint-error-text\`) | \`…-overlay-hover\` / \`…-overlay-press\` |
| ghost · destructive | transparent | \`--color-button-destructive-text\` (hover/press \`--color-on-tint-error-text\`) | \`--color-error-overlay-hover\` / \`-overlay-press\` (focus \`-overlay\`) |
| inverse · fill · primary | \`--color-inverse-button-primary-fill\` + \`--color-inverse-button-primary-border\` | \`--color-inverse-button-on-primary-fill\` (hover/press/focus \`--color-inverse-content-on-primary\`) | \`--color-inverse-primary-fill-hover\` / \`-press\` |
| inverse · ghost · secondary | transparent | \`--color-inverse-content-primary\` (underlined; hover/press \`--color-on-tint-inverse-surface-container\`) | \`--color-inverse-secondary-overlay\` / \`-overlay-hover\` |
| disabled · fill / tonal | \`--color-disabled-fill\` | \`--color-disabled-fill-inverse\` | — |
| disabled · outline / ghost | transparent (outline ring \`--color-content-disabled\`) | \`--color-content-disabled\` | — |
| disabled · inverse | \`--color-inverse-disabled-fill\` (fill) | \`--color-inverse-disabled-fill-inverse\` | — |

(\`…\` = the same family prefix as the row's background.) Shape is
\`--radius-1000\`; the focus ring is a \`--border-width-300\` \`--color-primary-fill\`
(\`--color-inverse-primary-fill\` when inverse) outline drawn at −2px inset;
icon↔label gap is \`--spacing-100\` (\`--spacing-050\` at sm and tonal·md); per-size
paddings use \`--spacing-050\`…\`--spacing-400\`.

**Icon sizes** (Figma "Icon Size Guidance"): the icon slot is 18px
(\`--spacing-350\`) for \`xs\` and \`sm\`, 24px (\`--spacing-500\`) for \`md\` and \`lg\`.
Pass glyphs without a size — the slot sizes them.

In win hct every button at rest, destructive included, uses ButtonFace with a
ButtonText border and label (the native Windows look). Windows has no error
system color, so the label says what is destructive. Hover, press and focus use
Highlight with HighlightText.

## Accessibility

- The focus-visible ring is drawn as an \`::after\` overlay — focus is restyled,
  never removed.
- Disabled uses the native \`disabled\` attribute (plus a styling hook for
  \`[aria-disabled='true']\`).
- Icons are decorative: the text label always carries the accessible name.
- The **ghost · secondary** button has a persistent label underline. With no
  background or border, color alone would set it apart, so the underline is the
  required non-color affordance (WCAG 1.4.1 Use of Color).

## Do / Don't

| Do | Don't |
| --- | --- |
| Use one fill button per view — the single main action. | Stack several fill buttons; demote the rest to outline/tonal/ghost. |
| Use \`destructive\` for deletes and irreversible actions, with a Cancel beside it. | Use red for emphasis on an ordinary action. |
| Use \`tone="inverse"\` on inverse surfaces (toasts, tooltips). | Put a default-tone button on an inverse surface. |
| Use ghost in dense UIs: toolbars, table rows, inline actions. | Use ghost for the primary call-to-action. |
| Always pass a visible text label. | Build icon-only buttons with this component — that's IconButton. |
| Disable with nearby context explaining why. | Hide the main action while it's unavailable. |
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    children: 'Button',
    size: 'md',
    intent: 'primary',
    variant: 'fill',
    fullWidth: false,
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text', table: { category: 'Content' } },
    startIcon: { control: false, table: { category: 'Content' } },
    endIcon: { control: false, table: { category: 'Content' } },
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md', 'lg'],
      table: { category: 'Appearance' },
    },
    intent: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'destructive'],
      table: { category: 'Appearance' },
    },
    tone: {
      control: 'inline-radio',
      options: ['default', 'inverse'],
      table: { category: 'Appearance' },
    },
    variant: {
      control: 'inline-radio',
      options: ['fill', 'outline', 'tonal', 'ghost'],
      table: { category: 'Appearance' },
    },
    fullWidth: { control: 'boolean', table: { category: 'Appearance' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    ref: { table: { disable: true } },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const Row = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>{children}</div>
);
const Stack = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>{children}</div>
);

/** Interactive playground — drive every prop from the Controls panel below. */
export const Playground: Story = {};

export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The four emphasis treatments across both intents. Reach for the ' +
          'strongest emphasis the action deserves and no more: one **fill** per ' +
          'view, **outline**/**tonal** for supporting actions, **ghost** where ' +
          'the UI is dense and the action is incidental.',
      },
    },
  },
  render: () => (
    <Stack>
      {(['fill', 'outline', 'tonal', 'ghost'] as const).map((variant) => (
        <Row key={variant}>
          <Button intent="primary" variant={variant}>
            Primary {variant}
          </Button>
          <Button intent="secondary" variant={variant}>
            Secondary {variant}
          </Button>
        </Row>
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Four heights: `xs` 24px, `sm` 32px, `md` 40px (default), `lg` 48px — ' +
          'all bold, with the type stepping 12px (`caption`) at xs/sm, 14px ' +
          '(`body`) at md, 16px (`subject`) at lg.',
      },
    },
  },
  render: () => (
    <Row>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Button key={size} size={size}>
          Size {size}
        </Button>
      ))}
    </Row>
  ),
};

export const WithIcons: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Leading (`startIcon`) and trailing (`endIcon`) icons. The slot sizes ' +
          'the glyph per the Figma icon-size guidance: **18×18 for `xs` and ' +
          '`sm`**, **24×24 for `md` and `lg`** — so pass icons without a size. ' +
          'Icons are decorative — the label carries the accessible name, so ' +
          'never omit it. Icon-only actions belong to the separate IconButton ' +
          'component.',
      },
    },
  },
  render: () => (
    <Stack>
      <Row>
        {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
          <Button key={size} size={size} startIcon={<Plus />}>
            Add item
          </Button>
        ))}
      </Row>
      <Row>
        <Button variant="tonal" endIcon={<ArrowRight />}>
          Continue
        </Button>
        <Button variant="outline" intent="secondary" startIcon={<Plus />}>
          New project
        </Button>
      </Row>
    </Stack>
  ),
};

export const Destructive: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Figma `hellopc.button.destructive`: the error family across all four ' +
          'containers. Fill is `--color-error-fill` with inverse text; outline, ' +
          'tonal and ghost use `--color-content-error-text` ' +
          'with `--color-error-overlay*` washes. Reserve it for deletes and ' +
          'irreversible actions, and pair it with a way out.',
      },
    },
  },
  render: () => (
    <Stack>
      <Row>
        {(['fill', 'outline', 'tonal', 'ghost'] as const).map((variant) => (
          <Button key={variant} intent="destructive" variant={variant}>
            Delete {variant}
          </Button>
        ))}
      </Row>
      <Row>
        <Button intent="secondary" variant="ghost">
          Cancel
        </Button>
        <Button intent="destructive">Delete profile</Button>
      </Row>
    </Stack>
  ),
};

/** Chrome for the inverse examples: an inverse surface like a toast (story layout only). */
const InverseSurface = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      display: 'flex',
      gap: 16,
      alignItems: 'center',
      padding: 16,
      borderRadius: 24,
      background: 'var(--color-inverse-surface-container-blur)',
    }}
  >
    {children}
  </div>
);

export const Inverse: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Figma `hellopc.button.inverse`, for inverse surfaces such as toasts, ' +
          'snackbars and tooltips: `tone="inverse"` swaps every color — hover, ' +
          'press, focus ring and disabled included — for its `--color-inverse-*` ' +
          'twin. Defined for **primary · fill** and **secondary · ghost**.',
      },
    },
  },
  render: () => (
    <Stack>
      {(['sm', 'md'] as const).map((size) => (
        <InverseSurface key={size}>
          <Button tone="inverse" size={size} intent="secondary" variant="ghost">
            Dismiss
          </Button>
          <Button tone="inverse" size={size}>
            Undo
          </Button>
          <Button tone="inverse" size={size} intent="secondary" variant="ghost" disabled>
            Dismiss
          </Button>
          <Button tone="inverse" size={size} disabled>
            Undo
          </Button>
        </InverseSurface>
      ))}
    </Stack>
  ),
};

export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: {
    docs: {
      description: {
        story:
          'Stretches to the container width (a 320px frame here) — for stacked ' +
          'layouts like dialog footers and mobile forms.',
      },
    },
  },
  decorators: [(Story) => <div style={{ width: 320 }}>{Story()}</div>],
};

export const Disabled: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Disabled treatment per variant: fill/tonal flatten to ' +
          '`--color-disabled-fill` with `--color-disabled-fill-inverse` ' +
          'text; outline keeps its surface with a disabled border; ghost just ' +
          'dims its text. Outline and ghost labels sit on the page, so they use ' +
          '`--color-content-disabled`. Disabled buttons set `pointer-events: none`. Prefer ' +
          'disabling with nearby context that explains why.',
      },
    },
  },
  render: () => (
    <Row>
      <Button disabled>Fill</Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
      <Button variant="tonal" disabled>
        Tonal
      </Button>
      <Button variant="ghost" disabled>
        Ghost
      </Button>
    </Row>
  ),
};

export const AllVariants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The QA matrix: every variant × intent (primary, secondary, ' +
          'destructive) in default and disabled states, the size ramp with icons, ' +
          'and the inverse tone. Use it with the Theme toolbar to audit ' +
          '`light.a`, `dark.a` and `win hct` at a glance.',
      },
    },
  },
  render: () => (
    <Stack>
      {(['fill', 'outline', 'tonal', 'ghost'] as const).map((variant) => (
        <Row key={variant}>
          {(['primary', 'secondary', 'destructive'] as const).map((intent) => (
            <Row key={intent}>
              <Button intent={intent} variant={variant}>
                {intent.charAt(0).toUpperCase() + intent.slice(1)}
              </Button>
              <Button intent={intent} variant={variant} disabled>
                Disabled
              </Button>
            </Row>
          ))}
        </Row>
      ))}
      <Row>
        {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
          <Button key={size} size={size} startIcon={<Plus />}>
            {size}
          </Button>
        ))}
      </Row>
      <InverseSurface>
        <Button tone="inverse" size="sm" intent="secondary" variant="ghost">
          Inverse ghost
        </Button>
        <Button tone="inverse" size="sm">
          Inverse fill
        </Button>
        <Button tone="inverse" size="sm" disabled>
          Disabled
        </Button>
      </InverseSurface>
    </Stack>
  ),
};

/** Pure interaction test (hidden from the docs page): a click fires the handler. */
export const ClicksFire: Story = {
  tags: ['!autodocs'],
  args: { onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /button/i });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalled();
  },
};
