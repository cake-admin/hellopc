// Generates src/hellopc/tokens/tokens.json for the NEW "hello pc" design system
// from the Figma DTCG export in the repo-root "& theme.a" folder (source of
// truth). Run: npm run build:hellopc-tokens
//
// The "& theme.a" files hold the semantic color layer (color.<group>.<leaf>)
// with light.a + dark.a modes. We emit:
//   - theme: nested { <mode>: { <groupKey>: { <leafKey>: "#hex" | "rgba(...)" } } }
//     with camelCase keys that are ergonomic to use in styled-components.
//   - list:  flat metadata (group, leaf, figma path, both modes) for docs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url)); // scripts/
const repoRoot = join(here, '..');
const themeDir = join(repoRoot, '& theme.a');
const valueFile = join(repoRoot, '& spacing', 'Value.tokens.json');
const outDir = join(repoRoot, 'src', 'hellopc', 'tokens');

// Figma renamed the semantic collection's root from "&color" to "color" (1.0.1
// token restructure). Accept either so older exports still build.
const readColor = (file) => {
  const json = JSON.parse(readFileSync(join(themeDir, file), 'utf8'));
  const set = json.color ?? json['&color'];
  if (!set) {
    throw new Error(`[build:hellopc-tokens] "${file}" has no "color" (or "&color") root.`);
  }
  return set;
};

const light = readColor('Light.a.tokens.json');
const dark = readColor('Dark.a.tokens.json');
// "win hct" — Windows High-Contrast Theme contributed in Figma. Same semantic
// color layer as light.a/dark.a, aliased to the "win hct system" colors.
// Figma exports it as the light.a mode of an extended "win hct" collection;
// save that file here as "Win hct.tokens.json".
const winHct = readColor('Win hct.tokens.json');

// "text+icon" -> "textIcon", "border low" -> "borderLow",
// "containerPop-windows" -> "containerPopWindows", "primaryHover" -> "primaryHover",
// "errorOn surface text (Destructive Btn)" -> "errorOnSurfaceTextDestructiveBtn"
const camel = (name) => {
  const words = String(name)
    .replace(/[+/()-]/g, ' ')
    .split(' ')
    .filter(Boolean);
  return words
    .map((w, i) =>
      i === 0
        ? w.charAt(0).toLowerCase() + w.slice(1)
        : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join('');
};

// DTCG color value -> CSS color string. Preserves alpha as rgba().
const colorString = (value) => {
  if (!value) return null;
  const alpha = typeof value.alpha === 'number' ? value.alpha : 1;
  if (alpha >= 0.999) {
    return typeof value.hex === 'string' ? value.hex.toLowerCase() : null;
  }
  const [r, g, b] = (value.components || []).map((x) =>
    Math.round((x || 0) * 255)
  );
  return `rgba(${r}, ${g}, ${b}, ${Math.round(alpha * 1000) / 1000})`;
};

const isMeta = (k) => k.startsWith('$');

// Groups can nest more than one level (Figma 1.2: color/inverse/surfaces/…,
// color/ai/consumer/…). A token's "leaf" is its path below the top-level group,
// joined with "/" — e.g. group "ai", leaf "consumer/primary start". camel()
// folds the "/" away, so the CSS var stays 1:1 with the Figma path:
// color/ai/consumer/primary start ⇄ --color-ai-consumer-primary-start.
const leafPaths = (node, prefix = []) => {
  const out = [];
  for (const k of Object.keys(node).filter((key) => !isMeta(key))) {
    const child = node[k];
    if (child && child.$type) out.push([...prefix, k].join('/'));
    else if (child && typeof child === 'object') out.push(...leafPaths(child, [...prefix, k]));
  }
  return out;
};

const tokenAt = (set, group, leaf) =>
  leaf.split('/').reduce((node, part) => node?.[part], set[group]);

// Aliases arrive as "{color.<group>.<leaf>}" where a nested leaf is dotted
// ("{color.inverse.surfaces.container high}"). Names may themselves contain
// no "." in practice, but try the literal key first, then the dotted walk.
const aliasTarget = (set, path) => {
  const [group, ...rest] = path.split('.');
  return set[group]?.[rest.join('.')] ?? tokenAt(set, group, rest.join('/'));
};

// Some tokens are exported as DTCG references to another token in the same
// mode, e.g. "{color.primary.primary}", instead of a resolved color. Follow the
// reference (and chains of them) within the same set.
const resolve = (set, value, mode, seen = new Set()) => {
  if (typeof value !== 'string') return value;
  const m = value.match(/^\{(?:&?color)\.([^}]+)\}$/);
  if (!m) throw new Error(`[build:hellopc-tokens] ${mode}: unsupported value ${value}`);
  if (seen.has(value)) throw new Error(`[build:hellopc-tokens] ${mode}: alias cycle at ${value}`);
  seen.add(value);
  const target = aliasTarget(set, m[1]);
  if (!target) throw new Error(`[build:hellopc-tokens] ${mode}: ${value} points to a missing token`);
  return resolve(set, target.$value, mode, seen);
};

