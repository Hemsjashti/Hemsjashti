import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import {
  siCss,
  siGit,
  siGithub,
  siGmail,
  siHtml5,
  siInstagram,
  siJavascript,
  siNetlify,
  siOpenjdk,
  siPython,
  siReact,
  siVercel
} from 'simple-icons';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const FONT_DIR = path.join(ROOT_DIR, 'node_modules', '@fontsource', 'jetbrains-mono', 'files');

const FONT_REGULAR_PATH = path.join(FONT_DIR, 'jetbrains-mono-latin-400-normal.woff2');
const FONT_BOLD_PATH = path.join(FONT_DIR, 'jetbrains-mono-latin-700-normal.woff2');

const FONT_REGULAR_BUF = fs.readFileSync(FONT_REGULAR_PATH);
const FONT_BOLD_BUF = fs.readFileSync(FONT_BOLD_PATH);

const SIMPLE_ICONS = {
  html5: siHtml5,
  css: siCss,
  javascript: siJavascript,
  openjdk: siOpenjdk,
  python: siPython,
  git: siGit,
  github: siGithub,
  react: siReact,
  vercel: siVercel,
  netlify: siNetlify,
  gmail: siGmail,
  instagram: siInstagram
};

// Custom geometric 24x24 line icons when simple-icons does not ship an icon
function customIconMarkup(name, color) {
  switch (name) {
    case 'responsive':
      return `
        <rect x="2" y="4" width="14" height="10" rx="1" fill="none" stroke="${color}" stroke-width="1.8"/>
        <path d="M6 17h6M9 14v3" stroke="${color}" stroke-width="1.8" stroke-linecap="square"/>
        <rect x="16.5" y="9" width="5.5" height="10" rx="1" fill="none" stroke="${color}" stroke-width="1.8"/>
        <rect x="18.6" y="16.4" width="1.3" height="1.3" fill="${color}"/>
      `;
    case 'uiux':
      return `
        <rect x="2.5" y="2.5" width="8.5" height="8.5" rx="1" fill="none" stroke="${color}" stroke-width="1.8"/>
        <rect x="13" y="2.5" width="8.5" height="4" rx="0.8" fill="none" stroke="${color}" stroke-width="1.8"/>
        <rect x="13" y="8.5" width="8.5" height="13" rx="1" fill="none" stroke="${color}" stroke-width="1.8"/>
        <rect x="2.5" y="13" width="8.5" height="8.5" rx="1" fill="none" stroke="${color}" stroke-width="1.8"/>
        <rect x="4.8" y="4.8" width="3.9" height="3.9" fill="${color}"/>
      `;
    case 'dsa':
      return `
        <path d="M12 6.5L6.5 14M12 6.5L17.5 14M6.5 17.5L4.5 19.5M6.5 17.5L9 19.5M17.5 17.5L15 19.5M17.5 17.5L19.5 19.5" stroke="${color}" stroke-width="1.6" stroke-linecap="square"/>
        <rect x="9.5" y="2.5" width="5" height="5" rx="0.8" fill="${color}"/>
        <rect x="4" y="13" width="5" height="5" rx="0.8" fill="none" stroke="${color}" stroke-width="1.8"/>
        <rect x="15" y="13" width="5" height="5" rx="0.8" fill="none" stroke="${color}" stroke-width="1.8"/>
      `;
    case 'vscode':
      return `
        <path d="M16.5 3L21 5.2V18.8L16.5 21L7.2 13.5L4 16L2.5 15V9L4 8L7.2 10.5L16.5 3Z" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="miter"/>
        <path d="M16.5 3V21M7.2 10.5L16.5 17.2M7.2 13.5L16.5 6.8" stroke="${color}" stroke-width="1.4"/>
      `;
    case 'linkedin':
      return `
        <rect x="2.5" y="2.5" width="19" height="19" rx="2" fill="none" stroke="${color}" stroke-width="1.9"/>
        <rect x="6.5" y="6.2" width="2.5" height="2.5" fill="${color}"/>
        <rect x="6.5" y="10.2" width="2.5" height="7.3" fill="${color}"/>
        <path d="M11.6 17.5V10.2H14V11.4C14.5 10.5 15.5 10 16.6 10C18.4 10 19.3 11.2 19.3 13.1V17.5H16.8V13.6C16.8 12.6 16.4 12.1 15.6 12.1C14.6 12.1 14.1 12.8 14.1 13.9V17.5H11.6Z" fill="${color}"/>
      `;
    case 'project-apple':
      return `
        <rect x="3" y="4" width="18" height="12" rx="1.2" fill="none" stroke="${color}" stroke-width="1.7"/>
        <path d="M8 20H16M12 16V20" stroke="${color}" stroke-width="1.7"/>
        <rect x="6" y="7" width="12" height="6" fill="none" stroke="${color}" stroke-width="1.2"/>
      `;
    case 'project-portal':
      return `
        <rect x="3" y="3.5" width="18" height="17" rx="1.2" fill="none" stroke="${color}" stroke-width="1.7"/>
        <path d="M3 8H21" stroke="${color}" stroke-width="1.6"/>
        <path d="M7 12.2L9.4 14.2L7 16.2M11.5 16.2H16.5" stroke="${color}" stroke-width="1.6" stroke-linecap="square"/>
      `;
    case 'project-uid':
      return `
        <rect x="3" y="3" width="8" height="18" rx="1" fill="none" stroke="${color}" stroke-width="1.7"/>
        <rect x="13.5" y="3" width="7.5" height="8" rx="1" fill="none" stroke="${color}" stroke-width="1.7"/>
        <rect x="13.5" y="13" width="7.5" height="8" rx="1" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="1.7"/>
      `;
    default:
      return `<rect x="4" y="4" width="16" height="16" rx="1.5" fill="none" stroke="${color}" stroke-width="1.8"/>`;
  }
}

