export interface PosterTheme {
  label: string;
  sublabel?: string;
  accentA?: string;
  accentB?: string;
  emoji?: string;
}

const DEFAULT_THEMES: Record<string, { a: string; b: string; emoji: string }> = {
  'Pakistani Funny Videos': { a: '#ec0078', b: '#7c3aed', emoji: '😂' },
  'Desi Comedy': { a: '#f43f5e', b: '#9333ea', emoji: '🎭' },
  'Funny Memes': { a: '#db2777', b: '#4f46e5', emoji: '🤣' },
  'Comedy Acting': { a: '#e11d48', b: '#6d28d9', emoji: '🎬' },
  'Funny Animals': { a: '#ec4899', b: '#8b5cf6', emoji: '🐾' },
  'Family Fun': { a: '#f472b6', b: '#7c3aed', emoji: '🏡' },
  'Funny Dance': { a: '#ec0078', b: '#c026d3', emoji: '💃' },
  'Comedy Challenges': { a: '#fb7185', b: '#7e22ce', emoji: '🔥' },
  'Viral Short Clips': { a: '#ec0078', b: '#6366f1', emoji: '⚡' },
  'Funny Moments': { a: '#f43f5e', b: '#8b5cf6', emoji: '✨' },
  'Funny Voiceovers': { a: '#db2777', b: '#7c3aed', emoji: '🎙️' },
  'Cute & Wholesome Videos': { a: '#ec4899', b: '#a855f7', emoji: '💖' },
  'Gaming Funny Moments': { a: '#d946ef', b: '#4338ca', emoji: '🎮' },
  'Trending Challenges': { a: '#ec0078', b: '#9333ea', emoji: '🏆' },
  'Mini Vlogs': { a: '#f43f5e', b: '#7c3aed', emoji: '📹' },
  'Art and Craft': { a: '#ec4899', b: '#8b5cf6', emoji: '🎨' },
  'DIY Projects': { a: '#10b981', b: '#0ea5e9', emoji: '🪴' },
  'Drawing and Painting': { a: '#f59e0b', b: '#ec4899', emoji: '🖌️' },
  'Paper Crafts': { a: '#8b5cf6', b: '#ec4899', emoji: '📄' },
  'Science & Nature': { a: '#06b6d4', b: '#10b981', emoji: '🌿' },
  'Educational Videos': { a: '#6366f1', b: '#8b5cf6', emoji: '🌍' },
  'Creative Activities': { a: '#ec0078', b: '#7c3aed', emoji: '⭐' },
};

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createCategoryPosterDataUrl(theme: PosterTheme): string {
  const preset = DEFAULT_THEMES[theme.label] || { a: '#ec0078', b: '#7c3aed', emoji: '🎬' };
  const a = theme.accentA || preset.a;
  const b = theme.accentB || preset.b;
  const emoji = theme.emoji || preset.emoji;
  const title = escapeXml((theme.label || 'JoyEarn Studio').slice(0, 34));
  const sub = escapeXml((theme.sublabel || 'JoyEarn Entertainment').slice(0, 36));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07070c"/>
      <stop offset="55%" stop-color="${a}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${b}" stop-opacity="0.45"/>
    </linearGradient>
    <radialGradient id="orb" cx="72%" cy="28%" r="45%">
      <stop offset="0%" stop-color="${a}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${a}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="360" fill="#06060b"/>
  <rect width="640" height="360" fill="url(#bg)"/>
  <circle cx="470" cy="110" r="190" fill="url(#orb)"/>
  <circle cx="130" cy="290" r="130" fill="${b}" fill-opacity="0.16"/>
  <rect x="28" y="28" width="584" height="304" rx="26" fill="none" stroke="${a}" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="320" cy="152" r="46" fill="rgba(255,255,255,0.12)" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>
  <text x="320" y="167" text-anchor="middle" font-size="40" font-family="system-ui, -apple-system, sans-serif">${emoji}</text>
  <text x="320" y="242" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="800" font-family="system-ui, -apple-system, sans-serif">${title}</text>
  <text x="320" y="274" text-anchor="middle" fill="#f9a8d4" font-size="14" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${sub}</text>
</svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
