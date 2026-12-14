import React from 'react';
import styled, { css } from 'styled-components';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type ButtonIntent = 'primary' | 'secondary' | 'destructive';
export type ButtonVariant = 'fill' | 'outline' | 'tonal' | 'ghost';
export type ButtonTone = 'default' | 'inverse';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Height + type scale, always bold: `xs` 24px tall / 12px text, `sm` 32px /
   * 12px, `md` 40px / 14px, `lg` 48px / 16px.
   * @default 'md'
   */
  size?: ButtonSize;
  /**
   * Which hello pc token family drives the color: `primary` (indigo family),
   * `secondary` (neutral/ink family), or `destructive` (the error family — for
   * actions that delete or can't be undone; Figma `hellopc.button.destructive`).
   * @default 'primary'
   */
  intent?: ButtonIntent;
  /**
   * `inverse` is for buttons on inverse surfaces — toasts, snackbars, tooltips,
   * coach marks (Figma `hellopc.button.inverse`): every color, including
   * hover, press, focus and disabled, swaps to its `--color-inverse-*` twin.
   * Figma defines it for `primary` · `fill` and `secondary` · `ghost` only;
   * other combinations keep their default colors.
   * @default 'default'
   */
  tone?: ButtonTone;
  /**
   * Emphasis treatment, highest → lowest: `fill` (the one main action in a
   * view), `outline` and `tonal` (secondary emphasis), `ghost` (lowest —
   * dense UIs, toolbars, inline actions).
   * @default 'fill'
   */
  variant?: ButtonVariant;
  /**
   * Leading icon. The slot sets the size — 18px for `xs`/`sm`, 24px for
   * `md`/`lg` (Figma icon-size guidance) — so pass the glyph without a size.
   * Icons are decorative — the text label carries the accessible name. Do not
   * use this to build icon-only buttons; that's the (separate) IconButton
   * component.
   */
  startIcon?: React.ReactNode;
  /**
   * Trailing icon, sized by the same slot as `startIcon` (18px `xs`/`sm`, 24px
   * `md`/`lg`). Same rules as `startIcon`.
   */
  endIcon?: React.ReactNode;
  /**
   * Stretch to the container's width (not the viewport). For stacked layouts
   * like dialog footers and mobile forms.
   * @default false
   */
  fullWidth?: boolean;
  /**
   * Whether the label is underlined. Defaults to `true` for `ghost` +
   * `secondary` only: with no fill or border those buttons would otherwise be
   * distinguishable from plain text by color alone (WCAG 1.4.1).
   *
   * Set `false` when the button already sits in something that makes it
   * obviously a control — a segmented control, a pager — where the underline
   * reads as a stray link instead.
   */
  underline?: boolean;
}

/** Height + font size per size step — bold at every size: xs/sm 12px
 *  (caption), md 14px (body), lg 16px (subject). */
const sizeStyles = (size: ButtonSize) => {
  const map = {
    xs: css`
      height: 24px;
      font-size: var(--type-size-caption);
    `,
    sm: css`
      height: 32px;
      font-size: var(--type-size-caption);
    `,
    md: css`
      height: 40px;
      font-size: var(--type-size-body);
    `,
    lg: css`
      height: 48px;
      font-size: var(--type-size-subject);
    `,
  } as const;
  return map[size];
};

/** stateLayer inline padding per size (tonal+md uses a tighter inset, matching
 *  Figma). sm is 12px per the Figma 1.2 spec. Only the inline padding is
 *  applied: every size has a fixed height and centers its content, so Figma's
 *  vertical padding (4/8/10/12px) would only shrink the content box below the
 *  18/24px icon slot without moving anything. */
const padFor = (size: ButtonSize, variant: ButtonVariant) => {
  if (variant === 'tonal' && size === 'md') return 'var(--spacing-200)';
  return {
    xs: 'var(--spacing-200)',
    sm: 'var(--spacing-200)',
    md: 'var(--spacing-300)',
    lg: 'var(--spacing-400)',
  }[size];
};

