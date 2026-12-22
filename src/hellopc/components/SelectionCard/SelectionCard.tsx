import React from 'react';
import { Checkbox as RadixCheckbox, RadioGroup as RadixRadioGroup } from 'radix-ui';
import styled, { css } from 'styled-components';
import { Check } from 'lucide-react';

import { CheckboxIndicator } from '../Checkbox/Checkbox';
import { RadioIndicator } from '../Radio/Radio';

/**
 * hello pc SelectionCard — a card that is a choice (Figma
 * `hellopc.selection.card`, node 22061:1769). One card is one option: inside a
 * `SelectionCardRadioGroup` it is a radio, inside a `SelectionCardCheckboxGroup`
 * it is a checkbox. The whole card is the hit target.
 *
 * The card itself is the Radix `RadioGroup.Item` / `Checkbox.Root`, so Radix
 * owns the role, keyboard and `data-state`. The radio or checkbox drawn inside
 * is the visual-only `RadioIndicator` / `CheckboxIndicator`, which keeps exactly
 * one interactive target per option.
 */

export type SelectionCardLayout = 'tile' | 'compact' | 'row';

interface GroupContextValue {
  type: 'radio' | 'checkbox';
  layout: SelectionCardLayout;
  showControl: boolean;
  disabled: boolean;
  name?: string;
  selected: readonly string[];
  toggle: (value: string, checked: boolean) => void;
}

const GroupContext = React.createContext<GroupContextValue | null>(null);

/* ── Group ─────────────────────────────────────────────────────────────── */

/** Gap between cards per layout (Figma examples: 16 / 12 / 8px). */
const groupStyles = css<{ $layout: SelectionCardLayout }>`
  position: relative;
  box-sizing: border-box;
  display: flex;
  width: 100%;
  ${(p) =>
    p.$layout === 'row'
      ? css`
          flex-direction: column;
          gap: var(--spacing-100);
        `
      : css`
          flex-wrap: wrap;
          align-items: stretch;
          gap: ${p.$layout === 'tile' ? 'var(--spacing-300)' : 'var(--spacing-200)'};
        `}
`;

const RadioRoot = styled(RadixRadioGroup.Root)<{ $layout: SelectionCardLayout }>`
  ${groupStyles}
`;
const CheckboxGroupRoot = styled.div<{ $layout: SelectionCardLayout }>`
  ${groupStyles}
`;

/* ── Card ──────────────────────────────────────────────────────────────── */

/** Per-layout geometry from Figma: tile 250px, compact 112px, row full width. */
const layoutStyles: Record<SelectionCardLayout, ReturnType<typeof css>> = {
  tile: css`
    flex-direction: column;
    gap: var(--spacing-200);
    width: 250px;
    border-radius: var(--radius-300);
    --card-pad-block-start: var(--spacing-200);
    --card-pad-inline: var(--spacing-200);
    --card-pad-inline-end: var(--spacing-200);
  `,
  compact: css`
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-100);
    width: 112px;
    border-radius: var(--radius-200);
    /* Leaves room for the control in the top right corner. */
    --card-pad-block-start: var(--spacing-600);
    --card-pad-inline: var(--spacing-200);
    --card-pad-inline-end: var(--spacing-200);

    &[data-no-control] {
      --card-pad-block-start: var(--spacing-200);
    }

    /* With no graphic the label is at the top, so it has to clear the badge. */
    &[data-no-control][data-no-graphic] {
      --card-pad-block-start: var(--spacing-600);
    }
  `,
  row: css`
    flex-direction: row;
    align-items: center;
    gap: var(--spacing-200);
    width: 100%;
    border-radius: var(--radius-200);
    --card-pad-block-start: var(--spacing-200);
    --card-pad-inline: var(--spacing-300);
    --card-pad-inline-end: var(--spacing-300);

    /* Leaves room for the selected badge at the end. */
    &[data-no-control] {
      --card-pad-inline-end: var(--spacing-650);
    }
  `,
};

/* The stroke is 1px at rest and 2px when selected. The padding gives back the
   extra pixel so nothing inside the card moves when it is selected. */
