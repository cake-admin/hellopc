import React from 'react';
import { AccessibleIcon } from 'radix-ui';
import styled, { css } from 'styled-components';

export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type IconButtonIntent = 'primary' | 'secondary';
export type IconButtonVariant = 'fill' | 'outline' | 'tonal' | 'ghost';
export type IconButtonTone = 'default' | 'inverse';

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /**
   * Accessible name for the action (required — the button has no visible
   * text). Rendered as visually-hidden text via Radix `AccessibleIcon`, so
   * screen readers announce it while sighted users see only the icon.
   */
  label: string;
  /**
   * The icon glyph. Rendered at 16px inside the `xs` button and 24px inside
   * `sm`/`md`/`lg`; any SVG icon scales to fill the slot and inherits the
   * button's state color via `currentColor`.
   */
  icon: React.ReactNode;
  /**
   * Container diameter: `xs` 24px (16px icon), `sm` 32px, `md` 40px, `lg`
   * 48px (24px icon).
   * @default 'md'
   */
  size?: IconButtonSize;
  /**
   * Which hello pc token family drives the color: `primary` (indigo family) or
   * `secondary` (neutral/ink family).
   * @default 'primary'
   */
  intent?: IconButtonIntent;
  /**
   * Emphasis treatment (Figma "container"): `fill` (solid), `outline` (2px
   * border), `tonal` (translucent overlay wash), `ghost` (bare icon, Figma
   * "none").
   * @default 'fill'
   */
  variant?: IconButtonVariant;
  /**
   * `inverse` is for icon buttons on inverse surfaces — toast and tooltip close
   * (Figma `hellopc.icon.button.inverse`): glyph, hover, press, focus ring and
   * disabled all swap to their `--color-inverse-*` twins. Figma defines it for
   * `secondary` · `ghost` only; other combinations keep their default colors.
   * @default 'default'
   */
  tone?: IconButtonTone;
}

/** Container diameter → icon slot px (from the Figma set: 24→16, else 24). */
const DIAMETER: Record<IconButtonSize, number> = { xs: 24, sm: 32, md: 40, lg: 48 };
const ICON: Record<IconButtonSize, number> = { xs: 16, sm: 24, md: 24, lg: 24 };

/** One state ladder: resting colors, then hover / press / focus (each a
 *  background + glyph color). Every value is a Figma-bound token. */
interface Ladder {
  bg: string;
  fg: string;
  /** Resting inside stroke (`width color`), drawn as an inset box-shadow. */
  ring?: string;
  hover: [string, string];
  press: [string, string];
  focus: [string, string];
  /** Stroke kept in hover/press/focus (outline icon buttons). */
  stateRing?: string;
}

const ladder = ({ bg, fg, ring, hover, press, focus, stateRing }: Ladder) => css`
  background: ${bg};
  color: ${fg};
  box-shadow: ${ring ? `inset 0 0 0 ${ring}` : 'none'};
  &:hover:not(:disabled) {
    background: ${hover[0]};
    color: ${hover[1]};
    box-shadow: ${stateRing ? `inset 0 0 0 ${stateRing}` : 'none'};
  }
  &:active:not(:disabled) {
    background: ${press[0]};
    color: ${press[1]};
    box-shadow: ${stateRing ? `inset 0 0 0 ${stateRing}` : 'none'};
  }
  &:focus-visible:not(:hover):not(:active) {
    background: ${focus[0]};
    color: ${focus[1]};
    box-shadow: ${stateRing ? `inset 0 0 0 ${stateRing}` : 'none'};
  }
`;

const v = (name: string) => `var(--color-${name})`;
const thin = (name: string) => `var(--border-width-100) ${v(name)}`;
const thick = (name: string) => `var(--border-width-200) ${v(name)}`;

