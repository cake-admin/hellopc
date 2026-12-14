import React from 'react';
import styled, { css } from 'styled-components';
import { X } from 'lucide-react';

import { Button } from '../Button/Button';
import { IconButton } from '../Button/IconButton';
import { ModalIcon, type ModalIconType } from '../Modal/ModalIcon';
import { aiGradient, type AiSegment } from '../AI/aiSegment';

export type InlineNotificationStatus = 'info' | 'success' | 'warning' | 'error' | 'neutral' | 'ai';
export type InlineNotificationLayout = 'stacked' | 'compact';

export interface InlineNotificationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * Semantic treatment (Figma `status`). `ai` swaps the surface for the AI
   * segment gradient and the glyph for the AI search icon — for messages
   * about an AI feature, such as Clipboard Enhanced Search.
   * @default 'info'
   */
  status?: InlineNotificationStatus;
  /**
   * `stacked` puts the actions on their own row under the text (primary fill +
   * secondary ghost). `compact` keeps one row with a single secondary-fill
   * action before the close button — for short messages in narrow spots.
   * @default 'stacked'
   */
  layout?: InlineNotificationLayout;
  /** AI segment for `status="ai"` (picks the `--color-ai-<segment>-surface-*` gradient). @default 'consumer' */
  segment?: AiSegment;
  /** Heading (Figma `Title`, 16 medium). */
  title?: React.ReactNode;
  /** Supporting copy (Figma `Description`, 14 regular). */
  description?: React.ReactNode;
  /**
   * Icon slot (Figma 1.4.0 `Icon` slot). Defaults to the `status` glyph; pass
   * a 24px glyph to replace it, or `null` to hide it.
   */
  icon?: React.ReactNode | null;
  /** Replaces the default action buttons. */
  actions?: React.ReactNode;
  /** Primary action label. Stacked: primary fill button. Compact: the single secondary fill button. */
  primaryActionLabel?: string;
  onPrimaryAction?: React.MouseEventHandler<HTMLButtonElement>;
  /** Secondary action label (stacked only): a secondary ghost button. */
  secondaryActionLabel?: string;
  onSecondaryAction?: React.MouseEventHandler<HTMLButtonElement>;
  /** Shows the close button (Figma `Dismissible`) when supplied. */
  onDismiss?: React.MouseEventHandler<HTMLButtonElement>;
  /** Accessible name for the close button. @default 'Dismiss' */
  dismissLabel?: string;
}

const STATUS_ICON: Record<Exclude<InlineNotificationStatus, 'ai'>, ModalIconType> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  neutral: 'neutral',
};

/** Figma `search_ai` glyph (24 × 23 artboard), exported from the 1.4.0
 *  `status=ai` variant. */
const AiSearchGlyph = () => (
  <svg viewBox="0 0 24 23" width="24" height="24" fill="none" aria-hidden focusable="false">
    <path
      fill="currentColor"
      d="M12.0002 2C16.9706 2.00024 21.0002 6.02959 21.0002 11C21.0002 13.1168 20.2663 15.0608 19.0432 16.5977L21.1584 18.6865L19.7522 20.1104L17.6321 18.0166C16.09 19.256 14.1326 19.9999 12.0002 20C9.85416 20 7.88379 19.2479 6.33716 17.9941C7.14566 18.0411 7.97211 17.7382 8.54126 17.085C9.56167 17.6662 10.7419 18 12.0002 18C15.866 17.9998 19.0002 14.8658 19.0002 11C19.0002 7.13415 15.866 4.00024 12.0002 4C10.7421 4 9.56159 4.33297 8.54126 4.91406C7.97214 4.26121 7.14541 3.95799 6.33716 4.00488C7.88373 2.75134 9.85434 2 12.0002 2ZM5.83813 6.43652C6.08741 5.85487 6.9121 5.85487 7.16138 6.43652L8.21899 8.90332C8.29184 9.07302 8.42717 9.2085 8.59692 9.28125L11.0637 10.3379C11.6453 10.5871 11.6451 11.4117 11.0637 11.6611L8.59692 12.7188C8.42713 12.7915 8.29182 12.9269 8.21899 13.0967L7.16138 15.5635C6.9121 16.1451 6.08741 16.1451 5.83813 15.5635L4.78052 13.0967C4.70769 12.9269 4.57239 12.7915 4.40259 12.7188L1.93579 11.6611C1.35445 11.4117 1.35425 10.5871 1.93579 10.3379L4.40259 9.28125C4.57234 9.2085 4.70767 9.07302 4.78052 8.90332L5.83813 6.43652Z"
    />
  </svg>
);

const Root = styled.div<{ $status: InlineNotificationStatus; $layout: InlineNotificationLayout; $segment: AiSegment }>`
  box-sizing: border-box;
  display: flex;
  flex-direction: ${(p) => (p.$layout === 'stacked' ? 'column' : 'row')};
  align-items: ${(p) => (p.$layout === 'stacked' ? 'stretch' : 'flex-start')};
  gap: ${(p) => (p.$layout === 'stacked' ? 'var(--spacing-200)' : 'var(--spacing-300)')};
  width: 100%;
  padding: var(--spacing-300);
  border-radius: var(--radius-300);
  /* Figma: 1px inside stroke/borderLow on surface/onContainerHigh. */
  box-shadow: inset 0 0 0 var(--border-width-100) var(--color-stroke-border-low);
  font-family: var(--font-family);
  ${(p) =>
    p.$status === 'ai'
      ? css`
          background: ${aiGradient(p.$segment, 'surface')};
        `
      : css`
          background: var(--color-surface-on-container-high);
        `}
`;

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-300);
  min-width: 0;
