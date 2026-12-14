import React from 'react';
import styled, { css } from 'styled-components';
import { ToggleGroup as RadixToggleGroup } from 'radix-ui';

import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';

/**
 * hello pc ContentSwitcher — a segmented control for switching between a small set
 * of mutually exclusive views (Figma "&content switcher", node 149:9094).
 *
 * Wraps the Radix `ToggleGroup` primitive in single-selection mode, which
 * supplies roving arrow-key focus, `data-state`, and disabled handling. Radix
 * `ToggleGroup` (rather than `Tabs`) because a switcher is a *control*: it
 * doesn't require panels, so nothing here emits an `aria-controls` pointing at
 * a panel that may not exist. Drive whatever you're switching off the value.
 *
 * The segments are the existing hello pc **Button** and **IconButton** rather than
 * bespoke markup — Figma builds them from `&button` / `&icon button`, and the
 * selected/unselected treatments map exactly onto the `fill` and `ghost`
 * variants.
 */

/** Figma `elevation/0`: the selected segment lifts off the track. */
const SELECTED_SHADOW = 'var(--elevation-0)';

export type ContentSwitcherSize = 'sm' | 'md';
export type ContentSwitcherIntent = 'primary' | 'secondary';

const Track = styled(RadixToggleGroup.Root)<{
  $intent: ContentSwitcherIntent;
  $size: ContentSwitcherSize;
}>`
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-025);
  border-radius: var(--radius-1000);
  /* Figma hellopc.content.switcher: control/track(Primary) fill with a 1px
     inside stroke/borderHidden (transparent in light/dark, visible in win
     hct, so the track edge shows on Window). */
  background: ${(p) =>
    p.$intent === 'primary' ? 'var(--color-control-track-primary)' : 'var(--color-control-track)'};
  box-shadow: inset 0 0 0 var(--border-width-100) var(--color-stroke-border-hidden);
  /* Figma insets the medium track by 2px; the small track sits flush. */
  padding: ${(p) => (p.$size === 'md' ? 'var(--spacing-025)' : '0')};
`;

/** Segment colors bound to Figma hellopc.content.switcher. Selected primary
 *  uses control/selectedFill + control/onSelected; selected secondary keeps the
 *  secondary fill button tokens. Unselected labels rest on content/accentPrimary
 *  (primary) or content/primary / accentSecondary (secondary); hover and press
 *  keep the ghost button ladder (Highlight + HighlightText in win hct).
 *  `&&` lifts specificity above the Button/IconButton variant styles. */
const segmentColors = (intent: ContentSwitcherIntent, iconOnly: boolean) => css`
  &&[data-state='on']:not(:disabled) {
    ${intent === 'primary'
      ? css`
          background: var(--color-control-selected-fill);
          color: var(--color-control-on-selected);
          box-shadow: ${SELECTED_SHADOW}, inset 0 0 0 var(--border-width-100) var(--color-button-primary-border);
        `
      : css`
          background: var(--color-button-secondary-fill);
          color: var(--color-button-on-secondary-fill);
          box-shadow: ${SELECTED_SHADOW}, inset 0 0 0 var(--border-width-100) var(--color-button-secondary-border);
        `}
  }
  &&[data-state='off']:not(:disabled):not(:hover):not(:active):not(:focus-visible) {
    color: ${intent === 'primary'
      ? 'var(--color-content-accent-primary)'
      : iconOnly
        ? 'var(--color-content-accent-secondary)'
        : 'var(--color-content-primary)'};
  }
`;

const SegmentButton = styled(Button)<{ $intent: ContentSwitcherIntent }>`
  ${(p) => segmentColors(p.$intent, false)}
`;

const SegmentIconButton = styled(IconButton)<{ $intent: ContentSwitcherIntent }>`
  ${(p) => segmentColors(p.$intent, true)}
`;

export interface ContentSwitcherOption {
  /** Identifies the segment; this is what `onValueChange` reports. */
  value: string;
  /** Visible label — or, when `iconOnly`, the segment's accessible name. */
  label: string;
  /** Glyph for the segment. Required when `iconOnly`. */
  icon?: React.ReactNode;
  /** Dims the segment and skips it in arrow-key navigation. @default false */
  disabled?: boolean;
}

export interface ContentSwitcherProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof RadixToggleGroup.Root>,
    'type' | 'value' | 'defaultValue' | 'onValueChange' | 'children'
  > {
  /** The segments, in order. */
  options: ContentSwitcherOption[];
  /** Selected segment's value (controlled). */
  value?: string;
  /** Initially selected segment's value (uncontrolled). */
  defaultValue?: string;
  /** Fires with the newly selected value. Never fires with an empty value. */
  onValueChange?: (value: string) => void;
  /** Segment height: `sm` 32px, `md` 40px. @default 'md' */
  size?: ContentSwitcherSize;
  /**
   * Which token family drives the colors (Figma `style`): `primary` (indigo) or
   * `secondary` (neutral/ink).
   * @default 'primary'
   */
  intent?: ContentSwitcherIntent;
  /** Render icon-only segments; each option's `label` becomes its accessible name. */
  iconOnly?: boolean;
  /** Accessible name for the group — always provide one. */
  'aria-label'?: string;
}

export const ContentSwitcher = React.forwardRef<HTMLDivElement, ContentSwitcherProps>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      size = 'md',
      intent = 'primary',
      iconOnly = false,
      ...props
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? options[0]?.value);
    const selected = value ?? uncontrolled;

    /* Radix's single ToggleGroup clears the value when you re-press the active
       item. A switcher must always have exactly one view selected, so an empty
       result is dropped rather than allowed through. */
    const handleChange = (next: string) => {
      if (!next) return;
      if (value === undefined) setUncontrolled(next);
      onValueChange?.(next);
    };

    return (
      <Track
        ref={ref}
        type="single"
        value={selected}
        onValueChange={handleChange}
        $intent={intent}
        $size={size}
        {...props}
      >
        {options.map((option) => {
          const isSelected = option.value === selected;
          const variant = isSelected ? 'fill' : 'ghost';

          return (
            <RadixToggleGroup.Item key={option.value} value={option.value} asChild>
              {iconOnly ? (
                <SegmentIconButton
                  $intent={intent}
                  label={option.label}
                  icon={option.icon}
                  size={size}
                  intent={intent}
                  variant={variant}
                  disabled={option.disabled}
                />
              ) : (
                <SegmentButton
                  $intent={intent}
                  size={size}
                  intent={intent}
                  variant={variant}
                  /* The track already reads as a control, so the ghost/secondary
                     link underline would be noise here. */
                  underline={false}
                  startIcon={option.icon}
                  disabled={option.disabled}
                >
                  {option.label}
                </SegmentButton>
              )}
            </RadixToggleGroup.Item>
          );
        })}
      </Track>
    );
  },
);

ContentSwitcher.displayName = 'ContentSwitcher';

export default ContentSwitcher;