const tokenCss = (set, group, leaf, mode) => {
  const token = tokenAt(set, group, leaf);
  if (!token) return null;
  return colorString(resolve(set, token.$value, mode));
};

const buildMode = (set, mode) => {
  const out = {};
  for (const group of Object.keys(set).filter((k) => !isMeta(k))) {
    const gKey = camel(group);
    out[gKey] = out[gKey] || {};
    for (const leaf of leafPaths(set[group])) {
      const key = camel(leaf);
      if (key in out[gKey]) {
        throw new Error(`[build:hellopc-tokens] ${mode}: "${group}/${leaf}" collides with another token as "${gKey}.${key}"`);
      }
      const css = tokenCss(set, group, leaf, mode);
      if (!css) throw new Error(`[build:hellopc-tokens] ${mode}: "${group}/${leaf}" has no usable color value`);
      out[gKey][key] = css;
    }
  }
  return out;
};

const buildList = () => {
  const list = [];
  for (const group of Object.keys(light).filter((k) => !isMeta(k))) {
    for (const leaf of leafPaths(light[group])) {
      list.push({
        group,
        groupKey: camel(group),
        leaf,
        leafKey: camel(leaf),
        figmaPath: `color/${group}/${leaf}`,
        lightA: tokenCss(light, group, leaf, 'light.a'),
        darkA: tokenCss(dark, group, leaf, 'dark.a'),
        winHct: tokenCss(winHct, group, leaf, 'win hct'),
      });
    }
  }
  return list;
};

// ---- Value tokens (spacing / radius / border width) from "& spacing/Value.tokens.json" ----
// Mode-independent numeric variables. Hello PC 1.4.0 flattened them to
// spacing/<step>, radius/<step> and borderWidth/<step> (were
// Spacing/<bucket>/space-*, Border/Radius/radius-*, Border/Stroke/stroke-*).
// Emitted as arrays sorted by size so docs can list them in order.
const buildValue = () => {
  let raw;
  try {
    raw = JSON.parse(readFileSync(valueFile, 'utf8'));
  } catch {
    console.warn('[build:hellopc-tokens] "& spacing/Value.tokens.json" not found — skipping spacing/radius/border width.');
    return null;
  }
  const collect = (group, cssPrefix) => {
    const section = raw[group];
    if (!section) throw new Error(`[build:hellopc-tokens] "& spacing/Value.tokens.json" has no "${group}" group.`);
    return Object.keys(section)
      .filter((k) => !isMeta(k) && typeof section[k].$value === 'number')
      .map((step) => ({ name: `${cssPrefix}-${step}`, step, px: section[step].$value, figmaPath: `${group}/${step}` }))
      .sort((a, b) => a.px - b.px || a.step.localeCompare(b.step));
  };
  return {
    spacing: collect('spacing', 'spacing'),
    radius: collect('radius', 'radius'),
    borderWidth: collect('borderWidth', 'border-width'),
  };
};