function renderIcon(iconKey, color, x, y, size) {
  if (!iconKey) return '';
  if (iconKey.startsWith('custom:')) {
    const customName = iconKey.slice('custom:'.length);
    const scale = size / 24;
    return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})">${customIconMarkup(customName, color)}</g>`;
  }
  const icon = SIMPLE_ICONS[iconKey];
  if (!icon) {
    throw new Error(`Unknown icon key "${iconKey}". Add it to SIMPLE_ICONS or prefix with "custom:".`);
  }
  const scale = size / 24;
  return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="${color}"/></g>`;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxChars, maxLines = 3) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  // Handle truncation ellipsis cleanly only if words genuinely remain
  const consumed = lines.join(' ').length;
  const original = words.join(' ');
  if (consumed < original.length && lines.length > 0) {
    let last = lines[lines.length - 1];
    if (last.length > maxChars - 1) last = last.slice(0, maxChars - 1).trimEnd();
    lines[lines.length - 1] = `${last}…`;
  }
  return lines;
}

function shortHash(seed) {
  return crypto.createHash('sha256').update(String(seed)).digest('hex').slice(0, 7);
}

function formatNumber(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('en-US');
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function resolveAvatarPath(configuredPath) {
  const candidates = [
    path.resolve(ROOT_DIR, configuredPath),
    path.resolve(ROOT_DIR, configuredPath.replace(/^profile\//i, 'PROFILE/')),
    path.resolve(ROOT_DIR, configuredPath.replace(/^PROFILE\//i, 'profile/'))
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  throw new Error(
    `Avatar file not found. Checked: ${candidates.join(', ')}. Do not substitute missing images.`
  );
}

const fontSubsetCache = new Map();

async function embedFontFaceCSS(textSample) {
  // Always include ASCII printable core + symbols used across cards
  const baseChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz .-_/|:;,#@$%&*+=<>()[]{}?!·—–…↗→■□▣●';
  const uniqueChars = [...new Set((baseChars + textSample).split(''))].sort().join('');

  async function subsetToBase64(buf, weight) {
    const key = `${weight}:${uniqueChars}`;
    if (fontSubsetCache.has(key)) return fontSubsetCache.get(key);
    const out = await subsetFont(buf, uniqueChars, { targetFormat: 'woff2' });
    const b64 = Buffer.from(out).toString('base64');
    fontSubsetCache.set(key, b64);
    return b64;
  }

  const [regB64, boldB64] = await Promise.all([
    subsetToBase64(FONT_REGULAR_BUF, 400),
    subsetToBase64(FONT_BOLD_BUF, 700)
  ]);

  return `
    @font-face {
      font-family: 'JBMono';
      font-style: normal;
      font-weight: 400;
      src: url('data:font/woff2;base64,${regB64}') format('woff2');
    }
    @font-face {
      font-family: 'JBMono';
      font-style: normal;
      font-weight: 700;
      src: url('data:font/woff2;base64,${boldB64}') format('woff2');
    }
  `;
}

// Frame 0 is ALWAYS 100% visible (completed default state!).
// Loop: Hold (0-66%) -> Clear (66-76%) -> Rebuild (76-97%) -> Hold (97-100%)
function baseCardCSS(fontCSS, t, duration = 12, extra = '') {
  return `
    ${fontCSS}
    svg, text {
      font-family: 'JBMono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      shape-rendering: geometricPrecision;
    }
    .sq-cycle {
      opacity: 1;
      animation: sqCycle ${duration}s cubic-bezier(0.22, 1, 0.36, 1) infinite;
      animation-delay: var(--d, 0s);
    }
    .sq-soft {
      opacity: 1;
      animation: sqSoft ${duration}s ease-in-out infinite;
      animation-delay: var(--d, 0s);
    }
    .sq-cursor {
      animation: sqBlink 1.15s steps(2, start) infinite;
    }
    .sq-pulse {
      animation: sqPulse 2.8s ease-in-out infinite;
    }
    @keyframes sqCycle {
      0%, 64% { opacity: 1; }
      72% { opacity: 0.14; }
      80% { opacity: 0.14; }
      92%, 100% { opacity: 1; }
    }
    @keyframes sqSoft {
      0%, 64% { opacity: 1; }
      74% { opacity: 0.35; }
      88%, 100% { opacity: 1; }
    }
    @keyframes sqBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.12; }
    }
    @keyframes sqPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    ${extra}
    @media (prefers-reduced-motion: reduce) {
      .sq-cycle, .sq-soft, .sq-cursor, .sq-pulse, .anim-rm {
        animation: none !important;
        opacity: 1 !important;
        transform: none !important;
      }
    }
  `;
}

function cornerBrackets(w, h, color, accent, size = 10) {
  return `
    <g fill="${color}">
      <rect x="0" y="0" width="${size}" height="2"/>
      <rect x="0" y="0" width="2" height="${size}"/>
      <rect x="${w - size}" y="0" width="${size}" height="2"/>
      <rect x="${w - 2}" y="0" width="2" height="${size}"/>
      <rect x="0" y="${h - 2}" width="${size}" height="2"/>
      <rect x="0" y="${h - size}" width="2" height="${size}"/>
      <rect x="${w - size}" y="${h - 2}" width="${size}" height="2"/>
      <rect x="${w - 2}" y="${h - size}" width="2" height="${size}"/>
    </g>
    <g fill="${accent}">
      <rect x="6" y="6" width="4" height="4" rx="0.6"/>
      <rect x="${w - 10}" y="${h - 10}" width="4" height="4" rx="0.6"/>
    </g>
  `;
}

function cardFrame(w, h, t, rx = 4) {
  return `
    <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    ${cornerBrackets(w, h, t.borderStrong, t.accent)}
  `;
}

function subtleDotGrid(w, h, t, step = 32, inset = 24) {
  let out = '';
  for (let x = inset; x < w - inset; x += step) {
    for (let y = inset; y < h - inset; y += step) {
      out += `<rect x="${x}" y="${y}" width="1.6" height="1.6" fill="${t.border}" opacity="0.55"/>`;
    }
  }
  return `<g>${out}</g>`;
}

function wrapSVG(w, h, title, desc, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <desc>${esc(desc)}</desc>
  <style>${css}</style>
  ${body}
</svg>\n`;
}