/** Icon ↔ label gap: 4px at sm (Figma 1.2) and tonal md, 8px otherwise. */
const gapFor = (size: ButtonSize, variant: ButtonVariant) =>
  size === 'sm' || (variant === 'tonal' && size === 'md') ? 'var(--spacing-050)' : 'var(--spacing-100)';

/** Icon slot per size — Figma "Icon Size Guidance" (node 3702:7122): 18×18
 *  icons for XS and S buttons, 24×24 for M and L. */
const ICON_SIZE: Record<ButtonSize, string> = {
  xs: 'var(--spacing-350)',
  sm: 'var(--spacing-350)',
  md: 'var(--spacing-500)',
  lg: 'var(--spacing-500)',
};

/** One state ladder: resting colors, then hover / press / focus (each a
 *  background + label color). Every value is a Figma-bound token. */
interface Ladder {
  bg: string;
  fg: string;
  /** Resting inside stroke (`width color`), drawn as an inset box-shadow. */
  ring?: string;
  hover: [string, string];
  press: [string, string];
  focus: [string, string];
  /** Stroke kept in hover/press/focus (outline buttons). */
  stateRing?: string;
}

/* Strokes are INSET box-shadows, not borders: Figma strokes are inside-aligned
   and overlap the padding, so the text inset stays identical across variants. */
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

/** destructive × variant (Figma hellopc.button.destructive, node 14748:4249).
 *  Resting states use color/button/destructive* (the error colors in light and
 *  dark; ButtonFace / ButtonText in win hct, like every other button, since
 *  Windows has no error system color and the label carries the meaning).
 *  Hover / press / focus stay on the error tints, which are Highlight in win
 *  hct, so their labels use onTint/* (HighlightText). */
const destructiveStyles = (variant: ButtonVariant) => {
  const onTint = v('on-tint-error-text');
  if (variant === 'fill') {
    return ladder({
      bg: v('button-destructive-fill'),
      fg: v('button-on-destructive-fill'),
      ring: thin('button-destructive-border'),
      hover: [v('error-fill-hover'), v('on-tint-inverse')],
      press: [v('error-fill-press'), v('on-tint-inverse')],
      focus: [v('error-fill'), v('on-tint-inverse')],
    });
  }
  if (variant === 'outline') {
    return ladder({
      bg: 'transparent',
      fg: v('button-destructive-text'),
      ring: thick('button-destructive-outline'),
      hover: [v('error-overlay-hover'), onTint],
      press: [v('error-overlay-press'), onTint],
      focus: [v('error-overlay'), onTint],
      stateRing: thick('error-fill'),
    });
  }
  if (variant === 'tonal') {
    return ladder({
      bg: v('button-destructive-tonal-fill'),
      fg: v('button-on-destructive-tonal-fill'),
      ring: thin('button-destructive-tonal-border'),
      hover: [v('error-overlay-hover'), onTint],
      press: [v('error-overlay-press'), onTint],
      focus: [v('error-overlay'), onTint],
    });
  }
  return ladder({
    bg: 'transparent',
    fg: v('button-destructive-text'),
    hover: [v('error-overlay-hover'), onTint],
    press: [v('error-overlay-press'), onTint],
    focus: [v('error-overlay'), onTint],
  });
};

/** tone=inverse (Figma hellopc.button.inverse, node 17793:6895): primary is
 *  the fill button, secondary the no-container button, each with every color
 *  swapped for its --color-inverse-* twin. Returns null for combinations Figma
 *  doesn't define, which then keep their default colors. */
