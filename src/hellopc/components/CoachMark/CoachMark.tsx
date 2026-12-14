import React from 'react';
import { Popover as RadixPopover } from 'radix-ui';
import { X } from 'lucide-react';
import styled from 'styled-components';

import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';

/* ------------------------------------------------------------------------ */
/* Geometry (Figma hellopc.coachmark, node 21357:760)                        */
/* ------------------------------------------------------------------------ */

/** Edge the arrow sits on, and where along it (Figma `arrow` variant). */
export type CoachMarkArrow =
  | 'none'
  | 'top start' | 'top' | 'top end'
  | 'bottom start' | 'bottom' | 'bottom end'
  | 'left start' | 'left' | 'left end'
  | 'right start' | 'right' | 'right end';

type Edge = 'top' | 'right' | 'bottom' | 'left';
type Align = 'start' | 'center' | 'end';

const RADIUS = 24; // --radius-400 (Figma 24); a number because it shapes the SVG path
/** Arrow reach beyond the edge, and half its width where it meets the edge. */
const ARROW_REACH = 12;
const ARROW_HALF = 10;
/** Arrow center from the start / end corner (Figma: 17.33 + 33.33 / 2). */
const ARROW_INSET = 34;
/** Rounded tip (Figma corner radius 3 on the triangle). */
const TIP_ALONG = 2.3;
const TIP_DEPTH = 2.77;

function parseArrow(arrow: CoachMarkArrow): { edge: Edge; align: Align } | null {
  if (arrow === 'none') return null;
  const [edge, pos] = arrow.split(' ') as [Edge, Align | undefined];
  return { edge, align: pos ?? 'center' };
}

const f = (n: number) => Math.round(n * 100) / 100;

/**
 * One outline for the rounded rectangle plus its soft arrow, so fill, blur,
 * stroke and shadow all follow the same union shape (as in Figma). Drawn
 * clockwise, offset by `o` so the arrow fits inside the drawing box.
 */
export function coachMarkPath(w: number, h: number, arrow: CoachMarkArrow, o = ARROW_REACH): string {
  const a = parseArrow(arrow);
  const r = Math.min(RADIUS, w / 2, h / 2);
  const at = (len: number) =>
    !a ? 0 : a.align === 'start' ? ARROW_INSET : a.align === 'end' ? len - ARROW_INSET : len / 2;
  const P = (x: number, y: number) => `${f(x + o)} ${f(y + o)}`;
  const d: string[] = [`M ${P(r, 0)}`];

  if (a?.edge === 'top') {
    const c = at(w);
    d.push(
      `L ${P(c - ARROW_HALF, 0)}`,
      `L ${P(c - TIP_ALONG, -ARROW_REACH + TIP_DEPTH)}`,
      `Q ${P(c, -ARROW_REACH)} ${P(c + TIP_ALONG, -ARROW_REACH + TIP_DEPTH)}`,
      `L ${P(c + ARROW_HALF, 0)}`,
    );
  }
  d.push(`L ${P(w - r, 0)}`, `A ${r} ${r} 0 0 1 ${P(w, r)}`);
  if (a?.edge === 'right') {
    const c = at(h);
    d.push(
      `L ${P(w, c - ARROW_HALF)}`,
      `L ${P(w + ARROW_REACH - TIP_DEPTH, c - TIP_ALONG)}`,
      `Q ${P(w + ARROW_REACH, c)} ${P(w + ARROW_REACH - TIP_DEPTH, c + TIP_ALONG)}`,
      `L ${P(w, c + ARROW_HALF)}`,
    );
  }
  d.push(`L ${P(w, h - r)}`, `A ${r} ${r} 0 0 1 ${P(w - r, h)}`);
  if (a?.edge === 'bottom') {
    const c = at(w);
    d.push(
      `L ${P(c + ARROW_HALF, h)}`,
      `L ${P(c + TIP_ALONG, h + ARROW_REACH - TIP_DEPTH)}`,
      `Q ${P(c, h + ARROW_REACH)} ${P(c - TIP_ALONG, h + ARROW_REACH - TIP_DEPTH)}`,
      `L ${P(c - ARROW_HALF, h)}`,
    );
  }
  d.push(`L ${P(r, h)}`, `A ${r} ${r} 0 0 1 ${P(0, h - r)}`);
  if (a?.edge === 'left') {
    const c = at(h);
    d.push(
      `L ${P(0, c + ARROW_HALF)}`,
      `L ${P(-ARROW_REACH + TIP_DEPTH, c + TIP_ALONG)}`,
      `Q ${P(-ARROW_REACH, c)} ${P(-ARROW_REACH + TIP_DEPTH, c - TIP_ALONG)}`,
      `L ${P(0, c - ARROW_HALF)}`,
    );
  }
  d.push(`L ${P(0, r)}`, `A ${r} ${r} 0 0 1 ${P(r, 0)}`, 'Z');
  return d.join(' ');
}

