import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft } from 'lucide-react';
import { Card } from '../hellopc/components/Card';
import { Badge } from '../hellopc/components/Badge';
import { pageGutterX } from '../styles/pageChrome';
import { StickyWallpaper } from './HomePage';
import { withBrand } from '../components/BrandName';
import heroBg from '../assets/home/hero-bg.png';

const ROOKERY = "'Rookery New', Rookery, var(--font-family)";

/**
 * Hero title on the wallpaper. Same ink mapping as Home/Resources:
 * white in light/dark, black in HCT.
 */
const Page = styled.div`
  --page-on-media: #ffffff;

  position: relative;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  font-family: var(--font-family);

  html[data-theme='win hct'] & {
    --page-on-media: #000000;
  }
`;

const Layer = styled.div`
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const Hero = styled.section`
  display: flex;
  align-items: flex-end;
  min-height: 200px;
  padding-top: var(--spacing-200);
  padding-bottom: var(--spacing-200);
  ${pageGutterX}
  box-sizing: border-box;
`;

const HeroTitle = styled.h1`
  margin: 0;
  font-family: ${ROOKERY};
  font-size: var(--type-size-hero);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;
  color: var(--page-on-media);
`;

const Content = styled.section`
  flex: 1;
  backdrop-filter: blur(45px);
  background: var(--color-surface-container-blur-high);
  box-shadow: var(--elevation-5);
  padding-top: var(--spacing-600);
  padding-bottom: var(--spacing-600);
  ${pageGutterX}
  display: flex;
  flex-direction: column;
  gap: var(--spacing-600);
`;

const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-100);
  align-self: flex-start;
  font-size: var(--type-size-body);
  font-weight: var(--font-weight-medium);
  letter-spacing: 0.2px;
  color: var(--color-primary-fill);
  text-decoration: none;

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }

  &:hover {
    text-decoration: underline;
    color: var(--color-primary-fill);
  }
`;

const Intro = styled.div`
  margin: var(--spacing-200) 0 0;
  max-width: 40rem;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-300);
`;

const IntroText = styled.p`
  margin: 0;
  font-size: var(--type-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;
  color: var(--color-content-secondary);
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-400);
  max-width: 48rem;
`;

const SectionTitle = styled.h2`
  margin: 0;
  font-family: ${ROOKERY};
  font-size: var(--type-size-page);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;
  color: var(--color-content-primary);
`;

const SectionCopy = styled.p`
  margin: 0;
  font-size: var(--type-size-body);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;
  color: var(--color-content-secondary);
  max-width: 40rem;
`;

const CardInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-300);
  padding: var(--spacing-600);
  box-sizing: border-box;
  font-family: ${ROOKERY};
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-100);
  align-items: flex-start;
`;

const CardTitle = styled.h3`
  margin: 0;
  font-family: ${ROOKERY};
  font-size: var(--type-size-title);
  font-weight: var(--font-weight-bold);
  line-height: 1.35;
  color: var(--color-content-primary);
`;

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-150);
`;

const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-200);
  font-size: var(--type-size-subject);
  font-weight: var(--font-weight-regular);
  line-height: 1.35;
  letter-spacing: 0.2px;
  color: var(--color-content-primary);

  p {
    margin: 0;
  }
`;

const VersionTimeline = styled.div`
  position: relative;
  padding-left: var(--spacing-500);

  &::before {
    content: '';
    position: absolute;
    left: var(--spacing-100);
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--color-stroke-border);
  }
`;

const VersionEntry = styled.div`
  position: relative;
  margin-bottom: var(--spacing-500);

  &:last-child {
    margin-bottom: 0;
  }

  &::before {
    content: '';
    position: absolute;
    left: calc(-1 * var(--spacing-500) + var(--spacing-100) - 5px);
    top: 6px;
    width: 12px;
    height: 12px;
    border-radius: var(--radius-1000);
    background: ${(p) =>
      p.$latest
        ? 'var(--color-primary-fill)'
        : 'var(--color-secondary-fill)'};
    border: var(--border-width-100) solid var(--color-surface-container);
    box-shadow: 0 0 0 2px var(--color-stroke-border);
  }