const surfaceStyles = css<{ $layout: SelectionCardLayout }>`
  all: unset;
  box-sizing: border-box;
  position: relative;
  display: flex;
  max-width: 100%;
  min-width: 0;
  cursor: pointer;
  font-family: var(--font-family);
  color: var(--color-content-primary);
  background: var(--color-surface-container);
  box-shadow: var(--elevation-0);
  transition: background-color 120ms ease, border-color 120ms ease, box-shadow 120ms ease;

  ${(p) => layoutStyles[p.$layout]}

  --card-stroke: var(--border-width-100);
  --card-stroke-extra: calc(var(--card-stroke) - var(--border-width-100));
  border: var(--card-stroke) solid var(--color-stroke-border-low);
  padding: calc(var(--card-pad-block-start) - var(--card-stroke-extra))
    calc(var(--card-pad-inline-end) - var(--card-stroke-extra))
    calc(var(--spacing-200) - var(--card-stroke-extra))
    calc(var(--card-pad-inline) - var(--card-stroke-extra));

  &:hover:not([data-disabled]) {
    border-color: var(--color-stroke-border);
    box-shadow: var(--elevation-1);
  }
  &:active:not([data-disabled]) {
    background: var(--color-surface-on-container);
    border-color: var(--color-stroke-border-high);
    box-shadow: var(--elevation-0);
  }

  &[data-state='checked'] {
    --card-stroke: var(--border-width-200);
    background: var(--color-surface-primary-tint);
    border-color: var(--color-control-selected-fill);
  }
  &[data-state='checked']:hover:not([data-disabled]) {
    border-color: var(--color-control-selected-fill-hover);
  }
  &[data-state='checked']:active:not([data-disabled]) {
    background: var(--color-surface-primary-tint);
    border-color: var(--color-control-selected-fill-press);
  }

  &[data-disabled] {
    cursor: not-allowed;
    color: var(--color-content-disabled);
  }
  &[data-disabled][data-state='checked'] {
    background: var(--color-surface-container);
    border-color: var(--color-content-disabled);
  }

  /* Focus ring: 2px with a 1px gap around the card, restyled — never removed. */
  &:focus-visible {
    outline: var(--border-width-200) solid var(--color-control-focus-ring);
    outline-offset: 1px;
  }
`;

const RadioCard = styled(RadixRadioGroup.Item)<{ $layout: SelectionCardLayout }>`
  ${surfaceStyles}
`;
const CheckboxCard = styled(RadixCheckbox.Root)<{ $layout: SelectionCardLayout }>`
  ${surfaceStyles}
`;

/** Control + text. In `compact` only the text stays in the flow. */
const Header = styled.span<{ $layout: SelectionCardLayout }>`
  display: flex;
  align-items: ${(p) => (p.$layout === 'tile' ? 'flex-start' : 'center')};
  justify-content: ${(p) => (p.$layout === 'compact' ? 'center' : 'flex-start')};
  gap: var(--spacing-100);
  min-width: 0;
  ${(p) => (p.$layout === 'row' ? 'flex: 1 1 auto;' : 'width: 100%;')}

  /* A long tile label wraps before it reaches the selected badge. */
  ${(p) =>
    p.$layout === 'tile' &&
    css`
      [data-no-control] > & {
        box-sizing: border-box;
        padding-inline-end: var(--spacing-400);
      }
    `}
`;

const Text = styled.span<{ $layout: SelectionCardLayout }>`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--spacing-025);
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: var(--type-size-body);
  line-height: 1.35;
  text-align: ${(p) => (p.$layout === 'compact' ? 'center' : 'start')};

  /* Centers the first line on the 24px control. */
  ${(p) =>
    p.$layout === 'tile' &&
    css`
      [data-indicator-host]:not([data-no-control]) & {
        padding-top: var(--spacing-025);
      }
    `}
`;

const Label = styled.span<{ $layout: SelectionCardLayout }>`
  font-weight: ${(p) =>
    p.$layout === 'tile' ? 'var(--font-weight-bold)' : 'var(--font-weight-medium)'};
`;

const Description = styled.span`
  font-weight: var(--font-weight-regular);
  color: var(--color-content-secondary);

  [data-disabled] & {
    color: var(--color-content-disabled);
  }
`;

const Graphic = styled.span<{ $layout: SelectionCardLayout }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-050);
  min-width: 0;
  ${(p) => (p.$layout === 'row' ? 'flex-shrink: 0;' : 'width: 100%;')}

  /* Figma: the graphic drops to 40% when the card is disabled. */
  [data-disabled] & {
    opacity: 0.4;
  }