`;

const IconAndText = styled.div`
  display: flex;
  flex: 1 1 0%;
  align-items: flex-start;
  gap: var(--spacing-300);
  min-width: 0;
`;

/** 24px icon slot; ModalIcon's 4px padding is pulled back so the glyph sits
 *  on the text's first line like Figma. */
const IconSlot = styled.span`
  display: inline-flex;
  flex: none;
  width: 24px;
  height: 24px;
  color: var(--color-content-on-surface);

  & > span {
    margin: calc(-1 * var(--spacing-050));
  }
  & svg {
    width: 24px;
    height: 24px;
    display: block;
  }
`;

const Text = styled.div`
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  gap: var(--spacing-075);
  min-width: 0;
`;

const Title = styled.p`
  margin: 0;
  color: var(--color-content-primary);
  font-size: var(--type-size-subject);
  font-weight: var(--font-weight-medium);
  line-height: 1.35;
`;

const Description = styled.p`
  margin: 0;
  color: var(--color-content-secondary);
  font-size: var(--type-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
`;

/** Stacked actions line up with the text: 24px icon + 16px gap = 40px inset. */
const Actions = styled.div<{ $layout: InlineNotificationLayout; $inset: boolean }>`
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--spacing-100);
  padding-left: ${(p) => (p.$layout === 'stacked' && p.$inset ? 'calc(24px + var(--spacing-300))' : '0')};
`;

/**
 * hello pc InlineNotification — a message that sits in the page flow, inside
 * the content it is about (Figma `hellopc.inline.notification`). Unlike Toast
 * it doesn't float or time out, and unlike Notification it isn't part of a
 * notification center. Calendar uses it for its inline alert.
 *
 * Statuses: info, success, warning, error, neutral, and `ai` (AI segment
 * gradient surface and the AI search glyph). Layouts: `stacked` and `compact`.
 * The leading icon is a slot: keep the status glyph, swap it, or hide it.
 *
 * It renders a plain `<div>`. When it appears in response to something the
 * person did, give it `role="status"` (or `role="alert"` for errors) so screen
 * readers announce it.
 */
export const InlineNotification = React.forwardRef<HTMLDivElement, InlineNotificationProps>(
  (
    {
      status = 'info',
      layout = 'stacked',
      segment = 'consumer',
      title,
      description,
      icon,
      actions,
      primaryActionLabel,
      onPrimaryAction,
      secondaryActionLabel,
      onSecondaryAction,
      onDismiss,
      dismissLabel = 'Dismiss',
      ...props
    },
    ref,
  ) => {
    const resolvedIcon =
      icon === null
        ? null
        : icon ??
          (status === 'ai' ? (
            <AiSearchGlyph />
          ) : (
            <ModalIcon type={STATUS_ICON[status]} decorative />
          ));

    const defaultActions =
      layout === 'compact' ? (
        primaryActionLabel ? (
          <Button size="sm" intent="secondary" variant="fill" onClick={onPrimaryAction}>
            {primaryActionLabel}
          </Button>
        ) : null
      ) : (
        <>
          {primaryActionLabel ? (
            <Button size="sm" onClick={onPrimaryAction}>
              {primaryActionLabel}
            </Button>
          ) : null}
          {secondaryActionLabel ? (
            <Button size="sm" intent="secondary" variant="ghost" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </Button>
          ) : null}
        </>
      );
    const hasActions =
      actions !== undefined || Boolean(primaryActionLabel) || (layout === 'stacked' && Boolean(secondaryActionLabel));

    const body = (
      <IconAndText>
        {resolvedIcon ? <IconSlot>{resolvedIcon}</IconSlot> : null}
        {title || description ? (
          <Text>
            {title ? <Title>{title}</Title> : null}
            {description ? <Description>{description}</Description> : null}
          </Text>
        ) : null}
      </IconAndText>
    );

    const dismiss = onDismiss ? (
      <IconButton label={dismissLabel} icon={<X />} size="sm" intent="secondary" variant="ghost" onClick={onDismiss} />
    ) : null;

    const actionRow = hasActions ? (
      <Actions $layout={layout} $inset={Boolean(resolvedIcon)}>
        {actions ?? defaultActions}
      </Actions>
    ) : null;

    return (
      <Root ref={ref} $status={status} $layout={layout} $segment={segment} {...props}>
        {layout === 'stacked' ? (
          <>
            <TopRow>
              {body}
              {dismiss}
            </TopRow>
            {actionRow}
          </>
        ) : (
          <>
            {body}
            {actionRow}
            {dismiss}
          </>
        )}
      </Root>
    );
  },
);

InlineNotification.displayName = 'InlineNotification';

export default InlineNotification;