`;

const VersionHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-150);
  margin-bottom: var(--spacing-300);
`;

const VersionNumber = styled.h3`
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-150);
  font-family: ${ROOKERY};
  font-size: var(--type-size-title);
  font-weight: var(--font-weight-bold);
  line-height: 1.35;
  color: var(--color-content-primary);
`;

const VersionDate = styled.span`
  font-size: var(--type-size-caption);
  color: var(--color-content-secondary);
  letter-spacing: 0.2px;
`;

const ChangeList = styled.ul`
  margin: 0;
  padding-left: var(--spacing-400);
  font-size: var(--type-size-body);
  line-height: 1.5;
  letter-spacing: 0.2px;
  color: var(--color-content-secondary);

  li {
    margin-bottom: var(--spacing-100);

    &:last-child {
      margin-bottom: 0;
    }
  }

  strong {
    color: var(--color-content-primary);
    font-weight: var(--font-weight-medium);
  }
`;

const StrategyGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--spacing-400);
`;

/** Matches the WhatsNew hello pc 1.5.0 entry (Dec 22, 2026). */
const CURRENT_RELEASE = {
  version: '1.5.0',
  date: 'December 22, 2026',
  title: 'hello pc 1.5.0',
  release: 'minor',
  summary:
    'Selection Card, plus dark mode and contrast theme fixes; React package @cake-admin/cakeand 4.6.0.',
  body: [
    'hello pc 1.5.0 adds Selection Card and a round of fixes for dark mode, contrast themes, and text contrast. The React package @cake-admin/cakeand 4.6.0 is now available.',
    'Nothing was removed, so existing projects can update in place.',
  ],
  changes: [
    { type: 'Added', text: 'Selection Card component with radio and checkbox groups' },
    { type: 'Changed', text: 'Cards show a border in dark mode' },
    { type: 'Changed', text: 'Contrast themes no longer use drop shadows' },
    { type: 'Fixed', text: 'Inverse ghost button labels stay readable on hover, press, and focus' },
    { type: 'Fixed', text: 'Helper text and the Notification "New" label use higher-contrast status text colors' },
  ],
};

const PRIOR_RELEASES = [
  {
    version: '1.4.0',
    date: 'December 14, 2026',
    description:
      'Code library aligned with the Figma 1.4.0 library; React package @cake-admin/cakeand 4.5.0.',
    changes: [
      { type: 'Added', text: 'Coach Mark and File Type Icon components' },
      { type: 'Added', text: 'Windows contrast themes (Aquatic, Desert, Dusk, Night sky) and a winHct prop on CakeProvider' },
      { type: 'Added', text: 'Inline Notification AI status, Rating xs size with half stars, Calendar today marker and alert' },
      { type: 'Changed', text: 'Color tokens renamed to role-based names; old names kept as aliases' },
      { type: 'Changed', text: 'Document Tile list layout and system icon preview; tooltip arrow placements' },
      { type: 'Changed', text: 'Icon button outlines are 2px; menus, modals, and side sheets get a visible edge in dark' },
      { type: 'Fixed', text: 'Every component maps to Windows system colors in high contrast' },
    ],
  },
  {
    version: '1.3.0',
    date: 'November 25, 2026',
    description:
      'Code library aligned with the Figma 1.3.0 library; React package @cake-admin/cakeand 4.4.0.',
    changes: [
      { type: 'Added', text: 'Side Sheet, Empty State, and Document Tile components' },
      { type: 'Added', text: 'Table filters (Filter Menu, Filter Rule Builder, Filter Bar), grouped rows, and Data Card' },
      { type: 'Added', text: 'AI Button, AI Sources, AI Feedback, and AI Message Response components' },
      { type: 'Added', text: 'Section Header, Field and Field Group, Textarea, Star Rating, Thumbs Rating, Window Title Bar, and Avatar Group' },
      { type: 'Added', text: 'Control hover and star rating color tokens from Figma 1.3.0' },
      { type: 'Changed', text: 'Table uses native table semantics and shows a selection count in the action bar' },
      { type: 'Changed', text: 'Primary tonal buttons use the tonal overlay tokens' },
      { type: 'Fixed', text: 'Hover, disabled, and validation states stay readable in Windows high contrast' },
    ],
  },
  {
    version: '1.2.0',
    date: 'November 17, 2026',
    description:
      'Code library aligned with the Figma 1.2.0 library; React package @cake-admin/cakeand 4.3.0.',
    changes: [
      { type: 'Added', text: 'AI query input, mode toggle, context menu, and file attachment components' },
      { type: 'Added', text: 'Link and Rating components' },
      { type: 'Added', text: 'Destructive intent and inverse tone for Button and IconButton' },
      { type: 'Added', text: 'Control, inverse, AI, and link color tokens from Figma 1.2.0' },
      { type: 'Added', text: 'Surface fallbacks for shells without Mica, rounded corners, or borders' },
      { type: 'Changed', text: 'Toasts sit on the inverse surface with inverse buttons' },
      { type: 'Changed', text: 'Breadcrumb crumbs are underlined links; the current page is plain text' },
      { type: 'Changed', text: 'Button icons size to the button: 18px on XS/S, 24px on M/L' },
    ],
  },
  {
    version: '1.0.0',
    date: 'August 13, 2026',
    description: 'Unified Lenovo + Motorola design system for PC software.',
    changes: [
      { type: 'Added', text: 'Public hello pc Figma community library' },
      { type: 'Added', text: 'React component library on Radix with Storybook docs' },
      { type: 'Added', text: 'Design foundations — color, type, spacing, elevation, surfaces' },
      { type: 'Added', text: 'AI styling guidance for overview, gradient, and logo & icon' },
      { type: 'Added', text: 'Developer resources, data visualization playground, and AI Labs starter' },
    ],
  },
  {
    version: 'hello pc Web V2',
    date: 'October 8, 2025',
    description: 'Modern responsive design system built with React',
    changes: [
      { type: 'Added', text: 'hello pc Web V2 site and documentation' },
      { type: 'Added', text: 'WCAG 2.2 AA accessibility baseline' },
      { type: 'Added', text: 'Standardized design tokens and enhanced components' },
    ],
  },
  {
    version: '1.4.0',
    date: 'May 1, 2025',
    description: 'Accessibility and interaction consistency update',
    changes: [
      { type: 'Changed', text: 'Core components and focus states for WCAG 2.2' },
      { type: 'Changed', text: 'Interaction consistency across core components' },
      { type: 'Changed', text: 'Color contrast for readability' },
    ],
  },
];

const VersionControl = () => (
  <Page>
    <StickyWallpaper aria-hidden>
      <img src={heroBg} alt="" />
    </StickyWallpaper>

    <Layer>
      <Hero>
        <HeroTitle>Version control</HeroTitle>
      </Hero>

      <Content>
        <BackLink to="/resources/whats-new">
          <ArrowLeft aria-hidden />
          Back to what&apos;s new
        </BackLink>

        <Intro>
          <IntroText>
            {withBrand(
              'Track the evolution of hello pc through version history and changelog entries. We follow semantic versioning so teams know what changed and how to adopt it.',
            )}
          </IntroText>
        </Intro>

        <Section>
          <SectionTitle>Current version</SectionTitle>
          <SectionCopy>
            {withBrand(
              `We're currently on hello pc ${CURRENT_RELEASE.version}, a ${CURRENT_RELEASE.release} release that builds on the 1.0.0 unified system across Figma, React, Storybook, and foundations.`,
            )}
          </SectionCopy>

          <Card elevation="low">
            <CardInner>
              <TitleBlock>
                <CardTitle>{withBrand(CURRENT_RELEASE.title)}</CardTitle>
                <BadgeRow>
                  <Badge color="secondary" tone="subtle" dot={false}>
                    {CURRENT_RELEASE.date}
                  </Badge>
                  <Badge
                    color="primary"
                    tone={CURRENT_RELEASE.release === 'major' ? 'solid' : 'subtle'}
                    dot={false}
                  >
                    {CURRENT_RELEASE.release === 'major' ? 'Major release' : 'Minor release'}
                  </Badge>
                  <Badge color="primary" tone="subtle" dot={false}>
                    Latest
                  </Badge>
                </BadgeRow>
              </TitleBlock>
              <CardBody>
                {CURRENT_RELEASE.body.map((para) => (
                  <p key={para.slice(0, 40)}>{withBrand(para)}</p>
                ))}
              </CardBody>
            </CardInner>
          </Card>
        </Section>

        <Section>
          <SectionTitle>Changelog</SectionTitle>
          <SectionCopy>
            {withBrand(
              'A history of releases, improvements, and new features across hello pc and earlier hello pc Web milestones.',
            )}
          </SectionCopy>

          <VersionTimeline>
            <VersionEntry $latest>
              <VersionHeader>
                <VersionNumber>
                  v{CURRENT_RELEASE.version}
                  <Badge color="primary" tone="solid" dot={false}>
                    Latest
                  </Badge>
                  <Badge color="primary" tone="subtle" dot={false}>
                    {CURRENT_RELEASE.release === 'major' ? 'Major' : 'Minor'}
                  </Badge>
                </VersionNumber>
                <VersionDate>{CURRENT_RELEASE.date}</VersionDate>
                <IntroText>{withBrand(CURRENT_RELEASE.summary)}</IntroText>
              </VersionHeader>
              <ChangeList>
                {CURRENT_RELEASE.changes.map((change) => (
                  <li key={change.text}>
                    <strong>{change.type}:</strong> {withBrand(change.text)}
                  </li>
                ))}
              </ChangeList>
            </VersionEntry>

            {PRIOR_RELEASES.map((release) => (
              <VersionEntry key={`${release.version}-${release.date}`}>
                <VersionHeader>
                  <VersionNumber>v{withBrand(release.version)}</VersionNumber>
                  <VersionDate>{release.date}</VersionDate>
                  <IntroText>{withBrand(release.description)}</IntroText>
                </VersionHeader>
                <ChangeList>
                  {release.changes.map((change) => (
                    <li key={change.text}>
                      <strong>{change.type}:</strong> {withBrand(change.text)}
                    </li>
                  ))}
                </ChangeList>
              </VersionEntry>
            ))}
          </VersionTimeline>
        </Section>

        <Section>
          <SectionTitle>Versioning strategy</SectionTitle>
          <SectionCopy>
            We follow semantic versioning (SemVer) to communicate the nature of
            each change clearly.
          </SectionCopy>
          <StrategyGrid>
            <Card elevation="low">
              <CardInner>
                <CardTitle>Major versions</CardTitle>
                <IntroText>
                  Incompatible API changes that may require updates to existing
                  implementations. These releases include breaking changes and new
                  major features.
                </IntroText>
              </CardInner>
            </Card>
            <Card elevation="low">
              <CardInner>
                <CardTitle>Minor versions</CardTitle>
                <IntroText>
                  New functionality added in a backwards-compatible manner —
                  features and improvements without breaking changes.
                </IntroText>
              </CardInner>
            </Card>
            <Card elevation="low">
              <CardInner>
                <CardTitle>Patch versions</CardTitle>
                <IntroText>
                  Backwards-compatible bug fixes and minor improvements focused on
                  stability.
                </IntroText>
              </CardInner>
            </Card>
          </StrategyGrid>
        </Section>
      </Content>
    </Layer>
  </Page>
);

export default VersionControl;
