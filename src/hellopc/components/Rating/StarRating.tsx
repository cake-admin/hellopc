import React from 'react';
import styled, { css } from 'styled-components';
import { Star } from 'lucide-react';

export type StarRatingSize = 'xs' | 'sm' | 'lg';

export interface StarRatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The score, 0–`max`. Stars are drawn to the nearest half (3.4 → 3½ stars). */
  value: number;
  /** How many stars make the scale. @default 5 */
  max?: number;
  /**
   * `xs` 16px stars (12px text, for dense rows and cards), `sm` 28px stars
   * (12px text), `lg` 32px stars (bold 20 value, medium 16 label).
   * @default 'sm'
   */
  size?: StarRatingSize;
  /**
   * Shows the score as text before the stars (Figma `showValue`), formatted with
   * one decimal ("4.0") unless you pass `valueText`.
   * @default false
   */
  showValue?: boolean;
  /** Custom score text (e.g. "4.3 (128)"); implies `showValue`. */
  valueText?: string;
  /** Optional label after the stars ("Approved supplier"). */
  label?: string;
  /**
   * Accessible name for the whole rating. Defaults to "Rated N out of M stars",
   * prefixed with `label` when one is given.
   */
  'aria-label'?: string;
}

/** Star size and outline per size (Figma .rating/star 21087:802: 16 / 28 / 32
 *  with a 1.5 / 2 / 2px stroke, geometry). */
const STAR = { xs: '16px', sm: '28px', lg: '32px' } as const;
const STROKE = { xs: '1.5px', sm: '2px', lg: '2px' } as const;

type StarState = 'empty' | 'half' | 'filled';

const Root = styled.div<{ $size: StarRatingSize }>`
  display: inline-flex;
  align-items: center;
  gap: ${(p) => (p.$size === 'lg' ? 'var(--spacing-100)' : 'var(--spacing-050)')};
  font-family: var(--font-family);
  color: var(--color-content-primary);
  line-height: 1.35;
`;

const Stars = styled.span<{ $size: StarRatingSize }>`
  display: inline-flex;
  align-items: center;
  gap: ${(p) => (p.$size === 'xs' ? 'var(--spacing-025)' : 'var(--spacing-050)')};
`;

/** Filled stars: rating-filled with a rating-outline edge; empty stars: a
 *  rating-empty outline; half stars clip a filled star over an empty one at
 *  50% (Figma "fill-clip"). Shape carries the meaning, so the win hct
 *  system-color mapping still reads. The outline is a non-scaling stroke so it
 *  matches Figma's px weight at every size. */
const StarGlyph = styled.span<{ $size: StarRatingSize }>`
  position: relative;
  display: inline-flex;
  width: ${(p) => STAR[p.$size]};
  height: ${(p) => STAR[p.$size]};

  & svg {
    width: 100%;
    height: 100%;
    stroke-width: ${(p) => STROKE[p.$size]};
    stroke-linejoin: round;
  }
  & svg * {
    vector-effect: non-scaling-stroke;
  }
`;

const EmptyStar = styled(Star)`
  fill: none;
  stroke: var(--color-rating-empty);
`;

const FilledStar = styled(Star)`
  fill: var(--color-rating-filled);
  stroke: var(--color-rating-outline);
`;

/** Left half of a filled star, laid over the empty one. */
const HalfClip = styled.span`
  position: absolute;
  inset: 0;
  width: 50%;
  overflow: hidden;

  & > svg {
    width: 200%;
  }
`;

const StarIcon = ({ state, size }: { state: StarState; size: StarRatingSize }) => (
  <StarGlyph $size={size}>
    {state === 'filled' ? <FilledStar /> : <EmptyStar />}
    {state === 'half' ? (
      <HalfClip>
        <FilledStar />
      </HalfClip>
    ) : null}
  </StarGlyph>
);

const valueStyles = {
  xs: css`
    font-size: var(--type-size-caption);
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.2px;
  `,
  sm: css`
    font-size: var(--type-size-caption);
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.2px;
  `,
  lg: css`
    font-size: var(--type-size-title);
    font-weight: var(--font-weight-bold);
  `,
};

const labelStyles = {
  xs: css`
    font-size: var(--type-size-caption);
    font-weight: var(--font-weight-regular);
    letter-spacing: 0.2px;
  `,
  sm: css`
    font-size: var(--type-size-caption);
    font-weight: var(--font-weight-regular);
    letter-spacing: 0.2px;
  `,
  lg: css`
    font-size: var(--type-size-subject);
    font-weight: var(--font-weight-medium);
  `,
};

const Value = styled.span<{ $size: StarRatingSize }>`
  ${(p) => valueStyles[p.$size]}
`;

const Label = styled.span<{ $size: StarRatingSize }>`
  ${(p) => labelStyles[p.$size]}
`;

/**
 * hello pc Star Rating — a read-only star score for reviews, scores and
 * relationship strength (Figma `hellopc.rating`, set 17303:429). Display only:
 * it shows a result and takes no input. For collecting a score, use `Rating`.
 */
export const StarRating = React.forwardRef<HTMLDivElement, StarRatingProps>(
  (
    { value, max = 5, size = 'sm', showValue = false, valueText, label, 'aria-label': ariaLabel, ...props },
    ref,
  ) => {
    const clamped = Math.min(Math.max(value, 0), max);
    /* Nearest half star, per Figma's 0.5-step rating variants. */
    const halves = Math.round(clamped * 2);
    const shownValue = valueText ?? clamped.toFixed(1);
    const name =
      ariaLabel ??
      `${label ? `${label}: ` : ''}Rated ${Number.isInteger(clamped) ? clamped : clamped.toFixed(1)} out of ${max} stars`;

    return (
      <Root ref={ref} role="img" aria-label={name} $size={size} {...props}>
        {showValue || valueText ? (
          <Value $size={size} aria-hidden>
            {shownValue}
          </Value>
        ) : null}
        <Stars aria-hidden $size={size}>
          {Array.from({ length: max }, (_, i) => {
            const state: StarState =
              halves >= (i + 1) * 2 ? 'filled' : halves === i * 2 + 1 ? 'half' : 'empty';
            return <StarIcon key={i} state={state} size={size} />;
          })}
        </Stars>
        {label ? (
          <Label $size={size} aria-hidden>
            {label}
          </Label>
        ) : null}
      </Root>
    );
  },
);

StarRating.displayName = 'StarRating';

export default StarRating;
