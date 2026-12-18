import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const readme = fs.readFileSync(README_PATH, 'utf8');

const expectedBaseCards = [
  'header',
  'about',
  'stack',
  'stats',
  'languages',
  'activity',
  'projects-header',
  ...config.projects.map((p) => `project-${p.id}`),
  ...config.socials.map((s) => `social-${s.id}`),
  'footer'
];

const expectedFiles = expectedBaseCards.flatMap((name) => [`${name}-light.svg`, `${name}-dark.svg`]);

let svgCount = 0;
for (const file of expectedFiles) {
  const fullPath = path.join(CARDS_DIR, file);
  if (!fs.existsSync(fullPath)) {
    fail(`Missing SVG card: profile/cards/${file}`);
    continue;
  }
  const svg = fs.readFileSync(fullPath, 'utf8');
  svgCount += 1;

  if (!svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')) {
    fail(`${file}: Missing standard SVG root header.`);
  }
  if (!svg.trimEnd().endsWith('</svg>')) {
    fail(`${file}: Missing closing </svg> tag.`);
  }
  if (/<script\b/i.test(svg)) {
    fail(`${file}: Contains forbidden <script> tag.`);
  }
  if (!svg.includes('data:font/woff2;base64,')) {
    fail(`${file}: Missing embedded subsetted JetBrains Mono WOFF2 font.`);
  }
  if (!svg.includes('@keyframes')) {
    fail(`${file}: Missing internal CSS @keyframes animation.`);
  }
  if (!svg.includes('prefers-reduced-motion: reduce')) {
    fail(`${file}: Missing prefers-reduced-motion: reduce support.`);
  }
  if (/>\s*(undefined|NaN)\s*</.test(svg)) {
    fail(`${file}: Contains rendered undefined or NaN text.`);
  }
  // Check for raw unescaped ampersands outside XML entities
  const textWithoutEntities = svg.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g, '');
  if (textWithoutEntities.includes('&')) {
    fail(`${file}: Contains unescaped '&' character.`);
  }
}

// Validate README paths and alt attributes
const srcMatches = [...readme.matchAll(/(?:srcset|src)="([^"]+)"/g)].map((m) => m[1]);
if (srcMatches.length === 0) {
  fail('README.md contains no image sources.');
}
for (const rel of srcMatches) {
  const target = path.resolve(ROOT_DIR, rel);
  if (!fs.existsSync(target)) {
    fail(`README.md references missing image path: ${rel}`);
  }
}

const imgTags = [...readme.matchAll(/<img\b([^>]*)>/g)];
for (const tag of imgTags) {
  const altMatch = tag[1].match(/\balt="([^"]*)"/);
  if (!altMatch || altMatch[1].trim().length < 8) {
    fail(`README.md <img> missing meaningful alt text: ${tag[0].slice(0, 80)}`);
  }
}

// Validate project URLs in README
for (const proj of config.projects) {
  if (!readme.includes(`href="${proj.url}"`)) {
    fail(`README.md missing repository link for ${proj.title}: ${proj.url}`);
  }
}

// Validate social URLs in README
for (const soc of config.socials) {
  if (!readme.includes(`href="${soc.url}"`)) {
    fail(`README.md missing social link for ${soc.label}: ${soc.url}`);
  }
}

// Check theme parity
const lightSrcs = readme.match(/profile\/cards\/[a-z0-9-]+-light\.svg/g) || [];
const darkSrcs = readme.match(/profile\/cards\/[a-z0-9-]+-dark\.svg/g) || [];
if (new Set(lightSrcs).size !== expectedBaseCards.length) {
  warnings.push(`README references ${new Set(lightSrcs).size} unique light SVGs (expected ${expectedBaseCards.length}).`);
}
if (new Set(darkSrcs).size !== expectedBaseCards.length) {
  warnings.push(`README references ${new Set(darkSrcs).size} unique dark SVGs (expected ${expectedBaseCards.length}).`);
}

// Check avatar header actually includes 1,600 rounded squares (40x40)
for (const mode of ['light', 'dark']) {
  const headerSvg = fs.readFileSync(path.join(CARDS_DIR, `header-${mode}.svg`), 'utf8');
  const pxCount = (headerSvg.match(/rx="1\.3[0-9]"|rx="1\.4[0-9]"|rx="1\.2[0-9]"/g) || []).length;
  if (pxCount < 1200) {
    warnings.push(`header-${mode}.svg: unexpected pixel count match (${pxCount}), verify 40x40 avatar.`);
  }
}

console.log(`[validate] Checked ${svgCount}/${expectedFiles.length} SVG cards`);
console.log(`[validate] Checked ${srcMatches.length} README image references & ${imgTags.length} alt attributes`);
console.log(`[validate] Data source: ${data.dataSource} (isSample=${data.isSample}, repos=${data.stats.publicRepos}, stars=${data.stats.stars}, followers=${data.stats.followers}, contrib=${data.stats.totalContributions})`);

if (warnings.length > 0) {
  for (const w of warnings) console.warn(`[validate] WARN: ${w}`);
}
if (errors.length > 0) {
  for (const e of errors) console.error(`[validate] FAIL: ${e}`);
  process.exit(1);
}
console.log('[validate] ALL CHECKS PASSED.');