async function generateAvatarMatrix(avatarFile, cropCfg, gridSize) {
  const meta = await sharp(avatarFile).metadata();
  const left = Math.max(0, Math.round(meta.width * (cropCfg.leftRatio ?? 0.27)));
  const top = Math.max(0, Math.round(meta.height * (cropCfg.topRatio ?? 0.11)));
  const width = Math.min(meta.width - left, Math.round(meta.width * (cropCfg.widthRatio ?? 0.45)));
  const height = Math.min(meta.height - top, Math.round(meta.height * (cropCfg.heightRatio ?? 0.45)));

  const { data } = await sharp(avatarFile)
    .extract({ left, top, width, height })
    .resize(gridSize, gridSize, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .grayscale()
    .modulate({ brightness: 1.04 })
    .linear(1.22, -24)
    .sharpen({ sigma: 0.7 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Collect luminance values and apply gentle percentile stretch so all 7 shades read richly
  const vals = [...data];
  const sorted = [...vals].sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.03)];
  const hi = sorted[Math.floor(sorted.length * 0.97)];
  const span = Math.max(1, hi - lo);

  // 2x2 Bayer matrix for subtle crisp pixel shading near tone edges
  const bayer = [
    [-0.12, 0.12],
    [0.18, -0.06]
  ];

  const matrix = [];
  for (let y = 0; y < gridSize; y += 1) {
    const row = [];
    for (let x = 0; x < gridSize; x += 1) {
      const raw = data[y * gridSize + x];
      const norm = Math.max(0, Math.min(1, (raw - lo) / span));
      const dithered = Math.max(0, Math.min(0.999, norm + bayer[y % 2][x % 2] * 0.18));
      // Index 0 = brightest shade, 6 = darkest shade
      const level = 6 - Math.floor(dithered * 7);
      row.push(level);
    }
    matrix.push(row);
  }
  return { matrix, gridSize, sourceWidth: meta.width, sourceHeight: meta.height };
}

function renderPixelAvatar(avatarData, shades, x0, y0, boxSize, isDark) {
  const { matrix, gridSize } = avatarData;
  const step = boxSize / gridSize;
  const gap = step * 0.11;
  const px = step - gap;
  const rx = Math.max(0.7, px * 0.22);

  let rects = '';
  for (let r = 0; r < gridSize; r += 1) {
    for (let c = 0; c < gridSize; c += 1) {
      // Dark theme palette goes dark -> bright highlight (0=darkest, 6=brightest)
      // Light theme palette goes bright bg -> darkest ink (0=brightest, 6=darkest)
      const level = matrix[r][c];
      const shadeIdx = isDark ? 6 - level : level;
      const color = shades[shadeIdx];
      const cx = (x0 + c * step + gap / 2).toFixed(2);
      const cy = (y0 + r * step + gap / 2).toFixed(2);
      // Diagonal wave delay grouped cleanly into bands so CSS stays tiny & silky smooth
      const band = Math.floor((r + c) / 10);
      const delay = (band * 0.08).toFixed(2);
      const cls = shadeIdx === 0 ? '' : ` class="sq-soft" style="--d:${delay}s"`;
      rects += `<rect x="${cx}" y="${cy}" width="${px.toFixed(2)}" height="${px.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${color}"${cls}/>`;
    }
  }
  return rects;
}

// ---------- CARD BUILDERS ----------

async function buildHeaderCard(cfg, data, t, avatarData, isDark) {
  const w = 1280;
  const h = 420;
  const p = cfg.profile;
  const s = data.stats;
  const duration = cfg.animation.durationSeconds;

  const avatarBox = 280;
  const avatarX = w - 58 - avatarBox;
  const avatarY = 64;

  // Decorative asymmetric pixel matrix strips (left corner + divider seam)
  let deco = '';
  const cluster = [
    [0, 0, 4], [1, 0, 2], [2, 0, 3], [4, 0, 1],
    [0, 1, 2], [2, 1, 4], [3, 1, 2], [5, 1, 1],
    [1, 2, 1], [3, 2, 3], [4, 2, 2],
    [0, 3, 1], [2, 3, 2]
  ];
  for (const [cx, cy, lvl] of cluster) {
    const px = 832 + cx * 14;
    const py = 64 + cy * 14;
    const delay = ((cx + cy) * 0.09).toFixed(2);
    deco += `<rect x="${px}" y="${py}" width="10" height="10" rx="1.6" fill="${t.contrib[lvl]}" class="sq-cycle" style="--d:${delay}s"/>`;
  }

  // Mini baseline pixel ribbon across bottom-left
  let ribbon = '';
  const ribbonLevels = [1, 2, 4, 3, 1, 0, 2, 3, 4, 2, 1, 3, 4, 2, 0, 1, 2, 3, 1, 4, 2, 1, 2, 3, 4, 2, 1, 0, 2, 3];
  ribbonLevels.forEach((lvl, idx) => {
    if (lvl === 0) return;
    const rx = 56 + idx * 14;
    const delay = (idx * 0.03).toFixed(2);
    ribbon += `<rect x="${rx}" y="352" width="9" height="9" rx="1.5" fill="${t.contrib[lvl]}" class="sq-cycle" style="--d:${delay}s"/>`;
  });

  const statSummary = [
    { label: 'REPOS', value: formatNumber(s.publicRepos) },
    { label: 'STARS', value: formatNumber(s.stars) },
    { label: 'FOLLOWERS', value: formatNumber(s.followers) },
    { label: 'CONTRIB 1Y', value: formatNumber(s.totalContributions) }
  ];

  let summaryBar = '';
  statSummary.forEach((item, i) => {
    const bx = 56 + i * 172;
    summaryBar += `
      <g>
        <rect x="${bx}" y="294" width="158" height="44" rx="3" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <text x="${bx + 12}" y="311" font-size="9.5" fill="${t.muted}" letter-spacing="0.8">${esc(item.label)}</text>
        <text x="${bx + 12}" y="329" font-size="16" font-weight="700" fill="${t.primary}">${esc(item.value)}</text>
        <rect x="${bx + 140}" y="302" width="6" height="6" rx="1" fill="${t.accent}" class="sq-cycle" style="--d:${(i * 0.12).toFixed(2)}s"/>
      </g>
    `;
  });

  const textSample = `${p.shortName} ${p.fullName} ${p.headline} ${p.role} ${p.subRole} ${p.location} ${p.status} ${statSummary.map((x) => `${x.label}${x.value}`).join('')}`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    ${subtleDotGrid(w, h, t, 28, 22)}

    <!-- Top Terminal Bar -->
    <rect x="1" y="1" width="${w - 2}" height="38" fill="${t.surface}"/>
    <line x1="1" y1="39" x2="${w - 1}" y2="39" stroke="${t.border}" stroke-width="1"/>
    <rect x="22" y="15" width="9" height="9" rx="1.2" fill="${t.accent}"/>
    <rect x="37" y="15" width="9" height="9" rx="1.2" fill="${t.borderStrong}"/>
    <rect x="52" y="15" width="9" height="9" rx="1.2" fill="${t.border}"/>
    <text x="74" y="24" font-size="11" fill="${t.secondary}" letter-spacing="0.7">PROFILE.SYS  //  github.com/${esc(p.githubUsername)}</text>
    <g>
      <rect x="${w - 230}" y="15" width="8" height="8" rx="1" fill="${t.accent}" class="sq-pulse"/>
      <text x="${w - 214}" y="23.5" font-size="10" fill="${t.secondary}" letter-spacing="0.6">${esc(data.isSample ? 'SAMPLE DATA MODE' : 'LIVE PROFILE · VERIFIED')}</text>
    </g>

    <!-- Left Identity Block -->
    <g>
      <text x="56" y="76" font-size="11" font-weight="700" fill="${t.accent}" letter-spacing="1.6">&gt; HELLO, WORLD  //  ${esc(p.fullName.toUpperCase())}</text>
      <text x="54" y="146" font-size="68" font-weight="700" fill="${t.primary}" letter-spacing="5">${esc(p.shortName)}</text>
      <rect x="56" y="162" width="128" height="4" fill="${t.accent}"/>
      <rect x="190" y="162" width="14" height="4" fill="${t.borderStrong}"/>
      <rect x="210" y="162" width="6" height="4" fill="${t.borderStrong}"/>
      <text x="228" y="168" font-size="13" font-weight="700" fill="${t.accent}" letter-spacing="1.5">${esc(p.headline)}</text>

      <text x="56" y="206" font-size="14" fill="${t.primary}">${esc(p.role)}</text>
      <text x="56" y="230" font-size="12.5" fill="${t.secondary}">${esc(p.subRole)}</text>
      <text x="56" y="253" font-size="11.5" fill="${t.muted}">LOC: ${esc(p.location)}  ·  STATUS: ${esc(p.status)}</text>
    </g>

    <!-- Decorative pixel cluster -->
    ${deco}

    <!-- Real quick summary tiles -->
    ${summaryBar}
    ${ribbon}

    <!-- Right Pixel Portrait Frame (40x40 rounded squares, 7 shades) -->
    <g>
      <rect x="${avatarX - 10}" y="${avatarY - 10}" width="${avatarBox + 20}" height="${avatarBox + 20}" rx="4" fill="${t.surface}" stroke="${t.borderStrong}" stroke-width="1"/>
      <rect x="${avatarX - 2}" y="${avatarY - 2}" width="${avatarBox + 4}" height="${avatarBox + 4}" rx="2" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
      ${renderPixelAvatar(avatarData, t.avatarShades, avatarX, avatarY, avatarBox, isDark)}
      <!-- Frame corner registration pixels -->
      <rect x="${avatarX - 14}" y="${avatarY - 14}" width="6" height="6" rx="1" fill="${t.accent}"/>
      <rect x="${avatarX + avatarBox + 8}" y="${avatarY - 14}" width="6" height="6" rx="1" fill="${t.borderStrong}"/>
      <rect x="${avatarX - 14}" y="${avatarY + avatarBox + 8}" width="6" height="6" rx="1" fill="${t.borderStrong}"/>
      <rect x="${avatarX + avatarBox + 8}" y="${avatarY + avatarBox + 8}" width="6" height="6" rx="1" fill="${t.accent}"/>
      <!-- Metadata caption beneath portrait -->
      <text x="${avatarX}" y="${avatarY + avatarBox + 28}" font-size="10" fill="${t.secondary}" letter-spacing="0.9">PORTRAIT: ${avatarData.gridSize}×${avatarData.gridSize} PX</text>
      <text x="${avatarX + avatarBox}" y="${avatarY + avatarBox + 28}" text-anchor="end" font-size="10" fill="${t.accent}" letter-spacing="0.9">7 SHADES</text>
      <!-- Tiny 7-shade swatch strip -->
      ${t.avatarShades
        .map(
          (sh, idx) =>
            `<rect x="${avatarX + idx * 14}" y="${avatarY + avatarBox + 36}" width="10" height="5" rx="0.8" fill="${sh}" stroke="${t.border}" stroke-width="0.4"/>`
        )
        .join('')}
      <text x="${avatarX + avatarBox}" y="${avatarY + avatarBox + 42}" text-anchor="end" font-size="9" fill="${t.muted}" letter-spacing="0.6">ID: ${esc(p.githubUsername.toUpperCase())}</text>
    </g>

    <!-- Footer micro-line inside header -->
    <text x="56" y="388" font-size="10" fill="${t.muted}" letter-spacing="0.8">00 // IDENTITY  ·  PIXEL-GRID PROFILE ENGINE  ·  NO JS · EMBEDDED FONT</text>
  `;

  return wrapSVG(
    w,
    h,
    `${p.fullName} — ${p.headline}`,
    `Animated pixel-grid header card for ${p.fullName} (${p.githubUsername})`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildAboutCard(cfg, t) {
  const w = 1280;
  const h = 326;
  const about = cfg.about;
  const duration = cfg.animation.durationSeconds;

  const commits = about.commits.map((c, idx) => ({
    ...c,
    hash: shortHash(`${cfg.profile.githubUsername}:${idx}:${c.dateLabel}:${c.message}`)
  }));

  let rows = '';
  const startY = 104;
  const rowGap = 48;

  commits.forEach((c, i) => {
    const y = startY + i * rowGap;
    const isLast = i === commits.length - 1;
    const delay = (i * 0.14).toFixed(2);
    const nodeFill = c.head ? t.accent : t.bg;
    const nodeStroke = c.head ? t.accent : t.borderStrong;

    // Branch line connector to next commit
    const branchLine = !isLast
      ? `<line x1="72" y1="${y + 7}" x2="72" y2="${y + rowGap - 7}" stroke="${t.borderStrong}" stroke-width="2" stroke-dasharray="${i === 0 ? 'none' : '4 3'}"/>`
      : '';

    const headBadge = c.head
      ? `<g>
          <rect x="180" y="${y - 12}" width="118" height="20" rx="2" fill="${t.accentSoft}" stroke="${t.accent}" stroke-width="1"/>
          <text x="239" y="${y + 2}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${t.accent}">(HEAD -&gt; ${esc(about.branch)})</text>
        </g>`
      : '';

    const msgX = c.head ? 312 : 180;
    rows += `
      ${branchLine}
      <g class="sq-cycle" style="--d:${delay}s">
        <rect x="64" y="${y - 8}" width="16" height="16" rx="2.5" fill="${nodeFill}" stroke="${nodeStroke}" stroke-width="2"/>
        ${c.head ? `<rect x="69" y="${y - 3}" width="6" height="6" rx="0.8" fill="${t.bg}"/>` : `<rect x="69.5" y="${y - 2.5}" width="5" height="5" rx="0.6" fill="${t.accent}" opacity="0.7"/>`}
        <text x="98" y="${y + 4}" font-size="13" font-weight="700" fill="${c.head ? t.accent : t.secondary}">${esc(c.hash)}</text>
        ${headBadge}
        <text x="${msgX}" y="${y + 4}" font-size="13.5" fill="${t.primary}">${esc(c.message)}</text>
        <rect x="${w - 252}" y="${y - 11}" width="84" height="20" rx="2" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <text x="${w - 210}" y="${y + 2.5}" text-anchor="middle" font-size="10" fill="${t.secondary}" letter-spacing="0.6">${esc(c.tag.toUpperCase())}</text>
        <rect x="${w - 156}" y="${y - 11}" width="104" height="20" rx="2" fill="${c.head ? t.accent : t.tile}" stroke="${c.head ? t.accent : t.border}" stroke-width="1"/>
        <text x="${w - 104}" y="${y + 2.5}" text-anchor="middle" font-size="10.5" font-weight="${c.head ? '700' : '400'}" fill="${c.head ? '#FBF3EC' : t.secondary}">${esc(c.dateLabel)}</text>
      </g>
    `;
  });

  const notes = about.notes.join('   ·   ');
  const textSample = `${about.command} ${commits.map((c) => `${c.hash} ${c.message} ${c.dateLabel} ${c.tag}`).join(' ')} ${notes} ABOUT GIT COMMIT TIMELINE`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="38" fill="${t.surface}"/>
    <line x1="1" y1="39" x2="${w - 1}" y2="39" stroke="${t.border}" stroke-width="1"/>
    <rect x="22" y="14" width="10" height="10" rx="1.2" fill="${t.accent}"/>
    <text x="42" y="24" font-size="11.5" font-weight="700" fill="${t.primary}" letter-spacing="0.8">01 // ABOUT  ·  GIT LOG TIMELINE</text>
    <text x="${w - 28}" y="24" text-anchor="end" font-size="11" fill="${t.secondary}">branch: ${esc(about.branch)} · ${commits.length} commits</text>

    <!-- Command prompt line -->
    <text x="56" y="69" font-size="12" fill="${t.accent}" font-weight="700">$</text>
    <text x="72" y="69" font-size="12" fill="${t.secondary}">${esc(about.command)}</text>
    <rect x="372" y="59" width="7" height="12" fill="${t.accent}" class="sq-cursor"/>

    <!-- Commit timeline rows -->
    ${rows}

    <!-- Bottom metadata bar -->
    <line x1="56" y1="280" x2="${w - 56}" y2="280" stroke="${t.border}" stroke-width="1"/>
    <rect x="56" y="294" width="6" height="6" rx="1" fill="${t.accent}"/>
    <text x="70" y="301" font-size="11" fill="${t.muted}">${esc(notes)}</text>
  `;

  return wrapSVG(
    w,
    h,
    `About ${cfg.profile.fullName} — Git Commit Journey`,
    `Developer journey shown as a deterministic git log commit timeline`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildStackCard(cfg, t) {
  const w = 1280;
  const h = 344;
  const cols = cfg.stack.columns || 8;
  const items = cfg.stack.items;
  const rows = Math.ceil(items.length / cols);
  const totalSlots = rows * cols;
  const duration = cfg.animation.durationSeconds;

  const gridX = 56;
  const gridY = 82;
  const gap = 14;
  const tileW = Math.floor((w - gridX * 2 - gap * (cols - 1)) / cols); // 133px
  const tileH = 104;

  let tiles = '';
  for (let i = 0; i < totalSlots; i += 1) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = gridX + c * (tileW + gap);
    const y = gridY + r * (tileH + gap);
    const delay = ((c + r) * 0.065).toFixed(2);
    const item = items[i];

    if (!item) {
      // Intentional empty geometric matrix slot so the 8x2 grid stays visually complete
      tiles += `
        <g opacity="0.55">
          <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="3" fill="none" stroke="${t.border}" stroke-width="1" stroke-dasharray="4 4"/>
          <rect x="${x + tileW / 2 - 14}" y="${y + tileH / 2 - 14}" width="6" height="6" rx="1" fill="${t.borderStrong}"/>
          <rect x="${x + tileW / 2 - 3}" y="${y + tileH / 2 - 14}" width="6" height="6" rx="1" fill="${t.border}"/>
          <rect x="${x + tileW / 2 + 8}" y="${y + tileH / 2 - 14}" width="6" height="6" rx="1" fill="${t.borderStrong}"/>
          <rect x="${x + tileW / 2 - 14}" y="${y + tileH / 2 - 3}" width="6" height="6" rx="1" fill="${t.border}"/>
          <rect x="${x + tileW / 2 - 3}" y="${y + tileH / 2 - 3}" width="6" height="6" rx="1" fill="${t.accent}" opacity="0.45"/>
          <rect x="${x + tileW / 2 + 8}" y="${y + tileH / 2 - 3}" width="6" height="6" rx="1" fill="${t.border}"/>
          <text x="${x + tileW / 2}" y="${y + tileH - 16}" text-anchor="middle" font-size="9" fill="${t.muted}" letter-spacing="0.8">NEXT</text>
        </g>
      `;
      continue;
    }

    const badgeFill =
      item.level === 'core' ? t.accent : item.level === 'learning' ? t.accentSoft : 'none';
    const badgeStroke =
      item.level === 'core' ? t.accent : item.level === 'learning' ? t.accent : t.borderStrong;
    const iconColor = item.level === 'core' ? t.primary : item.level === 'learning' ? t.accent : t.secondary;

    tiles += `
      <g class="sq-cycle" style="--d:${delay}s">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="3" fill="${t.tile}" stroke="${t.border}" stroke-width="1"/>
        <rect x="${x + 1}" y="${y + 1}" width="${tileW - 2}" height="3" fill="${item.level === 'core' ? t.accent : item.level === 'learning' ? t.contrib[2] : t.borderStrong}" opacity="0.9"/>
        <rect x="${x + tileW - 14}" y="${y + 11}" width="7" height="7" rx="1" fill="${badgeFill}" stroke="${badgeStroke}" stroke-width="1.2"/>
        ${renderIcon(item.icon, iconColor, x + (tileW - 34) / 2, y + 22, 34)}
        <text x="${x + tileW / 2}" y="${y + 76}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${t.primary}">${esc(item.name)}</text>
        <text x="${x + tileW / 2}" y="${y + 92}" text-anchor="middle" font-size="8.5" fill="${item.level === 'learning' ? t.accent : t.muted}" letter-spacing="0.8">${esc(item.level.toUpperCase())}</text>
      </g>
    `;
  }

  const textSample = `${items.map((x) => `${x.name} ${x.level}`).join(' ')} TECH STACK CORE LEARNING TOOL NEXT`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="38" fill="${t.surface}"/>
    <line x1="1" y1="39" x2="${w - 1}" y2="39" stroke="${t.border}" stroke-width="1"/>
    <rect x="22" y="14" width="10" height="10" rx="1.2" fill="${t.accent}"/>
    <text x="42" y="24" font-size="11.5" font-weight="700" fill="${t.primary}" letter-spacing="0.8">02 // TECH STACK  ·  ${cols}×${rows} SQUARE MATRIX</text>

    <!-- Legend -->
    <g>
      <rect x="${w - 290}" y="15" width="8" height="8" rx="1" fill="${t.accent}"/>
      <text x="${w - 276}" y="23.5" font-size="10" fill="${t.secondary}">CORE</text>
      <rect x="${w - 224}" y="15" width="8" height="8" rx="1" fill="${t.accentSoft}" stroke="${t.accent}" stroke-width="1"/>
      <text x="${w - 210}" y="23.5" font-size="10" fill="${t.secondary}">LEARNING</text>
      <rect x="${w - 134}" y="15" width="8" height="8" rx="1" fill="none" stroke="${t.borderStrong}" stroke-width="1.2"/>
      <text x="${w - 120}" y="23.5" font-size="10" fill="${t.secondary}">TOOL</text>
    </g>

    <text x="56" y="66" font-size="11" fill="${t.muted}" letter-spacing="0.6">$ stack --list --verified  //  ${items.length} technologies &amp; learning tracks</text>
    ${tiles}
    <text x="56" y="324" font-size="10" fill="${t.muted}" letter-spacing="0.6">NOTE: Technologies labeled LEARNING reflect active coursework and ongoing practice.</text>
  `;

  return wrapSVG(
    w,
    h,
    `Tech Stack — ${cfg.profile.fullName}`,
    `Square tile matrix displaying verified technologies, tools, and learning tracks`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildStatsCard(cfg, data, t) {
  const w = 630;
  const h = 270;
  const s = data.stats;
  const duration = cfg.animation.durationSeconds;

  const badge =
    data.isSample
      ? 'SAMPLE DATA'
      : data.dataSource === 'graphql'
      ? 'LIVE · GRAPHQL'
      : 'LIVE · REST';

  const metrics = [
    {
      label: 'CONTRIBUTIONS (1Y)',
      val: s.totalContributions,
      sub: s.activeDays !== null ? `${s.activeDays} active days` : 'calendar unavailable'
    },
    {
      label: 'PUBLIC REPOS',
      val: s.publicRepos,
      sub: 'owned repositories'
    },
    {
      label: 'TOTAL STARS',
      val: s.stars,
      sub: s.forks !== null ? `${s.forks} forks` : 'across public repos'
    },
    {
      label: 'FOLLOWERS',
      val: s.followers,
      sub: data.profile?.following !== null && data.profile?.following !== undefined ? `following ${data.profile.following}` : 'github network'
    },
    {
      label: 'COMMITS (1Y)',
      val: s.commits,
      sub: s.commits === null ? 'requires GITHUB_TOKEN' : 'via GraphQL API'
    },
    {
      label: 'PRs / ISSUES',
      val:
        s.pullRequests !== null && s.issues !== null
          ? `${s.pullRequests} / ${s.issues}`
          : null,
      sub: s.pullRequests === null ? 'requires GITHUB_TOKEN' : 'last 12 months'
    }
  ];

  const padX = 24;
  const startY = 58;
  const gapX = 12;
  const gapY = 12;
  const cellW = Math.floor((w - padX * 2 - gapX * 2) / 3); // 186px
  const cellH = 82;

  let cells = '';
  metrics.forEach((m, i) => {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const x = padX + c * (cellW + gapX);
    const y = startY + r * (cellH + gapY);
    const isMissing = m.val === null || m.val === undefined;
    const display = typeof m.val === 'string' ? m.val : formatNumber(m.val);
    const delay = (i * 0.1).toFixed(2);

    cells += `
      <g class="sq-cycle" style="--d:${delay}s">
        <rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="3" fill="${t.tile}" stroke="${t.border}" stroke-width="1"/>
        <rect x="${x + 12}" y="${y + 12}" width="6" height="6" rx="1" fill="${isMissing ? t.borderStrong : t.accent}"/>
        <text x="${x + 24}" y="${y + 18.5}" font-size="9" fill="${t.muted}" letter-spacing="0.5">${esc(m.label)}</text>
        <text x="${x + 12}" y="${y + 52}" font-size="26" font-weight="700" fill="${isMissing ? t.muted : t.primary}">${esc(display)}</text>
        <text x="${x + 12}" y="${y + 70}" font-size="9.5" fill="${t.secondary}">${esc(m.sub)}</text>
      </g>
    `;
  });

  const textSample = `GITHUB STATS ${badge} ${metrics.map((m) => `${m.label} ${m.val ?? '—'} ${m.sub}`).join(' ')}`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="38" fill="${t.surface}"/>
    <line x1="1" y1="39" x2="${w - 1}" y2="39" stroke="${t.border}" stroke-width="1"/>
    <rect x="20" y="14" width="10" height="10" rx="1.2" fill="${t.accent}"/>
    <text x="38" y="24" font-size="11" font-weight="700" fill="${t.primary}" letter-spacing="0.7">GITHUB STATS</text>

    <rect x="${w - 134}" y="10" width="114" height="20" rx="2" fill="${data.isSample ? t.accentSoft : t.bg}" stroke="${data.isSample ? t.accent : t.borderStrong}" stroke-width="1"/>
    <text x="${w - 77}" y="23.5" text-anchor="middle" font-size="9" font-weight="700" fill="${data.isSample ? t.accent : t.secondary}" letter-spacing="0.6">${esc(badge)}</text>

    ${cells}

    <text x="24" y="250" font-size="9.5" fill="${t.muted}">SYNCED: ${esc((data.fetchedAt || '').slice(0, 10))}  ·  Missing values show — (never faked as 0)</text>
  `;

  return wrapSVG(
    w,
    h,
    `GitHub Statistics — ${cfg.profile.githubUsername}`,
    `Real GitHub metrics card for ${cfg.profile.githubUsername}`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildLanguagesCard(cfg, data, t) {
  const w = 630;
  const h = 270;
  const duration = cfg.animation.durationSeconds;
  const langs = data.languages?.items || [];
  const totalBytes = data.languages?.totalBytes || 0;
  const topLangs = langs.slice(0, 5);

  // Build segmented square bar (38 squares wide!)
  const barX = 24;
  const barY = 62;
  const totalSquares = 38;
  const sqSize = 12;
  const sqGap = 3.3;

  let barMarkup = '';
  let contentMarkup = '';

  if (topLangs.length === 0) {
    for (let i = 0; i < totalSquares; i += 1) {
      barMarkup += `<rect x="${(barX + i * (sqSize + sqGap)).toFixed(1)}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="1.8" fill="${t.contrib[0]}"/>`;
    }
    contentMarkup = `
      <rect x="24" y="96" width="${w - 48}" height="128" rx="3" fill="${t.tile}" stroke="${t.border}" stroke-width="1"/>
      <text x="${w / 2}" y="156" text-anchor="middle" font-size="13" font-weight="700" fill="${t.secondary}">NO LANGUAGE DATA AVAILABLE</text>
      <text x="${w / 2}" y="178" text-anchor="middle" font-size="10.5" fill="${t.muted}">Run npm run fetch online to pull verified repository languages.</text>
    `;
  } else {
    // Allocate squares proportionally with minimum 1 square per visible language
    const counts = topLangs.map((l) => Math.max(1, Math.round((l.percentage / 100) * totalSquares)));
    let diff = counts.reduce((a, b) => a + b, 0) - totalSquares;
    while (diff > 0) {
      const idx = counts.indexOf(Math.max(...counts));
      if (counts[idx] > 1) counts[idx] -= 1;
      diff -= 1;
    }
    while (diff < 0) {
      counts[0] += 1;
      diff += 1;
    }

    let cursorSq = 0;
    topLangs.forEach((l, li) => {
      const col = t.langPalette[li % t.langPalette.length];
      for (let k = 0; k < counts[li]; k += 1) {
        const sx = barX + cursorSq * (sqSize + sqGap);
        const delay = (cursorSq * 0.025).toFixed(2);
        barMarkup += `<rect x="${sx.toFixed(1)}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="1.8" fill="${col}" class="sq-cycle" style="--d:${delay}s"/>`;
        cursorSq += 1;
      }
    });

    // Breakdown rows
    const rowY0 = 102;
    const rowStep = 31;
    topLangs.forEach((l, li) => {
      const y = rowY0 + li * rowStep;
      const col = t.langPalette[li % t.langPalette.length];
      const miniTrackW = 220;
      const filledW = Math.max(4, Math.round((l.percentage / 100) * miniTrackW));
      const delay = (li * 0.1).toFixed(2);

      contentMarkup += `
        <g class="sq-cycle" style="--d:${delay}s">
          <rect x="24" y="${y - 9}" width="11" height="11" rx="1.6" fill="${col}"/>
          <text x="44" y="${y}" font-size="12.5" font-weight="700" fill="${t.primary}">${esc(l.name)}</text>
          <rect x="190" y="${y - 8}" width="${miniTrackW}" height="9" rx="1.5" fill="${t.surface}" stroke="${t.border}" stroke-width="0.6"/>
          <rect x="190" y="${y - 8}" width="${filledW}" height="9" rx="1.5" fill="${col}"/>
          <text x="${w - 110}" y="${y}" text-anchor="end" font-size="12" font-weight="700" fill="${t.primary}">${esc(l.percentage.toFixed(1))}%</text>
          <text x="${w - 24}" y="${y}" text-anchor="end" font-size="10.5" fill="${t.muted}">${esc(formatBytes(l.bytes))}</text>
        </g>
      `;
    });
  }

  const textSample = `TOP LANGUAGES ${topLangs.map((l) => `${l.name} ${l.percentage}% ${formatBytes(l.bytes)}`).join(' ')} ${formatBytes(totalBytes)} INDEXED`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="38" fill="${t.surface}"/>
    <line x1="1" y1="39" x2="${w - 1}" y2="39" stroke="${t.border}" stroke-width="1"/>
    <rect x="20" y="14" width="10" height="10" rx="1.2" fill="${t.accent}"/>
    <text x="38" y="24" font-size="11" font-weight="700" fill="${t.primary}" letter-spacing="0.7">LANGUAGES  ·  BY BYTE SIZE</text>
    <text x="${w - 22}" y="24" text-anchor="end" font-size="10" fill="${t.secondary}">${esc(data.isSample ? 'SAMPLE DATA' : `${formatBytes(totalBytes)} indexed`)}</text>

    ${barMarkup}
    ${contentMarkup}

    <line x1="24" y1="234" x2="${w - 24}" y2="234" stroke="${t.border}" stroke-width="1"/>
    <text x="24" y="252" font-size="9.5" fill="${t.muted}">Measured from non-fork public repositories on github.com/${esc(cfg.profile.githubUsername)}</text>
  `;

  return wrapSVG(
    w,
    h,
    `Programming Languages — ${cfg.profile.githubUsername}`,
    `Language distribution measured by byte size across public repositories`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildActivityCard(cfg, data, t) {
  const w = 1280;
  const h = 282;
  const duration = cfg.animation.durationSeconds;
  const weeks = data.calendar?.weeks || [];
  const s = data.stats;

  // Grid dimensions — centered symmetrically inside 1280px card
  const sq = 17;
  const gap = 3.8;
  const step = sq + gap;
  const gridX = 96;
  const gridY = 82;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let monthLabels = '';
  let lastMonth = -1;
  let squares = '';

  const maxWeeks = Math.min(53, weeks.length);
  const startOffset = Math.max(0, weeks.length - maxWeeks);

  for (let wi = 0; wi < maxWeeks; wi += 1) {
    const week = weeks[startOffset + wi];
    if (!week || week.length === 0) continue;
    const x = gridX + wi * step;

    // Month label on first week containing the start of a new month
    const firstDate = week[0]?.date;
    if (firstDate) {
      const mIdx = Number(firstDate.slice(5, 7)) - 1;
      if (mIdx !== lastMonth && wi < maxWeeks - 1) {
        monthLabels += `<text x="${x.toFixed(1)}" y="${gridY - 12}" font-size="10.5" fill="${t.secondary}">${months[mIdx]}</text>`;
        lastMonth = mIdx;
      }
    }

    for (const day of week) {
      const dow = day.weekday ?? new Date(`${day.date}T00:00:00Z`).getUTCDay();
      const y = gridY + dow * step;
      const lvl = Math.max(0, Math.min(4, day.level ?? 0));
      const color = t.contrib[lvl];
      // Wave ripple across weeks
      const band = Math.floor((wi + dow) / 6);
      const delay = (band * 0.055).toFixed(2);
      const cls = lvl > 0 ? ` class="sq-cycle" style="--d:${delay}s"` : '';
      squares += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${sq}" height="${sq}" rx="2.6" fill="${color}"${cls}><title>${esc(day.date)}: ${day.count} contribution${day.count === 1 ? '' : 's'}</title></rect>`;
    }
  }

  // Fallback blank grid if calendar is missing
  if (weeks.length === 0) {
    for (let wi = 0; wi < 53; wi += 1) {
      for (let dow = 0; dow < 7; dow += 1) {
        squares += `<rect x="${(gridX + wi * step).toFixed(1)}" y="${(gridY + dow * step).toFixed(1)}" width="${sq}" height="${sq}" rx="2.6" fill="${t.contrib[0]}"/>`;
      }
    }
  }

  // Weekday labels
  const dayLabels = [
    { row: 1, label: 'Mon' },
    { row: 3, label: 'Wed' },
    { row: 5, label: 'Fri' }
  ]
    .map(
      (d) =>
        `<text x="${gridX - 10}" y="${(gridY + d.row * step + 12).toFixed(1)}" text-anchor="end" font-size="10" fill="${t.muted}">${d.label}</text>`
    )
    .join('');

  // Bottom streak summary pills
  const pills = [
    { label: 'TOTAL (1Y)', val: s.totalContributions !== null ? `${formatNumber(s.totalContributions)}` : '—' },
    { label: 'CURRENT STREAK', val: s.currentStreak !== null ? `${s.currentStreak}d` : '—' },
    { label: 'LONGEST STREAK', val: s.longestStreak !== null ? `${s.longestStreak}d` : '—' },
    { label: 'ACTIVE DAYS', val: s.activeDays !== null ? `${s.activeDays}` : '—' },
    { label: 'BUSIEST DAY', val: s.busiestDay ? `${s.busiestDay.count} (${s.busiestDay.date})` : '—' }
  ];

  let pillMarkup = '';
  let px = 56;
  const pillWidths = [150, 175, 175, 145, 250];
  pills.forEach((p, idx) => {
    const pw = pillWidths[idx];
    pillMarkup += `
      <g>
        <rect x="${px}" y="232" width="${pw}" height="34" rx="2.5" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
        <text x="${px + 12}" y="253" font-size="9.5" fill="${t.muted}" letter-spacing="0.5">${esc(p.label)}:</text>
        <text x="${px + pw - 12}" y="253" text-anchor="end" font-size="11.5" font-weight="700" fill="${idx === 0 ? t.accent : t.primary}">${esc(p.val)}</text>
      </g>
    `;
    px += pw + 12;
  });

  // Legend top-right
  let legend = `<text x="${w - 196}" y="253" text-anchor="end" font-size="10" fill="${t.muted}">Less</text>`;
  t.contrib.forEach((c, idx) => {
    legend += `<rect x="${w - 186 + idx * 17}" y="242" width="13" height="13" rx="2" fill="${c}"/>`;
  });
  legend += `<text x="${w - 94}" y="253" font-size="10" fill="${t.muted}">More</text>`;

  const textSample = `CONTRIBUTION GRAPH ${months.join('')} Mon Wed Fri Less More ${pills.map((p) => `${p.label}${p.val}`).join(' ')} ${data.calendar?.startDate || ''} ${data.calendar?.endDate || ''}`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const rangeLabel =
    data.calendar?.startDate && data.calendar?.endDate
      ? `${data.calendar.startDate} → ${data.calendar.endDate}`
      : 'Full-year calendar';

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="38" fill="${t.surface}"/>
    <line x1="1" y1="39" x2="${w - 1}" y2="39" stroke="${t.border}" stroke-width="1"/>
    <rect x="22" y="14" width="10" height="10" rx="1.2" fill="${t.accent}"/>
    <text x="42" y="24" font-size="11.5" font-weight="700" fill="${t.primary}" letter-spacing="0.8">03 // CONTRIBUTION ACTIVITY  ·  53×7 MATRIX</text>
    <text x="${w - 28}" y="24" text-anchor="end" font-size="10.5" fill="${data.isSample ? t.accent : t.secondary}">${esc(data.isSample ? `SAMPLE DATA · ${rangeLabel}` : rangeLabel)}</text>

    ${monthLabels}
    ${dayLabels}
    ${squares}
    ${pillMarkup}
    ${legend}
  `;

  return wrapSVG(
    w,
    h,
    `Full-Year Contribution Graph — ${cfg.profile.githubUsername}`,
    `53-week GitHub contribution matrix and streak summary`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildProjectsHeaderCard(cfg, t) {
  const w = 1280;
  const h = 76;
  const duration = cfg.animation.durationSeconds;
  const textSample = `04 // FEATURED PROJECTS ls ./repos --verified ${cfg.projects.length} VERIFIED REPOS`;
  const fontCSS = await embedFontFaceCSS(textSample);

  let pixels = '';
  [1, 2, 4, 3, 2, 1].forEach((lvl, i) => {
    pixels += `<rect x="${w - 266 + i * 14}" y="33" width="9" height="9" rx="1.5" fill="${t.contrib[lvl]}" class="sq-cycle" style="--d:${(i * 0.08).toFixed(2)}s"/>`;
  });

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="24" y="24" width="28" height="28" rx="3" fill="${t.accentSoft}" stroke="${t.accent}" stroke-width="1.2"/>
    <rect x="33" y="33" width="10" height="10" rx="1.5" fill="${t.accent}"/>
    <text x="66" y="37" font-size="15" font-weight="700" fill="${t.primary}" letter-spacing="1.2">04 // FEATURED PROJECTS</text>
    <text x="66" y="55" font-size="11" fill="${t.muted}">$ ls ./repos --verified  ·  real repositories hosted on github.com/${esc(cfg.profile.githubUsername)}</text>
    ${pixels}
    <rect x="${w - 166}" y="22" width="142" height="32" rx="2.5" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
    <text x="${w - 95}" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="${t.primary}" letter-spacing="0.6">${cfg.projects.length} VERIFIED REPOS</text>
  `;

  return wrapSVG(
    w,
    h,
    `Featured Projects Header`,
    `Section header introducing ${cfg.projects.length} verified GitHub repositories`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildProjectCard(cfg, proj, index, data, t) {
  const w = 630;
  const h = 236;
  const duration = cfg.animation.durationSeconds;
  const repoData = data.repositories?.[proj.repo] || null;
  const verifiedPrimary = repoData?.primaryLanguage || null;
  const stars = repoData?.stars;

  // Choose geometric mini-icon per repo
  const iconKey =
    proj.id === 'apple-clone'
      ? 'custom:project-apple'
      : proj.id === 'student-portal'
      ? 'custom:project-portal'
      : proj.id === 'dsa-lab'
      ? 'custom:dsa'
      : 'custom:project-uid';

  const descLines = wrapText(proj.description, 72, 3);
  const langText = verifiedPrimary && !proj.languageLabel.includes(verifiedPrimary)
    ? `${verifiedPrimary} · ${proj.languageLabel}`
    : proj.languageLabel;

  let tagsMarkup = '';
  let tx = 24;
  proj.tags.slice(0, 3).forEach((tag, ti) => {
    const tw = Math.max(66, tag.length * 7.2 + 20);
    tagsMarkup += `
      <rect x="${tx}" y="192" width="${tw.toFixed(0)}" height="23" rx="2" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
      <text x="${(tx + tw / 2).toFixed(1)}" y="207" text-anchor="middle" font-size="9.5" fill="${t.secondary}" letter-spacing="0.4">${esc(tag.toUpperCase())}</text>
    `;
    tx += tw + 8;
  });

  // Only show live star pill if stars exist as a number (> 0 or explicit verified 0 badge kept super subtle)
  const metaRight =
    typeof stars === 'number' && stars > 0
      ? `★ ${stars}`
      : 'VIEW REPO ↗';

  // Micro accent pixel strip in top right
  const strip = [0, 1, 2, 3].map((i) => {
    const active = i === index % 4 || i === 3;
    return `<rect x="${w - 78 + i * 11}" y="20" width="7" height="7" rx="1" fill="${active ? t.accent : t.borderStrong}" class="sq-cycle" style="--d:${((index * 0.12) + i * 0.08).toFixed(2)}s"/>`;
  }).join('');

  const textSample = `0${index + 1} ${proj.title} ${cfg.profile.githubUsername}/${proj.repo} ${descLines.join(' ')} ${langText} ${proj.tags.join(' ')} ${metaRight} PRIMARY`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="4" fill="${t.accent}" opacity="${index % 2 === 0 ? '1' : '0.82'}"/>

    <!-- Index + Icon Header -->
    <g>
      <rect x="24" y="20" width="42" height="42" rx="3" fill="${t.surface}" stroke="${t.borderStrong}" stroke-width="1"/>
      ${renderIcon(iconKey, t.accent, 34, 30, 22)}
      <text x="80" y="34" font-size="10" font-weight="700" fill="${t.accent}" letter-spacing="1">PROJECT 0${index + 1}</text>
      <text x="80" y="56" font-size="19" font-weight="700" fill="${t.primary}">${esc(proj.title)}</text>
      ${strip}
    </g>

    <!-- Repo Path -->
    <text x="24" y="84" font-size="11" fill="${t.muted}">github.com/${esc(cfg.profile.githubUsername)}/<tspan fill="${t.secondary}">${esc(proj.repo)}</tspan></text>

    <!-- Description -->
    ${descLines
      .map(
        (line, li) =>
          `<text x="24" y="${108 + li * 19}" font-size="12.5" fill="${t.primary}" opacity="0.92">${esc(line)}</text>`
      )
      .join('')}

    <!-- Divider -->
    <line x1="24" y1="162" x2="${w - 24}" y2="162" stroke="${t.border}" stroke-width="1"/>

    <!-- Language Row -->
    <g>
      <rect x="24" y="172" width="9" height="9" rx="1.4" fill="${t.accent}"/>
      <text x="40" y="180.5" font-size="11" font-weight="700" fill="${t.primary}">${esc(langText)}</text>
      ${verifiedPrimary ? `<text x="${w - 24}" y="180.5" text-anchor="end" font-size="9.5" fill="${t.muted}">PRIMARY: ${esc(verifiedPrimary.toUpperCase())}</text>` : ''}
    </g>

    <!-- Tags + CTA -->
    ${tagsMarkup}
    <text x="${w - 24}" y="207" text-anchor="end" font-size="10.5" font-weight="700" fill="${t.accent}" letter-spacing="0.5">${esc(metaRight)}</text>
  `;

  return wrapSVG(
    w,
    h,
    `${proj.title} — ${cfg.profile.githubUsername}/${proj.repo}`,
    proj.description,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildSocialCard(cfg, social, index, t) {
  const w = 305;
  const h = 124;
  const duration = cfg.animation.durationSeconds;

  const delay = (index * 0.14).toFixed(2);
  const textSample = `${social.label} ${social.handle} ${social.meta} CONNECT ↗`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="4" height="${h - 2}" fill="${t.accent}"/>

    <g class="sq-cycle" style="--d:${delay}s">
      <rect x="22" y="24" width="44" height="44" rx="3" fill="${t.surface}" stroke="${t.borderStrong}" stroke-width="1"/>
      ${renderIcon(social.icon, t.primary, 32, 34, 24)}
      <text x="80" y="42" font-size="15.5" font-weight="700" fill="${t.primary}">${esc(social.label)}</text>
      <text x="80" y="61" font-size="11.5" fill="${t.accent}">${esc(social.handle)}</text>
      <text x="${w - 20}" y="35" text-anchor="end" font-size="14" font-weight="700" fill="${t.accent}">↗</text>
    </g>

    <line x1="22" y1="84" x2="${w - 22}" y2="84" stroke="${t.border}" stroke-width="1"/>
    <rect x="22" y="96" width="6" height="6" rx="1" fill="${t.accent}" opacity="0.8"/>
    <text x="35" y="102.5" font-size="10" fill="${t.muted}" letter-spacing="0.3">${esc(social.meta)}</text>
    <text x="${w - 20}" y="102.5" text-anchor="end" font-size="9" fill="${t.secondary}" letter-spacing="0.6">OPEN</text>
  `;

  return wrapSVG(
    w,
    h,
    `${social.label} — ${social.handle}`,
    `Link card to ${social.label} (${social.handle})`,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function buildFooterCard(cfg, data, t) {
  const w = 1280;
  const h = 136;
  const f = cfg.footer;
  const duration = cfg.animation.durationSeconds;
  const updated = (data.fetchedAt || new Date().toISOString()).slice(0, 10);

  let skyline = '';
  const pattern = [1, 3, 2, 4, 1, 2, 3, 1, 4, 2, 1, 2, 3, 4, 2, 1, 3, 2, 1, 4, 3, 1, 2, 4, 2, 1, 3, 2];
  pattern.forEach((lvl, i) => {
    const sx = 56 + i * 16;
    const delay = (i * 0.04).toFixed(2);
    skyline += `<rect x="${sx}" y="106" width="10" height="8" rx="1.2" fill="${t.contrib[lvl]}" class="sq-cycle" style="--d:${delay}s"/>`;
  });

  const textSample = `${f.prompt} ${f.command} ${f.output} UPDATED ${updated} PIXEL PROFILE ENGINE`;
  const fontCSS = await embedFontFaceCSS(textSample);

  const body = `
    ${cardFrame(w, h, t, 4)}
    <rect x="1" y="1" width="${w - 2}" height="32" fill="${t.surface}"/>
    <line x1="1" y1="33" x2="${w - 1}" y2="33" stroke="${t.border}" stroke-width="1"/>
    <rect x="20" y="12" width="8" height="8" rx="1" fill="${t.accent}"/>
    <rect x="33" y="12" width="8" height="8" rx="1" fill="${t.borderStrong}"/>
    <text x="52" y="21" font-size="10.5" fill="${t.secondary}" letter-spacing="0.7">SESSION.END  //  ${esc(cfg.profile.shortName)} PROFILE ENGINE</text>
    <text x="${w - 24}" y="21" text-anchor="end" font-size="10" fill="${t.muted}" letter-spacing="0.5">UPDATED: ${esc(updated)}</text>

    <text x="56" y="61" font-size="13" font-weight="700" fill="${t.accent}">${esc(f.prompt)}</text>
    <text x="224" y="61" font-size="13" fill="${t.primary}">${esc(f.command)}</text>
    <rect x="${Math.round(224 + f.command.length * 7.8 + 8)}" y="49" width="8" height="14" fill="${t.accent}" class="sq-cursor"/>

    <text x="56" y="88" font-size="12.5" fill="${t.secondary}">&gt; ${esc(f.output)}</text>
    ${skyline}
    <text x="${w - 56}" y="114" text-anchor="end" font-size="10" fill="${t.muted}" letter-spacing="0.7">BUILT WITH NODE.JS · SHARP · SIMPLE-ICONS · JETBRAINS MONO</text>
  `;

  return wrapSVG(
    w,
    h,
    `Terminal Footer — ${cfg.profile.shortName}`,
    f.output,
    baseCardCSS(fontCSS, t, duration),
    body
  );
}

async function main() {
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Missing ${DATA_PATH}. Run "npm run fetch" first.`);
  }
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const avatarFile = resolveAvatarPath(cfg.profile.avatar);

  console.log(`[render] Using avatar: ${path.relative(ROOT_DIR, avatarFile)}`);
  const avatarData = await generateAvatarMatrix(
    avatarFile,
    cfg.profile.avatarCrop || {},
    cfg.profile.avatarGridSize || 40
  );
  console.log(
    `[render] Pixelized avatar ${avatarData.sourceWidth}x${avatarData.sourceHeight} -> ${avatarData.gridSize}x${avatarData.gridSize} rounded squares (7 shades)`
  );

  fs.mkdirSync(CARDS_DIR, { recursive: true });
  const generated = [];

  for (const mode of ['light', 'dark']) {
    const t = cfg.theme[mode];
    const isDark = mode === 'dark';

    const tasks = [
      ['header', () => buildHeaderCard(cfg, data, t, avatarData, isDark)],
      ['about', () => buildAboutCard(cfg, t)],
      ['stack', () => buildStackCard(cfg, t)],
      ['stats', () => buildStatsCard(cfg, data, t)],
      ['languages', () => buildLanguagesCard(cfg, data, t)],
      ['activity', () => buildActivityCard(cfg, data, t)],
      ['projects-header', () => buildProjectsHeaderCard(cfg, t)],
      ...cfg.projects.map((p, idx) => [`project-${p.id}`, () => buildProjectCard(cfg, p, idx, data, t)]),
      ...cfg.socials.map((s, idx) => [`social-${s.id}`, () => buildSocialCard(cfg, s, idx, t)]),
      ['footer', () => buildFooterCard(cfg, data, t)]
    ];

    for (const [name, fn] of tasks) {
      const svg = await fn();
      const outPath = path.join(CARDS_DIR, `${name}-${mode}.svg`);
      fs.writeFileSync(outPath, svg, 'utf8');
      generated.push({ file: `${name}-${mode}.svg`, bytes: Buffer.byteLength(svg, 'utf8') });
    }
  }

  const totalKB = (generated.reduce((s, g) => s + g.bytes, 0) / 1024).toFixed(1);
  console.log(`[render] Generated ${generated.length} SVG cards (${totalKB} KB total) in profile/cards/`);
}

main().catch((err) => {
  console.error('[render] Fatal error:', err);
  process.exit(1);
});
