// Generates src/hellopc/tokens/hellopc-vars.css from tokens.json — the CSS
// custom-property layer of the hello pc theme. Figma variables map 1:1 to
// `--color-<group>-<token>` custom properties, scoped per mode by
// `[data-theme]` (the Storybook theme decorator stamps it; `:root` defaults
// to light.a). Structural vars (spacing / radius / typography) mirror
// src/hellopc/tokens/theme.ts. Run: npm run build:hellopc-vars
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const tokensPath = join(here, '..', 'src', 'hellopc', 'tokens', 'tokens.json');
const outPath = join(here, '..', 'src', 'hellopc', 'tokens', 'hellopc-vars.css');

const { theme, value, winHct } = JSON.parse(readFileSync(tokensPath, 'utf8'));
if (!value) {
  throw new Error(
    '[cake-vars] tokens.json has no `value` section (spacing/radius/border width) — run `npm run build:hellopc-tokens` first.'
  );
}
if (!winHct) {
  throw new Error('[cake-vars] tokens.json has no `winHct` section — run `npm run build:hellopc-tokens` first.');
}

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Surface fallbacks (Figma "Fallbacks", Hello PC 1.2.0 node 16294:80): when
 *  the app shell can't render Mica, a 16px radius, or borders, a floating
 *  surface becomes a solid fill, 4px radius, no stroke, with the
 *  `container blur high` shadow (= elevation/5). The fills are hero palette
 *  primitives with no semantic variable, so they're read from the hero export:
 *  light.a blue/95, dark.a black (per the frame's previews). Figma gives no
 *  win hct value; there the system-backed blur-high fill (#202020) is used. */
const hero = JSON.parse(readFileSync(join(here, '..', '& color hero', 'color.tokens.json'), 'utf8'));
const heroHex = (group, tone) => {
  const hex = hero[group]?.[tone]?.$value?.hex;
  if (!hex) throw new Error(`[cake-vars] hero palette has no ${group}/${tone} — needed for --surface-fallback-fill.`);
  return hex.toLowerCase();
};
const FALLBACK_FILL = {
  'light.a': heroHex('blue', '95'),
  'dark.a': heroHex('black', 'black'),
  'win hct': 'var(--color-surface-container-blur-high)',
};
const fallbackFill = (mode) => `\n  /* Surface fallback fill — see Foundations/Special Surfaces */\n  --surface-fallback-fill: ${FALLBACK_FILL[mode]};\n`;

/** Windows high contrast. Figma's "win hct" collection maps every token to
 *  one of the eight Windows system colors (tokens.json `winHct.system`, built
 *  by build-hellopc-tokens). Each token points at a `--win-hct-<system>`
 *  variable, and the four Windows contrast themes (Aquatic, Desert, Dusk,
 *  Night sky) only swap those eight values. `data-win-hct="system"` uses the
 *  CSS system colors, so an app follows whatever theme Windows is set to. */
const winHctSystem = (group, name) => {
  const system = winHct.system[group]?.[name];
  if (!system) throw new Error(`[cake-vars] win hct: no system color for color/${group}/${name} — rebuild tokens.json.`);
  // Brand-fixed tokens (e.g. fileType/*) carry a literal hex instead.
  if (system.startsWith('#')) return system;
  // Transparent in every contrast theme (e.g. elevation/dropShadow*).
  if (system === 'transparent') return system;
  return `var(--win-hct-${kebab(system)})`;
};

/** CSS system-color keywords for the live OS palette (forced-colors / Edge WebView2). */
const CSS_SYSTEM_COLORS = {
  window: 'Canvas',
  windowText: 'CanvasText',
  hotlight: 'LinkText',
  grayText: 'GrayText',
  highlight: 'Highlight',
  highlightText: 'HighlightText',
  buttonFace: 'ButtonFace',
  buttonText: 'ButtonText',
};
const paletteLines = (palette) =>
  Object.entries(palette)
    .map(([name, value]) => `  --win-hct-${kebab(name)}: ${value};`)
    .join('\n');

/** One mode's color groups → sorted `--color-<group>-<token>: value;` lines. */
function colorLines(mode) {
  const lines = [];
  for (const [group, tokens] of Object.entries(theme[mode])) {
    for (const [name, value] of Object.entries(tokens)) {
      if (typeof value !== 'string') continue;
      const out = mode === 'win hct' ? winHctSystem(group, name) : value;
      lines.push(`  --color-${kebab(group)}-${kebab(name)}: ${out};`);
    }
  }
  return lines.sort();
}

/** Value tokens (spacing / radius / border width) from the Figma "hellopc
 *  spacing" collection, flowing through tokens.json. Names map 1:1 to the
 *  Figma variables: `spacing/100` ⇄ `--spacing-100` · `radius/050` ⇄
 *  `--radius-050` · `borderWidth/100` ⇄ `--border-width-100`. */
const valueLines = (items, comment) =>
  `\n  /* ${comment} */\n` + items.map((t) => `  --${t.name}: ${t.px}px;`).join('\n') + '\n';

const structure = `${valueLines(value.spacing, 'Spacing — Figma spacing/*')}${valueLines(value.radius, 'Radius — Figma radius/*')}${valueLines(value.borderWidth, 'Border width — Figma borderWidth/*')}
  /* Typography — theme.font / theme.typography (rem @ 16px root) */
  --font-family: 'Rookery New', 'Rookery', system-ui, sans-serif;
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 700;
  --type-size-caption: 0.75rem;
  --type-size-helper: 0.875rem;
  --type-size-body: 0.875rem;
  --type-size-subject: 1rem;
  --type-size-subtitle: 1.125rem;
  --type-size-title: 1.25rem;
  --type-size-page: 1.75rem;
  --type-size-greeting: 2rem;
  --type-size-hero: 2.625rem;
  --type-size-data: 4.25rem;
`;

/** Shadows composed from the mode-scoped elevation color vars.
 *  `--elevation-<n>` mirrors the Figma `elevation/<n>` effect styles 1:1 (each
 *  is a key + ambient layer). `--elevation-low` / `--elevation-high` predate
 *  the numbered scale and are kept for existing call sites — see
 *  Foundations/Elevation. */
const elevation = `
  /* Elevation — Figma elevation/<n> (colors resolve per data-theme) */
  --elevation-0:
    0 1px 2px 0 var(--color-elevation-drop-shadow-light),
    0 0 4px 0 var(--color-elevation-drop-shadow-heavy);
  --elevation-1:
    0 1px 4px 0 var(--color-elevation-drop-shadow-light),
    0 1px 8px 0 var(--color-elevation-drop-shadow-heavy);
  --elevation-2:
    0 2px 8px 0 var(--color-elevation-drop-shadow-light),
    0 2px 16px 0 var(--color-elevation-drop-shadow-heavy);
  --elevation-3:
    0 4px 12px 0 var(--color-elevation-drop-shadow-light),
    0 3px 24px 0 var(--color-elevation-drop-shadow-heavy);
  --elevation-4:
    0 6px 18px 0 var(--color-elevation-drop-shadow-light),
    0 4px 36px 0 var(--color-elevation-drop-shadow-heavy);
  --elevation-5:
    0 8px 24px 0 var(--color-elevation-drop-shadow-light),
    0 4px 48px 0 var(--color-elevation-drop-shadow-heavy);

  /* Legacy, pre-scale aliases. */
  --elevation-low: 0 1px 2px 0 var(--color-elevation-drop-shadow-light);
  --elevation-high: 0 12px 32px -4px var(--color-elevation-drop-shadow-heavy);

  /* Surface fallback (no Mica / 16px radius / borders in the app shell) —
     Figma "Fallbacks": 4px radius, no stroke, container-blur-high shadow. */
  --surface-fallback-radius: var(--radius-050);
  --surface-fallback-shadow: var(--elevation-5);
`;

/** Hello PC 1.4.0 renamed most tokens (text+icon → content, badge → accent,
 *  surfaces → surface, space-* → spacing-*, stroke-* → border-width-*, …).
 *  The old custom properties stay as aliases of the new ones for one release
 *  so apps on the previous names keep their colors while they migrate.
 *  Declared on every `[data-theme]` scope (not just :root) so each alias
 *  resolves against that scope's theme. */
const renames = JSON.parse(readFileSync(join(here, 'token-renames-1.4.0.json'), 'utf8')).renames;
const legacyLines = Object.entries(renames)
  .map(([oldName, newName]) => `  ${oldName}: var(${newName});`)
  .sort()
  .join('\n');

const WIN_HCT_DEFAULT = 'aquatic';
const allWinHct = [...Object.entries(winHct.themes), ['system', CSS_SYSTEM_COLORS]];
const hctLabel = (key) =>
  key === 'system' ? 'system (live Windows colors)' : key === WIN_HCT_DEFAULT ? `${key} (default)` : key;
/* Each data-win-hct element declares its palette and the --win-hct-* values
   inherit down, so the nearest data-win-hct wins (a nested Aquatic scope
   inside Desert stays Aquatic, and so does everything inside it). A
   win hct scope with no data-win-hct on it or above it gets Aquatic. */
const winHctPalettes = allWinHct
  .map(([key, palette]) => {
    const selector =
      key === WIN_HCT_DEFAULT
        ? `[data-theme='win hct']:not([data-win-hct]):not([data-win-hct] *),\n[data-win-hct='${key}']`
        : `[data-win-hct='${key}']`;
    return `/* Windows contrast theme: ${hctLabel(key)} */\n${selector} {\n${paletteLines(palette)}\n}`;
  })
  .join('\n\n');
const winHctSystemPalette = `/* !important so live system colors win over every palette rule, including
   the default Aquatic selector and nested data-win-hct scopes. */
@media (forced-colors: active) {
  [data-theme='win hct'],
  [data-win-hct] {
${paletteLines(CSS_SYSTEM_COLORS).replace(/: (.*);$/gm, ': $1 !important;').replace(/^/gm, '  ')}
  }
}`;

const banner = `/* GENERATED by scripts/build-hellopc-css-vars.mjs from tokens.json.
 * Do not edit by hand — run \`npm run build:hellopc-vars\`.
 * Figma variable "color/<group>/<token>" ⇄ CSS \`--color-<group>-<token>\`. */
`;

const css = `${banner}
:root,
[data-theme='light.a'] {
${colorLines('light.a').join('\n')}
${fallbackFill('light.a')}${structure}${elevation}}

[data-theme='dark.a'] {
${colorLines('dark.a').join('\n')}
${fallbackFill('dark.a')}}

[data-theme='win hct'] {
${colorLines('win hct').join('\n')}
${fallbackFill('win hct')}}

${winHctPalettes}

${winHctSystemPalette}

/* Deprecated (Hello PC 1.4.0): pre-1.4.0 names, kept as aliases for one release.
 * Use the new names above. Map: scripts/token-renames-1.4.0.json */
:root,
[data-theme] {
${legacyLines}
}
`;

writeFileSync(outPath, css);
const count = colorLines('light.a').length;
const modeCount = Object.keys(theme).length;
console.log(
  `[cake-vars] wrote src/hellopc/tokens/hellopc-vars.css — ${count} color vars × ${modeCount} modes + structure, ` +
    `${Object.keys(winHct.themes).length} win hct themes, ${Object.keys(renames).length} deprecated aliases.`
);