// ---- Windows high contrast: which system color each token uses ----
// The win hct collection aliases every token to one of the eight Windows
// system colors ("win hct system"), sometimes through another hellopc token.
// Follow those aliases to the system color so the CSS can switch between the
// four Windows contrast themes (and the live OS colors) with one variable each.
const SYSTEM_COLORS = {
  SystemColorWindowColor: 'window',
  SystemColorWindowTextColor: 'windowText',
  SystemColorHotlightColor: 'hotlight',
  SystemColorGrayTextColor: 'grayText',
  SystemColorHighlightColor: 'highlight',
  SystemColorHighlightTextColor: 'highlightText',
  SystemColorButtonFaceColor: 'buttonFace',
  SystemColorButtonTextColor: 'buttonText',
};
const winHctSystemOf = (group, leaf, seen = new Set()) => {
  const key = `${group}/${leaf}`;
  if (seen.has(key)) throw new Error(`[build:hellopc-tokens] win hct: alias cycle at color/${key}`);
  seen.add(key);
  const token = tokenAt(winHct, group, leaf);
  const alias = token?.$extensions?.['com.figma.aliasData'];
  if (!alias) return null;
  if (alias.targetVariableSetName === 'win hct system') return SYSTEM_COLORS[alias.targetVariableName] ?? null;
  const [root, g, ...rest] = alias.targetVariableName.split('/');
  if (root !== 'color' || !g) return null;
  return winHctSystemOf(g, rest.join('/'), seen);
};
/* Groups Figma deliberately leaves un-overridden in the win hct extension:
   brand-fixed marks (file-type icon colors) keep their light.a value, so the
   map stores that literal hex instead of a system color. */
const WIN_HCT_FIXED_GROUPS = new Set(['fileType']);
const buildWinHctMap = () => {
  const out = {};
  for (const group of Object.keys(winHct).filter((k) => !isMeta(k))) {
    const gKey = camel(group);
    out[gKey] = {};
    for (const leaf of leafPaths(winHct[group])) {
      const system = winHctSystemOf(group, leaf);
      /* A literal, fully transparent value means "draw nothing" in every
         contrast theme (the drop shadows), so it needs no system color. */
      const token = tokenAt(winHct, group, leaf);
      if (!system && !token?.$extensions?.['com.figma.aliasData'] && token?.$value?.alpha === 0) {
        out[gKey][camel(leaf)] = 'transparent';
        continue;
      }
      if (!system && WIN_HCT_FIXED_GROUPS.has(group)) {
        const hex = tokenAt(winHct, group, leaf)?.$value?.hex;
        if (!hex) throw new Error(`[build:hellopc-tokens] win hct: color/${group}/${leaf} has no value.`);
        out[gKey][camel(leaf)] = hex.toLowerCase();
        continue;
      }
      if (!system) {
        throw new Error(
          `[build:hellopc-tokens] win hct: color/${group}/${leaf} does not resolve to a Windows system color. ` +
            'Map it to one of the "win hct system" colors in Figma.'
        );
      }
      out[gKey][camel(leaf)] = system;
    }
  }
  return out;
};

// The four Windows contrast themes, one export each in "& win hct".
const WIN_HCT_THEMES = { aquatic: 'Aquatic', desert: 'Desert', dusk: 'Dusk', 'night-sky': 'Night sky' };
const buildWinHctThemes = () => {
  const out = {};
  for (const [key, file] of Object.entries(WIN_HCT_THEMES)) {
    const json = JSON.parse(readFileSync(join(repoRoot, '& win hct', `${file}.tokens.json`), 'utf8'));
    out[key] = {};
    for (const [figmaName, name] of Object.entries(SYSTEM_COLORS)) {
      const hex = json[figmaName]?.$value?.hex;
      if (!hex) throw new Error(`[build:hellopc-tokens] "& win hct/${file}.tokens.json" has no ${figmaName}.`);
      out[key][name] = hex.toLowerCase();
    }
  }
  return out;
};

const value = buildValue();

const out = {
  $comment:
    'GENERATED by scripts/build-hellopc-tokens.mjs from "& theme.a/*.tokens.json" + "& spacing/Value.tokens.json" (Figma DTCG exports). Do not edit by hand — run `npm run build:hellopc-tokens`.',
  modes: ['light.a', 'dark.a', 'win hct'],
  theme: {
    'light.a': buildMode(light, 'light.a'),
    'dark.a': buildMode(dark, 'dark.a'),
    'win hct': buildMode(winHct, 'win hct'),
  },
  ...(value ? { value } : {}),
  winHct: { system: buildWinHctMap(), themes: buildWinHctThemes() },
  list: buildList(),
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'tokens.json'), JSON.stringify(out, null, 2) + '\n');

const groups = Object.keys(out.theme['light.a']).length;
const valueCount = value
  ? value.spacing.length + value.radius.length + value.borderWidth.length
  : 0;
console.log(
  `[build:hellopc-tokens] wrote src/hellopc/tokens/tokens.json — ${groups} groups, ${out.list.length} color tokens x${out.modes.length} modes (${out.modes.join(', ')}), ${valueCount} value tokens (spacing/radius/border width), win hct x4 themes.`
);