`;

/** Compact: the control sits 6px from the card's top and right outer edges. */
const CornerControl = styled.span`
  position: absolute;
  display: inline-flex;
  top: calc(var(--spacing-075) - var(--card-stroke));
  inset-inline-end: calc(var(--spacing-075) - var(--card-stroke));
`;

/** The 20px check badge that marks a selected card with no control. */
const SelectedBadge = styled.span<{ $layout: SelectionCardLayout }>`
  position: absolute;
  inset-inline-end: calc(var(--spacing-100) - var(--card-stroke));
  ${(p) =>
    p.$layout === 'row'
      ? css`
          top: 50%;
          transform: translateY(-50%);
        `
      : css`
          top: calc(var(--spacing-100) - var(--card-stroke));
        `}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--spacing-400);
  height: var(--spacing-400);
  border-radius: var(--radius-1000);
  background: var(--color-control-selected-fill);
  color: var(--color-control-on-selected);

  & > svg {
    width: 12px;
    height: 12px;
  }

  [data-disabled] & {
    background: var(--color-content-disabled);
  }
`;

/* ── Public API ────────────────────────────────────────────────────────── */

export interface SelectionCardRadioGroupProps {
  /** Controlled selected value. Pair with `onValueChange`. */
  value?: string;
  /** Initial selected value for uncontrolled usage. */
  defaultValue?: string;
  /** Fired with the newly selected value when the selection changes. */
  onValueChange?: (value: string) => void;
  /**
   * Card layout, shared by the whole group: `tile` (control and label above the
   * graphic, 250px wide), `compact` (graphic above a short label, 112px wide),
   * `row` (label at the start, graphic at the end, full width).
   * @default 'tile'
   */
  layout?: SelectionCardLayout;
  /**
   * Draw the radio inside each card. `false` is Figma `Control=None`: a check
   * badge, the border and the tint mark the selected card instead.
   * @default true
   */
  showControl?: boolean;
  /** Disables every card in the group. @default false */
  disabled?: boolean;
  /** Marks the group as required in a form. @default false */
  required?: boolean;
  /** Form field name submitted with the selected value. */
  name?: string;
  /** Accessible name for the group, when there is no visible group label. */
  'aria-label'?: string;
  /** Id of the visible group label. Prefer this over `aria-label`. */
  'aria-labelledby'?: string;
  /** The `SelectionCard` options. */
  children: React.ReactNode;
}

export interface SelectionCardCheckboxGroupProps {
  /** Controlled selected values. Pair with `onValueChange`. */
  value?: string[];
  /** Initial selected values for uncontrolled usage. @default [] */
  defaultValue?: string[];
  /** Fired with every selected value whenever a card is toggled. */
  onValueChange?: (value: string[]) => void;
  /**
   * Card layout, shared by the whole group: `tile`, `compact` or `row` (see
   * `SelectionCardRadioGroup`).
   * @default 'tile'
   */
  layout?: SelectionCardLayout;
  /**
   * Draw the checkbox inside each card. `false` is Figma `Control=None`: a check
   * badge, the border and the tint mark the selected cards instead.
   * @default true
   */
  showControl?: boolean;
  /** Disables every card in the group. @default false */
  disabled?: boolean;
  /** Form field name; each selected card submits its own `value` under it. */
  name?: string;
  /** Accessible name for the group, when there is no visible group label. */
  'aria-label'?: string;
  /** Id of the visible group label. Prefer this over `aria-label`. */
  'aria-labelledby'?: string;
  /** The `SelectionCard` options. */
  children: React.ReactNode;
}

export interface SelectionCardProps {
  /** The value this option contributes to the group (required, unique). */
  value: string;
  /** Visible label, and the card's accessible name. Keep it to a few words. */
  label: string;
  /** Supporting text under the label, announced as the card's description. */
  description?: string;
  /**
   * Illustration, icon or image that explains the option. It is decorative and
   * hidden from assistive tech, so say anything important in `label` or
   * `description`. Never put a button or link here.
   */
  graphic?: React.ReactNode;
  /** Disables just this card. @default false */
  disabled?: boolean;
  /** Explicit id (auto-generated when omitted). */
  id?: string;
}

const useControlled = <T,>(controlled: T | undefined, initial: T, onChange?: (next: T) => void) => {
  const [inner, setInner] = React.useState(initial);
  const current = controlled !== undefined ? controlled : inner;
  const set = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
};

/** Pick exactly one: `SelectionCard` children behave as radios. */
export const SelectionCardRadioGroup = React.forwardRef<HTMLDivElement, SelectionCardRadioGroupProps>(
  (
    { value, defaultValue = '', onValueChange, layout = 'tile', showControl = true, disabled = false, name, children, ...props },
    ref,
  ) => {
    const [current, setCurrent] = useControlled(value, defaultValue, onValueChange);
    return (
      <GroupContext.Provider
        value={{ type: 'radio', layout, showControl, disabled, selected: [current], toggle: setCurrent }}
      >
        <RadioRoot
          ref={ref}
          $layout={layout}
          value={current}
          onValueChange={setCurrent}
          disabled={disabled}
          name={name}
          {...props}
        >
          {children}
        </RadioRoot>
      </GroupContext.Provider>
    );
  },
);

SelectionCardRadioGroup.displayName = 'SelectionCardRadioGroup';

/** Pick any number: `SelectionCard` children behave as checkboxes. */
export const SelectionCardCheckboxGroup = React.forwardRef<HTMLDivElement, SelectionCardCheckboxGroupProps>(
  (
    { value, defaultValue = [], onValueChange, layout = 'tile', showControl = true, disabled = false, name, children, ...props },
    ref,
  ) => {
    const [current, setCurrent] = useControlled(value, defaultValue, onValueChange);
    const toggle = (item: string, checked: boolean) =>
      setCurrent(checked ? [...current, item] : current.filter((v) => v !== item));
    return (
      <GroupContext.Provider
        value={{ type: 'checkbox', layout, showControl, disabled, name, selected: current, toggle }}
      >
        <CheckboxGroupRoot ref={ref} role="group" $layout={layout} {...props}>
          {children}
        </CheckboxGroupRoot>
      </GroupContext.Provider>
    );
  },
);

SelectionCardCheckboxGroup.displayName = 'SelectionCardCheckboxGroup';

/**
 * One option. Must be rendered inside a `SelectionCardRadioGroup` or a
 * `SelectionCardCheckboxGroup`.
 */
export const SelectionCard = React.forwardRef<HTMLButtonElement, SelectionCardProps>(
  ({ value, label, description, graphic, disabled = false, id }, ref) => {
    const group = React.useContext(GroupContext);
    const generatedId = React.useId();
    if (!group) {
      throw new Error(
        'SelectionCard must be rendered inside a SelectionCardRadioGroup or SelectionCardCheckboxGroup.',
      );
    }
    const { type, layout, showControl } = group;
    const cardId = id ?? generatedId;
    const labelId = `${cardId}-label`;
    const descriptionId = `${cardId}-description`;
    const isDisabled = group.disabled || disabled;
    const checked = group.selected.includes(value);

    const Indicator = type === 'radio' ? RadioIndicator : CheckboxIndicator;
    const control = showControl ? <Indicator checked={checked} disabled={isDisabled} /> : null;

    const header = (
      <Header $layout={layout}>
        {layout !== 'compact' ? control : null}
        <Text $layout={layout}>
          <Label id={labelId} $layout={layout}>
            {label}
          </Label>
          {description ? <Description id={descriptionId}>{description}</Description> : null}
        </Text>
      </Header>
    );
    const picture = graphic ? (
      <Graphic aria-hidden $layout={layout}>
        {graphic}
      </Graphic>
    ) : null;

    const content = (
      <>
        {layout === 'compact' ? picture : header}
        {layout === 'compact' ? header : picture}
        {layout === 'compact' && control ? <CornerControl>{control}</CornerControl> : null}
        {!showControl && checked ? (
          <SelectedBadge aria-hidden $layout={layout}>
            <Check strokeWidth={3.5} />
          </SelectedBadge>
        ) : null}
      </>
    );

    const shared = {
      id: cardId,
      value,
      disabled: isDisabled,
      $layout: layout,
      'aria-labelledby': labelId,
      'aria-describedby': description ? descriptionId : undefined,
      'data-indicator-host': '',
      'data-no-control': showControl ? undefined : '',
      'data-no-graphic': graphic ? undefined : '',
    };

    return type === 'radio' ? (
      <RadioCard ref={ref} {...shared}>
        {content}
      </RadioCard>
    ) : (
      <CheckboxCard
        ref={ref}
        {...shared}
        name={group.name}
        checked={checked}
        onCheckedChange={(next) => group.toggle(value, next === true)}
      >
        {content}
      </CheckboxCard>
    );
  },
);

SelectionCard.displayName = 'SelectionCard';