const inverseStyles = (intent: ButtonIntent, variant: ButtonVariant) => {
  if (intent === 'primary' && variant === 'fill') {
    return css`
      ${ladder({
        bg: v('inverse-button-primary-fill'),
        fg: v('inverse-button-on-primary-fill'),
        ring: thin('inverse-button-primary-border'),
        hover: [v('inverse-primary-fill-hover'), v('inverse-content-on-primary')],
        press: [v('inverse-primary-fill-press'), v('inverse-content-on-primary')],
        focus: [v('inverse-primary-fill-hover'), v('inverse-content-on-primary')],
      })}
      &:disabled, &[aria-disabled='true'] {
        background: var(--color-inverse-disabled-fill);
        color: var(--color-inverse-disabled-fill-inverse);
        box-shadow: none;
      }
    `;
  }
  if (intent === 'secondary' && variant === 'ghost') {
    const onTint = v('on-tint-inverse-surface-container');
    return css`
      ${ladder({
        bg: 'transparent',
        fg: v('inverse-content-primary'),
        hover: [v('inverse-secondary-overlay'), onTint],
        press: [v('inverse-secondary-overlay-hover'), onTint],
        focus: [v('inverse-secondary-overlay'), onTint],
      })}
      &:disabled, &[aria-disabled='true'] {
        background: transparent;
        color: var(--color-inverse-content-disabled);
      }
    `;
  }
  return null;
};

/** intent × variant → state ladder, bound 1:1 to Figma hellopc.button
 *  (node 3706:8943). Resting states use the color/button/* tokens, which equal
 *  the regular tokens in light and dark and are ButtonFace / ButtonText in win
 *  hct (native Windows buttons). Labels on hover/press tints use onTint/*
 *  (HighlightText on the Highlight fill in win hct). */
const colorStyles = (intent: ButtonIntent, variant: ButtonVariant) => {
  if (intent === 'destructive') return destructiveStyles(variant);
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
          /* onTint/inverse = content/inverse in light and dark, and
             HighlightText on the Highlight hover/press fill in win hct. */
          hover: [v('secondary-fill-hover'), v('on-tint-inverse')],
          press: [v('secondary-fill-press'), v('on-tint-inverse')],
          focus: [v('surface-inverse-container'), v('content-inverse')],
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
          hover: [v('secondary-overlay'), v('on-tint-surface-inverse-container')],
          press: [v('secondary-overlay-hover'), v('on-tint-surface-inverse-container')],
          focus: [v('secondary-overlay'), v('on-tint-surface-inverse-container')],
          stateRing: thick('surface-inverse-container'),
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
    : css`
        ${ladder({
          bg: 'transparent',
          fg: v('button-secondary-text'),
          hover: [v('secondary-overlay'), v('on-tint-surface-inverse-container')],
          press: [v('secondary-overlay-hover'), v('on-tint-surface-inverse-container')],
          focus: [v('secondary-overlay'), v('on-tint-surface-inverse-container')],
        })}
        /* Persistent label underline (per the Figma spec, e.g. the toast
           button group): with no fill or border, color alone would set this
           apart from plain text — the underline is the non-color affordance
           (WCAG 1.4.1). */
        text-decoration: underline;
      `;
};

/** Disabled treatment differs for bordered/transparent variants. */
const disabledStyles = (variant: ButtonVariant, intent: ButtonIntent) => {
  const base = css`
    cursor: not-allowed;
    pointer-events: none;
  `;
  if (variant === 'outline' && intent === 'destructive') {
    /* Figma destructive outline disabled: transparent, disabledInverse ring,
       text+icon/disabled label. */
    return css`
      &:disabled, &[aria-disabled='true'] {
        ${base}
        background: transparent;
        box-shadow: inset 0 0 0 var(--border-width-200) var(--color-content-disabled);
        color: var(--color-content-disabled);
      }
    `;
  }
  if (variant === 'outline') {
    return css`
      &:disabled, &[aria-disabled='true'] {
        ${base}
        background: transparent;
        box-shadow: inset 0 0 0 var(--border-width-200) var(--color-content-disabled);
        color: var(--color-content-disabled);
      }
    `;
  }
  if (variant === 'ghost') {
    return css`
      &:disabled, &[aria-disabled='true'] {
        ${base}
        background: transparent;
        color: var(--color-content-disabled);
      }
    `;
  }
  return css`
    &:disabled, &[aria-disabled='true'] {
      ${base}
      background: var(--color-disabled-fill);
      color: var(--color-disabled-fill-inverse);
      border-color: transparent;
      box-shadow: none;
    }
  `;
};