/** variant × intent → state ladder, bound 1:1 to Figma hellopc.icon.button.
 *  Resting states use color/button/* (ButtonFace / ButtonText in win hct);
 *  glyphs on hover/press tints use onTint/* (HighlightText in win hct).
 *  Outline strokes are 2px (Figma 1.4.0, was 1px). */
const colorStyles = (intent: IconButtonIntent, variant: IconButtonVariant) => {
  const p = intent === 'primary';

  if (variant === 'fill') {
    return p
      ? ladder({
          bg: v('button-primary-fill'),
          fg: v('button-on-primary-fill'),
          ring: thin('button-primary-border'),
          hover: [v('primary-fill-hover'), v('content-on-primary')],
          press: [v('primary-fill-press'), v('content-on-primary')],
          focus: [v('primary-fill-hover'), v('content-on-primary')],
        })
      : ladder({
          bg: v('button-secondary-fill'),
          fg: v('button-on-secondary-fill'),
          ring: thin('button-secondary-border'),
          hover: [v('secondary-fill-hover'), v('content-on-secondary')],
          press: [v('secondary-fill-press'), v('content-on-secondary')],
          focus: [v('secondary-fill-hover'), v('content-on-secondary')],
        });
  }

  if (variant === 'outline') {
    return p
      ? ladder({
          bg: 'transparent',
          fg: v('button-primary-text'),
          ring: thick('button-primary-outline'),
          hover: [v('primary-overlay'), v('on-tint-primary-fill')],
          press: [v('primary-overlay-hover'), v('on-tint-primary-fill')],
          focus: [v('primary-overlay'), v('on-tint-primary-fill')],
          stateRing: thick('primary-fill'),
        })
      : ladder({
          bg: 'transparent',
          fg: v('button-secondary-text'),
          ring: thick('button-secondary-outline'),
          hover: [v('secondary-overlay'), v('on-tint-secondary-fill')],
          press: [v('secondary-overlay-hover'), v('on-tint-secondary-fill')],
          focus: [v('secondary-overlay'), v('on-tint-secondary-fill')],
          stateRing: thick('secondary-fill'),
        });
  }

  if (variant === 'tonal') {
    return p
      ? ladder({
          bg: v('button-tonal-fill'),
          fg: v('button-on-tonal-fill'),
          ring: thin('button-tonal-border'),
          hover: [v('tonal-overlay-hover'), v('content-on-tonal')],
          press: [v('tonal-overlay-press'), v('content-on-tonal')],
          focus: [v('tonal-overlay'), v('content-on-tonal')],
        })
      : ladder({
          bg: v('button-secondary-tonal-fill'),
          fg: v('button-on-secondary-tonal-fill'),
          ring: thin('button-secondary-tonal-border'),
          hover: [v('tonal-secondary-overlay-hover'), v('on-tint-on-tonal-secondary')],
          press: [v('tonal-secondary-overlay-press'), v('on-tint-on-tonal-secondary')],
          focus: [v('tonal-secondary-overlay'), v('on-tint-on-tonal-secondary')],
        });
  }

  // ghost (Figma container=none)
  return p
    ? ladder({
        bg: 'transparent',
        fg: v('button-primary-text'),
        hover: [v('primary-overlay'), v('on-tint-primary-fill')],
        press: [v('primary-overlay-hover'), v('on-tint-primary-fill')],
        focus: [v('primary-overlay'), v('on-tint-primary-fill')],
      })
    : ladder({
        bg: 'transparent',
        fg: v('button-secondary-text'),
        hover: [v('secondary-overlay'), v('on-tint-secondary-fill')],
        press: [v('secondary-overlay-hover'), v('on-tint-secondary-fill')],
        focus: [v('secondary-overlay'), v('on-tint-secondary-fill')],
      });
};

/** Disabled: fill and tonal flatten to the disabled fill; outline keeps a
 *  transparent container with a 2px disabled stroke; ghost dims the glyph. */
