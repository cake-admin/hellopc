import React from 'react';
import styled from 'styled-components';

/** Figma tooltip arrow (1.4.0 `arrow` variants): a 14 × 6px visible triangle
 *  with a rounded tip, merged into the surface so there's no sharp point
 *  (hello pc favors soft shapes). Drawn pointing down; Radix rotates it to
 *  the side it sits on. */
export const ARROW_WIDTH = 14;
export const ARROW_HEIGHT = 6;

export const SoftArrowSvg = React.forwardRef<
  SVGSVGElement,
  React.SVGProps<SVGSVGElement> & { surface?: string; stroke?: string }
>(
  ({ surface = 'var(--color-surface-inverse-container)', stroke, ...props }, ref) => (
    <svg
      ref={ref}
      width={ARROW_WIDTH}
      height={ARROW_HEIGHT}
      viewBox="0 0 13.414 6"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
      overflow="visible"
      {...props}
    >
      <path
        d="M0 0 L13.414 0 L8.121 5.293 C7.34 6.074 6.074 6.074 5.293 5.293 Z"
        fill={surface}
      />
      {stroke && (
        /* Outlines the two slanted edges so the arrow joins the content's
           1px border (visible in win hct, where the border is WindowText). */
        <path
          d="M0 0 L5.293 5.293 C6.074 6.074 7.34 6.074 8.121 5.293 L13.414 0"
          fill="none"
          stroke={stroke}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  ),
);

SoftArrowSvg.displayName = 'SoftArrowSvg';

/**
 * Positions a SoftArrowSvg from the Radix content's `data-side` / `data-align`
 * (so it follows collision flips). Figma puts the arrow at the center, or
 * `inset` px from the start / end corner — unlike Radix's own Arrow, which
 * always aims at the trigger's center and hides when it can't. Render it as
 * the last child of a Radix Content and add the arrow height to `sideOffset`.
 */
export const ArrowAnchor = styled.span<{ $w: number; $h: number; $inset: number }>`
  position: absolute;
  display: block;
  width: ${(p) => p.$w}px;
  height: ${(p) => p.$h}px;
  pointer-events: none;

  & > svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* Content below the trigger → arrow on its top edge, pointing up. */
  [data-side='bottom'] > & {
    bottom: 100%;
    transform: rotate(180deg);
  }
  [data-side='top'] > & {
    top: 100%;
  }
  [data-side='top'] > &,
  [data-side='bottom'] > & {
    left: calc(50% - ${(p) => p.$w / 2}px);
  }
  [data-side='top'][data-align='start'] > &,
  [data-side='bottom'][data-align='start'] > & {
    left: ${(p) => p.$inset}px;
  }
  [data-side='top'][data-align='end'] > &,
  [data-side='bottom'][data-align='end'] > & {
    left: auto;
    right: ${(p) => p.$inset}px;
  }

  /* Left / right: the arrow is rotated onto the vertical edge. */
  [data-side='left'] > &,
  [data-side='right'] > & {
    top: calc(50% - ${(p) => p.$h / 2}px);
  }
  [data-side='left'] > & {
    left: calc(100% - ${(p) => (p.$w - p.$h) / 2}px);
    transform: rotate(-90deg);
  }
  [data-side='right'] > & {
    right: calc(100% - ${(p) => (p.$w - p.$h) / 2}px);
    transform: rotate(90deg);
  }
  [data-side='left'][data-align='start'] > &,
  [data-side='right'][data-align='start'] > & {
    top: ${(p) => p.$inset + (p.$w - p.$h) / 2}px;
  }
  [data-side='left'][data-align='end'] > &,
  [data-side='right'][data-align='end'] > & {
    top: auto;
    bottom: ${(p) => p.$inset + (p.$w - p.$h) / 2}px;
  }
`;