/* ------------------------------------------------------------------------ */
/* Styles                                                                    */
/* ------------------------------------------------------------------------ */

const Root = styled.div`
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-300);
  padding: var(--spacing-400) var(--spacing-500);
  color: var(--color-content-primary);
  font-family: var(--font-family);
  text-align: left;
`;

/** The surface layers extend past the content box so the arrow fits. */
const Layer = styled.div`
  position: absolute;
  inset: -${ARROW_REACH}px;
  z-index: -1;
  pointer-events: none;

  & > svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
`;

/* Figma background blur 90 = CSS blur(45px), as on the other blur surfaces. */
const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  backdrop-filter: blur(45px);
  -webkit-backdrop-filter: blur(45px);
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-100);
  min-height: 24px;
`;

const TitleRow = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: var(--spacing-100);
`;

const Title = styled.h2`
  margin: 0;
  min-width: 0;
  color: var(--color-content-primary);
  font-size: var(--type-size-subtitle);
  font-weight: var(--font-weight-medium);
  line-height: 1.35;
`;

const CloseSlot = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  margin-block: calc(var(--spacing-050) * -1);
`;

const Body = styled.div`
  color: var(--color-content-secondary);
  font-size: var(--type-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;

  & > :first-child {
    margin-top: 0;
  }
  & > :last-child {
    margin-bottom: 0;
  }
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  gap: var(--spacing-100);
  min-height: 40px;
`;

const Stepper = styled.span`
  flex: 1;
  min-width: 0;
  color: var(--color-content-secondary);
  font-size: var(--type-size-body);
  font-weight: var(--font-weight-medium);
  line-height: 1.35;
  letter-spacing: 0.1px;
`;

const Actions = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-end;
  gap: var(--spacing-100);
  margin-inline-start: auto;
`;

/* ------------------------------------------------------------------------ */
/* Surface                                                                   */
/* ------------------------------------------------------------------------ */

function useSize<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function SurfaceShape({ w, h, arrow }: { w: number; h: number; arrow: CoachMarkArrow }) {
  const id = React.useId().replace(/:/g, '');
  const d = coachMarkPath(w, h, arrow);
  const W = w + ARROW_REACH * 2;
  const H = h + ARROW_REACH * 2;
  return (
    <Layer aria-hidden>
      {/* Elevation 5 (0 8 24 light + 0 4 48 heavy), masked to the outside so
          the translucent fill isn't darkened by its own shadow. */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id={`${id}-s`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" style={{ floodColor: 'var(--color-elevation-drop-shadow-light)' }} />
            <feDropShadow dx="0" dy="4" stdDeviation="24" style={{ floodColor: 'var(--color-elevation-drop-shadow-heavy)' }} />
          </filter>
          <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
            <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="white" />
            <path d={d} fill="black" />
          </mask>
        </defs>
        <g mask={`url(#${id}-m)`}>
          <path d={d} fill="black" filter={`url(#${id}-s)`} />
        </g>
      </svg>
      <Backdrop style={{ clipPath: `path('${d}')` }} />
      {/* Fill + 1px inside stroke (Figma strokeAlign INSIDE). */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <clipPath id={`${id}-c`}>
            <path d={d} />
          </clipPath>
        </defs>
        <path d={d} fill="var(--color-surface-container-blur-high)" />
        <path
          d={d}
          fill="none"
          stroke="var(--color-stroke-border-low)"
          strokeWidth={2}
          clipPath={`url(#${id}-c)`}
        />
      </svg>
    </Layer>
  );
}

export interface CoachMarkSurfaceProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Heading (Figma `Title`). */
  title: React.ReactNode;
  /** Body copy (Figma `Body`). */
  children: React.ReactNode;
  /**
   * Badge after the title (Figma `Show badge`). A string renders a primary
   * hello pc Badge, e.g. "New"; pass a node for anything else.
   */
  badge?: React.ReactNode;
  /** Shows the close IconButton (Figma `Show close`). @default false */
  showClose?: boolean;
  /** Fires when the close IconButton is activated. */
  onClose?: () => void;
  /** Accessible name of the close button. @default 'Close' */
  closeLabel?: string;
  /** Step text for multi-step tours, e.g. "Step 1 of 4" (Figma `Show stepper`). */
  stepper?: React.ReactNode;
  /**
   * Replaces the default action Buttons (Figma `slot button group`). Pass
   * `null` to hide the footer actions (Figma `Show actions` off).
   */
  actions?: React.ReactNode;
  /** Secondary ghost Button label. @default 'Got it' */
  secondaryActionLabel?: string;
  /** Primary Button label. Omit for a single "Got it" action. */
  primaryActionLabel?: string;
  /** Secondary action. On `CoachMark`, leaving it out makes the button dismiss. */
  onSecondaryAction?: React.MouseEventHandler<HTMLButtonElement>;
  /** Primary action. On `CoachMark`, leaving it out makes the button dismiss. */
  onPrimaryAction?: React.MouseEventHandler<HTMLButtonElement>;
  /**
   * Arrow position (Figma `arrow`): the edge the arrow sits on, pointing at
   * the target. `arrow="left"` means the target is to the left.
   * @default 'none'
   */
  arrow?: CoachMarkArrow;
  /** Surface width (number = px). @default 400 */
  width?: number | string;
  /** Id for the title, for `aria-labelledby`. */
  titleId?: string;
  /** Id for the body, for `aria-describedby`. */
  bodyId?: string;
}

/**
 * The coach mark card on its own, without positioning. Use it in static
 * layouts and docs; use `CoachMark` to anchor it to a target.
 */
export const CoachMarkSurface = React.forwardRef<HTMLDivElement, CoachMarkSurfaceProps>(
  (
    {
      title,
      children,
      badge,
      showClose = false,
      onClose,
      closeLabel = 'Close',
      stepper,
      actions,
      secondaryActionLabel = 'Got it',
      primaryActionLabel,
      onSecondaryAction,
      onPrimaryAction,
      arrow = 'none',
      width = 400,
      titleId,
      bodyId,
      style,
      ...props
    },
    forwardedRef,
  ) => {
    const [ref, size] = useSize<HTMLDivElement>();
    const setRefs = (el: HTMLDivElement | null) => {
      ref.current = el;
      if (typeof forwardedRef === 'function') forwardedRef(el);
      else if (forwardedRef) forwardedRef.current = el;
    };

    const defaultActions = (
      <>
        <Button size="md" intent="secondary" variant="ghost" onClick={onSecondaryAction}>
          {secondaryActionLabel}
        </Button>
        {primaryActionLabel ? (
          <Button size="md" onClick={onPrimaryAction}>
            {primaryActionLabel}
          </Button>
        ) : null}
      </>
    );
    const footerActions = actions === undefined ? defaultActions : actions;

    return (
      <Root
        ref={setRefs}
        data-arrow={arrow}
        style={{ width, maxWidth: '100%', ...style }}
        {...props}
      >
        {size ? <SurfaceShape w={size.w} h={size.h} arrow={arrow} /> : null}
        <Header>
          <TitleRow>
            <Title id={titleId}>{title}</Title>
            {typeof badge === 'string' ? (
              <Badge color="primary" tone="solid" dot={false}>
                {badge}
              </Badge>
            ) : (
              badge
            )}
          </TitleRow>
          {showClose ? (
            <CloseSlot>
              <IconButton
                size="sm"
                intent="secondary"
                variant="ghost"
                label={closeLabel}
                icon={<X />}
                onClick={onClose}
              />
            </CloseSlot>
          ) : null}
        </Header>
        <Body id={bodyId}>{children}</Body>
        {stepper || footerActions ? (
          <Footer>
            {stepper ? <Stepper>{stepper}</Stepper> : null}
            {footerActions ? <Actions>{footerActions}</Actions> : null}
          </Footer>
        ) : null}
      </Root>
    );
  },
);
CoachMarkSurface.displayName = 'CoachMarkSurface';

/* ------------------------------------------------------------------------ */
/* Anchored coach mark                                                       */
/* ------------------------------------------------------------------------ */

const Content = styled(RadixPopover.Content)`
  z-index: 1100;
  outline: none;

  &[data-state='open'] {
    animation: coach-mark-in 180ms ease-out;
  }

  @keyframes coach-mark-in {
    from {
      opacity: 0;
      transform: scale(0.98);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const EDGE_FOR_SIDE: Record<Edge, Edge> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** Follows Radix's resolved side/align (after collision flips). */
function usePlacement(side: Edge, align: Align) {
  const [placement, setPlacement] = React.useState({ side, align });
  const observer = React.useRef<MutationObserver | null>(null);
  const ref = React.useCallback((el: HTMLDivElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    const read = () =>
      setPlacement({
        side: (el.dataset.side as Edge) ?? side,
        align: (el.dataset.align as Align) ?? align,
      });
    read();
    observer.current = new MutationObserver(read);
    observer.current.observe(el, { attributes: true, attributeFilter: ['data-side', 'data-align'] });
  }, [side, align]);
  return [ref, placement] as const;
}

export interface CoachMarkProps
  extends Omit<CoachMarkSurfaceProps, 'arrow' | 'titleId' | 'bodyId' | 'onClose'> {
  /**
   * The element the coach mark points at, rendered as-is so any existing
   * control or region keeps its layout. A single element must forward its
   * ref (hello pc components and DOM elements do); text or fragments are
   * wrapped in an inline span.
   */
  target: React.ReactNode;
  /** Whether the coach mark is shown. Tours usually control this. */
  open?: boolean;
  /** Initial state for uncontrolled usage. @default false */
  defaultOpen?: boolean;
  /** Fires when Escape, the close button or an outside press closes it. */
  onOpenChange?: (open: boolean) => void;
  /** Fires after the close IconButton is activated. */
  onClose?: () => void;
  /** Where the coach mark sits relative to the target. @default 'bottom' */
  side?: Edge;
  /** Alignment along that side. @default 'center' */
  align?: Align;
  /** Gap between target and arrow tip. @default 8 */
  sideOffset?: number;
  /** Shows the arrow pointing at the target. @default true */
  showArrow?: boolean;
  /** Closes when the user presses outside. Tours usually keep it open. @default false */
  dismissOnOutsideClick?: boolean;
}

/**
 * hello pc CoachMark (Figma `hellopc.coachmark`, node 21357:760): onboarding
 * and feature education anchored to a target. Unlike tooltips and toasts it
 * is NOT inverse — it uses the container blur high surface with regular text
 * and Buttons. Built on Radix Popover (role="dialog") for focus handling,
 * Escape, portal positioning and collision flips; the arrow follows the
 * resolved side.
 */
export const CoachMark = React.forwardRef<HTMLDivElement, CoachMarkProps>(
  (
    {
      target,
      open,
      defaultOpen = false,
      onOpenChange,
      onClose,
      side = 'bottom',
      align = 'center',
      sideOffset = 8,
      showArrow = true,
      dismissOnOutsideClick = false,
      ...surfaceProps
    },
    ref,
  ) => {
    const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
    const currentOpen = open ?? innerOpen;
    const setOpen = (next: boolean) => {
      if (open == null) setInnerOpen(next);
      onOpenChange?.(next);
    };
    const titleId = React.useId();
    const bodyId = React.useId();
    const [contentRef, placement] = usePlacement(side, align);

    const edge = EDGE_FOR_SIDE[placement.side];
    const arrow: CoachMarkArrow = !showArrow
      ? 'none'
      : ((placement.align === 'center' ? edge : `${edge} ${placement.align}`) as CoachMarkArrow);

    return (
      <RadixPopover.Root open={currentOpen} onOpenChange={setOpen}>
        {/* A single element is the anchor itself (it must forward its ref),
            so block-level targets keep their layout. Anything else gets an
            inline wrapper. */}
        <RadixPopover.Anchor asChild>
          {React.isValidElement(target) && target.type !== React.Fragment ? target : <span style={{ display: 'inline-flex' }}>{target}</span>}
        </RadixPopover.Anchor>
        <RadixPopover.Portal>
          <Content
            ref={contentRef}
            side={side}
            align={align}
            sideOffset={showArrow ? sideOffset + ARROW_REACH : sideOffset}
            collisionPadding={ARROW_REACH + 4}
            aria-labelledby={titleId}
            aria-describedby={bodyId}
            onOpenAutoFocus={(e) => {
              // Focus the dialog itself (announced via its title) rather than
              // the close button, so no focus ring shows on open.
              e.preventDefault();
              (e.currentTarget as HTMLElement | null)?.focus();
            }}
            onInteractOutside={(e) => {
              if (!dismissOnOutsideClick) e.preventDefault();
            }}
          >
            <CoachMarkSurface
              ref={ref}
              {...surfaceProps}
              /* Default actions without a handler simply dismiss ("Got it").
                 With a handler, the app decides (e.g. move to the next step). */
              onSecondaryAction={
                surfaceProps.onSecondaryAction ?? (() => setOpen(false))
              }
              onPrimaryAction={surfaceProps.onPrimaryAction ?? (() => setOpen(false))}
              arrow={arrow}
              titleId={titleId}
              bodyId={bodyId}
              onClose={() => {
                setOpen(false);
                onClose?.();
              }}
            />
          </Content>
        </RadixPopover.Portal>
      </RadixPopover.Root>
    );
  },
);
CoachMark.displayName = 'CoachMark';

export default CoachMark;
