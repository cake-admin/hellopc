import React from 'react';

/** Figma tooltip arrow (1.4.0 `arrow` variants): a 14 × 6px visible triangle
 *  with a rounded tip, merged into the surface so there's no sharp point
 *  (hello pc favors soft shapes). Drawn pointing down; Radix rotates it to
 *  the side it sits on. */
export const ARROW_WIDTH = 14;
export const ARROW_HEIGHT = 6;

export const SoftArrowSvg = React.forwardRef<
  SVGSVGElement,
  React.SVGProps<SVGSVGElement> & { surface?: string }
>(
  ({ surface = 'var(--color-surface-inverse-container)', ...props }, ref) => (
    <svg
      ref={ref}
      width={ARROW_WIDTH}
      height={ARROW_HEIGHT}
      viewBox="0 0 13.414 6"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
      {...props}
    >
      <path
        d="M0 0 L13.414 0 L8.121 5.293 C7.34 6.074 6.074 6.074 5.293 5.293 Z"
        fill={surface}
      />
    </svg>
  ),
);

SoftArrowSvg.displayName = 'SoftArrowSvg';
