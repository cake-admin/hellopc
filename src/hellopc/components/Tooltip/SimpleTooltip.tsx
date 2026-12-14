import React from 'react';
import { Tooltip as RadixTooltip } from 'radix-ui';
import styled from 'styled-components';

import { ARROW_HEIGHT, ARROW_WIDTH, ArrowAnchor, SoftArrowSvg } from './SoftArrow';

const Trigger = styled(RadixTooltip.Trigger)`
  all: unset;
  display: inline-flex;
  box-sizing: border-box;
  border-radius: var(--radius-100);
  cursor: help;

  &:focus-visible {
    outline: var(--border-width-200) solid var(--color-primary-fill);
    outline-offset: var(--spacing-025);
  }
`;

const Content = styled(RadixTooltip.Content)`
  position: relative;
  z-index: 1100;
  box-sizing: border-box;
  padding: var(--spacing-100) var(--spacing-200);
  border-radius: var(--radius-200);
  /* Figma 1.4.0 hellopc.simple.tooltip: the color/inverse/* set, like toasts.
     The 1px inverse/stroke/borderHidden edge is transparent in light/dark and
     WindowText in win hct, where shadows don't render. */
  border: var(--border-width-100) solid var(--color-inverse-stroke-border-hidden);
  background: var(--color-inverse-surface-container-blur);
  backdrop-filter: blur(45px);
  -webkit-backdrop-filter: blur(45px);
  color: var(--color-inverse-content-primary);
  font-family: var(--font-family);
  font-size: var(--type-size-caption);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;
  overflow-wrap: anywhere;

  /* Figma elevation/2 (node 128:8606). */
  box-shadow: var(--elevation-2);

  &[data-state='delayed-open'],
  &[data-state='instant-open'] {
    animation: tooltip-in 120ms ease-out;
  }

  @keyframes tooltip-in {
    from {
      opacity: 0;
      transform: translateY(var(--spacing-025));
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export interface SimpleTooltipProps {
  /**
   * Non-interactive trigger content rendered inside Radix Tooltip's real
   * button. Do not pass another button here because nested controls are invalid.
   * Ignored when `triggerElement` is set.
   */
  trigger?: React.ReactNode;
  /**
   * An existing interactive element (a link or button that forwards its ref
   * and spreads props) to describe instead of the built-in trigger button —
   * e.g. a Document Tile's file-name link. Radix attaches hover/focus
   * handlers and `aria-describedby` to it directly, so no extra focus stop
   * is added.
   */
  triggerElement?: React.ReactElement;
  /** Tooltip text or short phrasing content. */
  children: React.ReactNode;
  /** Accessible name for a trigger whose visible content is not descriptive. */
  triggerAriaLabel?: string;
  /** Controlled open state. */
  open?: boolean;
  /** Initial state for uncontrolled usage. @default false */
  defaultOpen?: boolean;
  /** Fires whenever Radix opens or closes the tooltip. */
  onOpenChange?: (open: boolean) => void;
  /** Hover/focus delay before opening, in milliseconds. @default 0 */
  delayDuration?: number;
  /** Preferred placement relative to the trigger. @default 'top' */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Alignment along the selected side. @default 'center' */
  align?: 'start' | 'center' | 'end';
  /** Gap between trigger and tooltip. @default 8 */
  sideOffset?: number;
  /** Maximum tooltip width (number = px). @default 280 */
  maxWidth?: number | string;
  /**
   * Shows the soft arrow pointing at the trigger (Figma 1.4.0 `arrow`
   * placements). It sits on the edge facing the trigger, so `side="top"` puts
   * it on the bottom edge; `align` moves it to the start or end. Off by default
   * (Figma `arrow=none`).
   * @default false
   */
  arrow?: boolean;
}

/**
 * hello pc SimpleTooltip — a compact text description built on Radix Tooltip
 * (Figma node 128:8606). Radix owns hover/focus timing, accessible
 * `aria-describedby`, portal positioning, collision handling, and Escape;
 * hello pc owns the inverse surface and exact elevation/2.
 */
export const SimpleTooltip = React.forwardRef<HTMLDivElement, SimpleTooltipProps>(
  (
    {
      trigger,
      triggerElement,
      children,
      triggerAriaLabel,
      open,
      defaultOpen = false,
      onOpenChange,
      delayDuration = 0,
      side = 'top',
      align = 'center',
      sideOffset = 8,
      maxWidth = 280,
      arrow = false,
    },
    ref,
  ) => (
    <RadixTooltip.Provider delayDuration={delayDuration}>
      <RadixTooltip.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        delayDuration={delayDuration}
      >
        {triggerElement ? (
          <RadixTooltip.Trigger asChild>{triggerElement}</RadixTooltip.Trigger>
        ) : (
          <Trigger type="button" aria-label={triggerAriaLabel}>
            {trigger}
          </Trigger>
        )}
        <RadixTooltip.Portal>
          <Content
            ref={ref}
            side={side}
            align={align}
            sideOffset={arrow ? sideOffset + ARROW_HEIGHT : sideOffset}
            style={{ maxWidth }}
          >
            {children}
            {arrow ? (
              /* Figma: 9px from the corner at start/end (20px art at x=6). */
              <ArrowAnchor $w={ARROW_WIDTH} $h={ARROW_HEIGHT} $inset={9} aria-hidden>
                <SoftArrowSvg
                  surface="var(--color-inverse-surface-container-blur)"
                  stroke="var(--color-inverse-stroke-border-hidden)"
                />
              </ArrowAnchor>
            ) : null}
          </Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  ),
);

SimpleTooltip.displayName = 'SimpleTooltip';

export default SimpleTooltip;