const disabledStyles = (variant: IconButtonVariant) => css`
  &:disabled {
    cursor: not-allowed;
    pointer-events: none;
    background: ${variant === 'ghost' || variant === 'outline' ? 'transparent' : 'var(--color-disabled-fill)'};
    box-shadow: ${variant === 'outline' ? `inset 0 0 0 ${thick('content-disabled')}` : 'none'};
    color: ${variant === 'ghost' || variant === 'outline'
      ? 'var(--color-content-disabled)'
      : 'var(--color-disabled-fill-inverse)'};
  }
`;

/** tone=inverse, secondary · ghost (Figma hellopc.icon.button.inverse, node
 *  17793:6942). Glyph is inverse text+icon/primary (WindowText in win hct). */
const inverseStyles = (intent: IconButtonIntent, variant: IconButtonVariant) =>
  intent === 'secondary' && variant === 'ghost'
    ? css`
        background: transparent;
        color: var(--color-inverse-content-primary);
        &:hover:not(:disabled),
        &:focus-visible:not(:hover):not(:active) {
          background: var(--color-inverse-secondary-overlay);
          /* onTint pair of the inverse glyph: HighlightText on the Highlight
             hover fill in win hct, same value as the glyph in light/dark. */
          color: var(--color-on-tint-inverse-primary);
        }
        &:active:not(:disabled) {
          background: var(--color-inverse-secondary-overlay-hover);
          color: var(--color-on-tint-inverse-primary);
        }
        &:disabled {
          background: transparent;
          color: var(--color-inverse-content-disabled);
        }
      `
    : null;

const StyledIconButton = styled.button<{
  $size: IconButtonSize;
  $intent: IconButtonIntent;
  $variant: IconButtonVariant;
  $tone: IconButtonTone;
}>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  width: ${(p) => DIAMETER[p.$size]}px;
  height: ${(p) => DIAMETER[p.$size]}px;
  border-radius: var(--radius-1000);
  transition: background-color 120ms ease, color 120ms ease, box-shadow 120ms ease;

  ${(p) => colorStyles(p.$intent, p.$variant)}
  ${(p) => disabledStyles(p.$variant)}
  ${(p) => (p.$tone === 'inverse' ? inverseStyles(p.$intent, p.$variant) : null)}

  &:focus {
    outline: none;
  }
  &:focus-visible::after {
    content: '';
    position: absolute;
    inset: -2px;
    border: var(--border-width-300) solid
      ${(p) => (p.$tone === 'inverse' ? 'var(--color-inverse-primary-fill)' : 'var(--color-primary-fill)')};
    border-radius: var(--radius-1000);
    pointer-events: none;
  }
`;

const IconSlot = styled.span<{ $size: IconButtonSize }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${(p) => ICON[p.$size]}px;
  height: ${(p) => ICON[p.$size]}px;

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

/**
 * hello pc IconButton — a circular, icon-only action (Figma "&icon button",
 * node 43:1888). Same intent × variant families as Button, sized 24–48px.
 * Styled entirely from the hello pc CSS custom properties (`--color-*`,
 * `--radius-*`), which mirror the Figma variables and re-theme via
 * `[data-theme]`.
 *
 * Accessibility is built on Radix `AccessibleIcon`: the required `label`
 * renders as visually-hidden text, so the button always has an accessible
 * name even though it shows only a glyph. Renders a real
 * `<button type="button">`.
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      label,
      icon,
      size = 'md',
      intent = 'primary',
      variant = 'fill',
      tone = 'default',
      type = 'button',
      ...props
    },
    ref,
  ) => {
    return (
      <StyledIconButton
        ref={ref}
        type={type}
        $size={size}
        $intent={intent}
        $variant={variant}
        $tone={tone}
        {...props}
      >
        <AccessibleIcon.Root label={label}>
          <IconSlot $size={size} aria-hidden>
            {icon}
          </IconSlot>
        </AccessibleIcon.Root>
      </StyledIconButton>
    );
  },
);

IconButton.displayName = 'IconButton';
