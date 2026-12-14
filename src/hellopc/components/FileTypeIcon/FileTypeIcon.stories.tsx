import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { FileTypeIcon, FILE_TYPE_LABELS, fileTypeFromName, type FileType } from './FileTypeIcon';

const TYPES = Object.keys(FILE_TYPE_LABELS) as FileType[];

const Grid = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
      gap: 16,
      color: 'var(--color-content-secondary)',
      fontFamily: 'var(--font-family)',
      fontSize: 'var(--type-size-caption)',
    }}
  >
    {children}
  </div>
);

const meta = {
  title: 'Components/File Type Icon',
  component: FileTypeIcon,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
Full-color file-type marks (Figma \`hellopc.file.type\`, new in hello pc 1.4.0):
PDF, Word, Excel, PowerPoint, TXT, MD, Zip, Audio, APK, Folder and Unknown. Use
them wherever people scan a list of files — Document Tile, AI file attachments,
upload lists.

The mark colors are **recognition colors**, so they don't follow the theme the
way other tokens do: light.a and dark.a are the same except where dark.a lifts a
color for 3:1 contrast (Excel, TXT, MD, APK, Unknown), and win hct keeps them
as they are.

## Usage

\`\`\`tsx
<FileTypeIcon type="pdf" />
<FileTypeIcon type={fileTypeFromName(file.name)} />
<FileTypeIcon type="folder" size={32} label="Folder" />
\`\`\`

\`fileTypeFromName\` maps common extensions (pdf, doc/docx, xls/xlsx/csv,
ppt/pptx, txt, md, zip/rar/7z, mp3/wav/…, apk) and returns \`unknown\` for
anything else.

## Design tokens used

| Part | Tokens |
| --- | --- |
| Page / folder | \`--color-file-type-pdf\`, \`-word\`, \`-excel\`, \`-power-point\`, \`-txt\`, \`-md\`, \`-zip\`, \`-audio\`, \`-apk\`, \`-folder\`, \`-unknown\` |
| Fold and glyph | \`--color-file-type-on-fill\` |
| Size | 24px grid; \`size\` scales it |

## Accessibility

- Decorative by default (\`aria-hidden\`), because a file name or type label
  normally sits next to it.
- When the icon stands alone, pass \`label\` (for example "PDF document"); it
  then renders as \`role="img"\` with that name. \`FILE_TYPE_LABELS\` has stock
  wording for each type.

## Do / Don't

| Do | Don't |
| --- | --- |
| Use \`unknown\` when the type isn't recognised. | Fall back to a different format's icon. |
| Use \`folder\` for directories. | Recolor the marks to match a theme. |
| Pair the icon with the file name. | Rely on the icon alone to say what the file is. |
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { type: 'pdf', size: 24 },
  argTypes: {
    type: { control: 'select', options: TYPES, table: { category: 'Content' } },
    size: { control: { type: 'number', min: 16, max: 96 }, table: { category: 'Appearance' } },
    label: { control: 'text', table: { category: 'Accessibility' } },
  },
} satisfies Meta<typeof FileTypeIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Interactive playground — drive every prop from the Controls panel below. */
export const Playground: Story = {};

/** QA matrix — all 11 formats at 24px and 48px. Audit under every theme via the toolbar. */
export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Grid>
      {TYPES.map((type) => (
        <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileTypeIcon type={type} />
          <FileTypeIcon type={type} size={48} />
          <span>{type}</span>
        </div>
      ))}
    </Grid>
  ),
};

/** Picking the icon from a file name. */
export const FromFileName: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Grid>
      {['Q3 report.pdf', 'Budget.xlsx', 'Notes.md', 'Song.mp3', 'Archive.7z', 'README'].map((name) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileTypeIcon type={fileTypeFromName(name)} />
          <span>{name}</span>
        </div>
      ))}
    </Grid>
  ),
};

/** A labelled icon is announced as an image with that name. */
export const LabelledIcon: Story = {
  args: { label: 'PDF document' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'PDF document' })).toBeInTheDocument();
  },
};