const StyledButton = styled.button<{
  $size: ButtonSize;
  $intent: ButtonIntent;
  $variant: ButtonVariant;
  $tone: ButtonTone;
  $fullWidth: boolean;
  $underline: boolean;
}>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${(p) => (p.$fullWidth ? '100%' : 'auto')};
  /* Kill the UA button padding (1px 6px in Chromium) — the StateLayer owns
     ALL padding via the spacing tokens; without this reset every button was
     6px wider per side than the Figma spec. */
  appearance: none;
  padding: 0;
  border: none;
  cursor: pointer;
  text-decoration: none;
  font-family: var(--font-family);
  font-weight: var(--font-weight-bold);
  border-radius: var(--radius-1000);
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease,
    box-shadow 120ms ease;

  ${(p) => sizeStyles(p.$size)}
  ${(p) => colorStyles(p.$intent, p.$variant)}
  ${(p) => disabledStyles(p.$variant, p.$intent)}
  /* Inverse comes after the defaults so its states (incl. disabled) win. */
  ${(p) => (p.$tone === 'inverse' ? inverseStyles(p.$intent, p.$variant) : null)}

  /* Opting out of the ghost/secondary underline has to undo it here too, since
     colorStyles sets it on the button as well as on the Label. */
  ${(p) =>
    !p.$underline &&
    css`
      text-decoration: none;
    `}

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

const StateLayer = styled.span<{ $size: ButtonSize; $variant: ButtonVariant }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${(p) => gapFor(p.$size, p.$variant)};
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0 ${(p) => padFor(p.$size, p.$variant)};
`;

/** Sized by the button (see ICON_SIZE); any SVG fills it via currentColor. */
const IconSlot = styled.span<{ $size: ButtonSize }>`
  display: inline-flex;
  flex-shrink: 0;
  width: ${(p) => ICON_SIZE[p.$size]};
  height: ${(p) => ICON_SIZE[p.$size]};
  align-items: center;
  justify-content: center;

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

const Label = styled.span<{ $underline: boolean }>`
  white-space: nowrap;
  line-height: 1.35;
  /* Secondary ghost buttons have no background or border, so color alone would
     distinguish them (WCAG 1.4.1). A persistent underline is the non-color
     affordance (matches Figma container=none, type=secondary). */
  ${(p) =>
    p.$underline
      ? css`
          text-decoration: underline;
          text-decoration-skip-ink: none;
          text-underline-position: from-font;
        `
      : ''}
`;

/**
 * hello pc Button — pill-shaped and token-driven. Cross of intent
 * (primary/secondary) × variant (fill/outline/tonal/ghost) × size
 * (xs/sm/md/lg). Styled entirely from the hello pc CSS custom properties
 * (`--color-*`, `--space-*`, `--radius-*`, `--type-*`), which mirror the
 * Figma variables and re-theme via `[data-theme]`.
 *
 * Always renders a real `<button type="button">`. Disabled buttons use the
 * native `disabled` attribute plus `pointer-events: none` (with an
 * `[aria-disabled='true']` styling hook).
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      size = 'md',
      intent = 'primary',
      variant = 'fill',
      tone = 'default',
      startIcon,
      endIcon,
      fullWidth = false,
      underline,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    /* Ghost/secondary underlines by default (see Label); `underline` lets a
       caller opt out where the affordance is already obvious. */
    const showUnderline = underline ?? (variant === 'ghost' && intent === 'secondary');

    return (
      <StyledButton
        ref={ref}
        type={type}
        $size={size}
        $intent={intent}
        $variant={variant}
        $tone={tone}
        $fullWidth={fullWidth}
        $underline={showUnderline}
        {...props}
      >
        <StateLayer $size={size} $variant={variant}>
          {startIcon ? <IconSlot $size={size}>{startIcon}</IconSlot> : null}
          <Label $underline={showUnderline}>{children}</Label>
          {endIcon ? <IconSlot $size={size}>{endIcon}</IconSlot> : null}
        </StateLayer>
      </StyledButton>
    );
  },
);

Button.displayName = 'Button';
