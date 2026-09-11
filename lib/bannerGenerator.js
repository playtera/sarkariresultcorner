import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * Helper to escape XML characters
 */
function escapeXml(unsafe = '') {
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Helper to wrap text into multiple lines for SVG <tspan>
 */
function wrapText(text = '', maxChars = 34) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= maxChars) {
      currentLine = (currentLine + ' ' + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.slice(0, 3); // Max 3 lines
}

/**
 * 6 Curated High-Converting Dark Themes for Sarkari Posts
 */
export const BANNER_THEMES = {
  'midnight-blue': {
    id: 'midnight-blue',
    name: 'Midnight Blue (Banking & Finance)',
    bgStart: '#040A17',
    bgMid: '#0A1B38',
    bgEnd: '#050F24',
    cardStart: '#0F2347',
    cardEnd: '#08162E',
    primaryAccent: '#38BDF8',
    secondaryAccent: '#2563EB',
    frameBorder: '#2563EB',
    deptBg: '#1E3A8A',
    deptBorder: '#3B82F6',
    deptText: '#93C5FD',
    ctaBg: '#2563EB',
    pattern: 'grid'
  },
  'royal-purple': {
    id: 'royal-purple',
    name: 'Royal Purple (Teaching & Exam)',
    bgStart: '#0C0418',
    bgMid: '#1A0933',
    bgEnd: '#0D041A',
    cardStart: '#250E44',
    cardEnd: '#150729',
    primaryAccent: '#C084FC',
    secondaryAccent: '#7C3AED',
    frameBorder: '#7C3AED',
    deptBg: '#4C1D95',
    deptBorder: '#8B5CF6',
    deptText: '#DDD6FE',
    ctaBg: '#7C3AED',
    pattern: 'dots'
  },
  'emerald-green': {
    id: 'emerald-green',
    name: 'Emerald Green (Result & Agriculture)',
    bgStart: '#02130B',
    bgMid: '#072718',
    bgEnd: '#03140C',
    cardStart: '#0C3823',
    cardEnd: '#062013',
    primaryAccent: '#34D399',
    secondaryAccent: '#059669',
    frameBorder: '#059669',
    deptBg: '#064E3B',
    deptBorder: '#10B981',
    deptText: '#A7F3D0',
    ctaBg: '#059669',
    pattern: 'mesh'
  },
  'deep-crimson': {
    id: 'deep-crimson',
    name: 'Deep Crimson (Defense & Railway)',
    bgStart: '#190509',
    bgMid: '#2F0B13',
    bgEnd: '#170408',
    cardStart: '#420F1A',
    cardEnd: '#24070E',
    primaryAccent: '#FB7185',
    secondaryAccent: '#E11D48',
    frameBorder: '#E11D48',
    deptBg: '#881337',
    deptBorder: '#F43F5E',
    deptText: '#FECDD3',
    ctaBg: '#E11D48',
    pattern: 'diagonal'
  },
  'cyber-teal': {
    id: 'cyber-teal',
    name: 'Cyber Teal (Metro, Engineering & Tech)',
    bgStart: '#021316',
    bgMid: '#06262B',
    bgEnd: '#031417',
    cardStart: '#0B383F',
    cardEnd: '#051F23',
    primaryAccent: '#2DD4BF',
    secondaryAccent: '#0D9488',
    frameBorder: '#0D9488',
    deptBg: '#134E4A',
    deptBorder: '#14B8A6',
    deptText: '#99F6E4',
    ctaBg: '#0D9488',
    pattern: 'grid'
  },
  'charcoal-amber': {
    id: 'charcoal-amber',
    name: 'Charcoal Amber (UPSC & Judiciary)',
    bgStart: '#130E07',
    bgMid: '#251C0F',
    bgEnd: '#120D06',
    cardStart: '#3A2C16',
    cardEnd: '#20180A',
    primaryAccent: '#FBBF24',
    secondaryAccent: '#D97706',
    frameBorder: '#D97706',
    deptBg: '#78350F',
    deptBorder: '#F59E0B',
    deptText: '#FDE68A',
    ctaBg: '#D97706',
    pattern: 'dots'
  }
};

/**
 * Automatically resolves the optimal theme based on department/title/category or slug hash
 */
export function resolveTheme({ theme = null, category = 'job', department = '', title = '', slug = '' }) {
  if (theme && BANNER_THEMES[theme]) {
    return BANNER_THEMES[theme];
  }

  const combined = `${category} ${department} ${title} ${slug}`.toLowerCase();

  // 1. Results / Merit list -> Emerald Green
  if (category === 'result' || combined.includes('result') || combined.includes('merit list') || combined.includes('cut off') || combined.includes('score card')) {
    return BANNER_THEMES['emerald-green'];
  }

  // 2. Answer key / Teaching / Education -> Royal Purple
  if (category === 'answer-key' || combined.includes('answer key') || /\b(teacher|teaching|ctet|uptet|kvs|nvs|school|education|ugc net|prof)\b/i.test(combined)) {
    return BANNER_THEMES['royal-purple'];
  }

  // 3. UPSC, Judiciary, High Court, Civil Services -> Charcoal Amber
  if (/\b(upsc|ias|ips|judiciary|court|high court|supreme court|civil judge|advocate|law)\b/i.test(combined)) {
    return BANNER_THEMES['charcoal-amber'];
  }

  // 4. Railway / Defense / Police / Paramilitary -> Deep Crimson
  if (/\b(railway|rrb|rpf|police|constable|si|daroga|crpf|bsf|cisf|itbp|ssb|army|navy|air force|defense|commandant|agniveer)\b/i.test(combined)) {
    return BANNER_THEMES['deep-crimson'];
  }

  // 5. Banking & Financial Institutions -> Midnight Blue
  if (/\b(bank|banking|sbi|ibps|rbi|bob|pnb|canara|clerk|po|financial|lic|insurance|nabard|sebi)\b/i.test(combined)) {
    return BANNER_THEMES['midnight-blue'];
  }

  // 6. Metro, Engineering, Science & Tech -> Cyber Teal
  if (/\b(engineer|engineering|metro|isro|drdo|electricity|power|jal|energy|technician|scientific|nhpc|ntpc|bhel|sail|gail)\b/i.test(combined)) {
    return BANNER_THEMES['cyber-teal'];
  }

  // 7. Admit Card fallback -> Charcoal Amber
  if (category === 'admit-card' || combined.includes('admit card') || combined.includes('hall ticket')) {
    return BANNER_THEMES['charcoal-amber'];
  }

  // 8. Deterministic Hash Fallback (Guarantees every other post gets a distinct stable theme)
  const themeKeys = Object.keys(BANNER_THEMES);
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return BANNER_THEMES[themeKeys[hash % themeKeys.length]];
}

/**
 * Builds procedural background pattern SVG
 */
function buildPatternSvg(patternType, accentColor) {
  if (patternType === 'dots') {
    return `
    <defs>
      <pattern id="dotPattern" width="36" height="36" patternUnits="userSpaceOnUse">
        <circle cx="18" cy="18" r="1.5" fill="${accentColor}" opacity="0.14"/>
      </pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#dotPattern)"/>
    `;
  }

  if (patternType === 'mesh') {
    return `
    <defs>
      <pattern id="meshPattern" width="50" height="50" patternUnits="userSpaceOnUse">
        <path d="M 50 0 L 0 50 M 0 0 L 50 50" fill="none" stroke="${accentColor}" stroke-width="0.8" stroke-opacity="0.05"/>
      </pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#meshPattern)"/>
    `;
  }

  if (patternType === 'diagonal') {
    return `
    <defs>
      <pattern id="diagPattern" width="40" height="40" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="40" stroke="${accentColor}" stroke-width="1.2" stroke-opacity="0.06"/>
      </pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#diagPattern)"/>
    `;
  }

  // Default: Tech Grid
  return `
  <g stroke="${accentColor}" stroke-opacity="0.04" stroke-width="1">
    <line x1="0" y1="105" x2="1200" y2="105"/>
    <line x1="0" y1="210" x2="1200" y2="210"/>
    <line x1="0" y1="315" x2="1200" y2="315"/>
    <line x1="0" y1="420" x2="1200" y2="420"/>
    <line x1="0" y1="525" x2="1200" y2="525"/>
    <line x1="150" y1="0" x2="150" y2="630"/>
    <line x1="300" y1="0" x2="300" y2="630"/>
    <line x1="450" y1="0" x2="450" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/>
    <line x1="750" y1="0" x2="750" y2="630"/>
    <line x1="900" y1="0" x2="900" y2="630"/>
    <line x1="1050" y1="0" x2="1050" y2="630"/>
  </g>
  `;
}

/**
 * Generates an ultra-crisp, high-converting 1200x630 WebP/PNG Banner for Sarkari Long Posts
 */
export async function generateJobBanner({
  title = 'Sarkari Recruitment 2026',
  slug = 'sarkari-recruitment-2026',
  department = 'Government of India',
  totalPosts = 'Various Posts',
  lastDate = 'Check Notification',
  category = 'job',
  qualification = 'Check Notification',
  theme = null,
  outputDir = null
}) {
  const finalOutputDir = outputDir || path.join(process.cwd(), 'public', 'images', 'posts');
  if (!fs.existsSync(finalOutputDir)) {
    fs.mkdirSync(finalOutputDir, { recursive: true });
  }

  // Resolve dynamic theme
  const selectedTheme = resolveTheme({ theme, category, department, title, slug });

  // Category specific styling for badges
  const categoryConfig = {
    'job': {
      badgeText: '💼 NEW VACANCY 2026',
      badgeBg: '#E11D48',
      badgeBorder: '#FDA4AF',
      accentColor: selectedTheme.primaryAccent
    },
    'admit-card': {
      badgeText: '🎫 ADMIT CARD OUT',
      badgeBg: '#D97706',
      badgeBorder: '#FCD34D',
      accentColor: '#F59E0B'
    },
    'result': {
      badgeText: '🏆 RESULT DECLARED',
      badgeBg: '#059669',
      badgeBorder: '#6EE7B7',
      accentColor: '#10B981'
    },
    'answer-key': {
      badgeText: '🔑 ANSWER KEY LIVE',
      badgeBg: '#7C3AED',
      badgeBorder: '#C4B5FD',
      accentColor: '#A855F7'
    }
  };

  const cat = categoryConfig[category] || categoryConfig['job'];
  const titleLines = wrapText(title, 34);

  // Precise vertical layout positions
  let titleFontSize = 50;
  let startY = 240;
  let lineHeight = 58;

  if (titleLines.length === 1) {
    titleFontSize = 52;
    startY = 250;
  } else if (titleLines.length === 2) {
    titleFontSize = 46;
    startY = 230;
    lineHeight = 54;
  } else {
    titleFontSize = 38;
    startY = 215;
    lineHeight = 46;
  }

  const subtitleY = startY + (titleLines.length - 1) * lineHeight + 42;
  const patternSvg = buildPatternSvg(selectedTheme.pattern, selectedTheme.primaryAccent);

  // Build SVG string
  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Dynamic Dark Radial & Linear Background -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${selectedTheme.bgStart}"/>
      <stop offset="45%" stop-color="${selectedTheme.bgMid}"/>
      <stop offset="100%" stop-color="${selectedTheme.bgEnd}"/>
    </linearGradient>

    <!-- Card Background -->
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${selectedTheme.cardStart}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${selectedTheme.cardEnd}" stop-opacity="0.95"/>
    </linearGradient>

    <!-- Golden Highlight Gradient -->
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F59E0B"/>
      <stop offset="50%" stop-color="#FDE68A"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>

    <!-- Ambient Glow filters -->
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="25" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>

  <!-- Decorative Ambient Glows with Theme Colors -->
  <circle cx="1120" cy="70" r="320" fill="${selectedTheme.secondaryAccent}" opacity="0.32" filter="url(#glow)"/>
  <circle cx="80" cy="560" r="280" fill="${selectedTheme.primaryAccent}" opacity="0.22" filter="url(#glow)"/>

  <!-- Dynamic Pattern Background -->
  ${patternSvg}

  <!-- Outer Frame with Theme Border -->
  <rect x="24" y="24" width="1152" height="582" rx="20" fill="none" stroke="${selectedTheme.frameBorder}" stroke-opacity="0.28" stroke-width="2"/>

  <!-- ==================== HEADER BAR ==================== -->
  <!-- Brand Logo & Name -->
  <g transform="translate(55, 48)">
    <rect x="0" y="0" width="48" height="48" rx="14" fill="${selectedTheme.secondaryAccent}"/>
    <path d="M24 8 L37 14 L37 25 C37 32 24 40 24 40 C24 40 11 32 11 25 L11 14 Z" fill="#ffffff"/>
    <path d="M24 16 L29 21 L27 28 L24 25 L21 28 L19 21 Z" fill="${selectedTheme.secondaryAccent}"/>

    <text x="62" y="27" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" letter-spacing="1">SARKARI RESULT <tspan fill="${selectedTheme.primaryAccent}">CORNER</tspan></text>
    <text x="62" y="44" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#94A3B8" letter-spacing="2">OFFICIAL RECRUITMENT PORTAL</text>
  </g>

  <!-- Category Badge (Top Right) -->
  <g transform="translate(860, 52)">
    <rect x="0" y="0" width="285" height="42" rx="21" fill="${cat.badgeBg}" stroke="${cat.badgeBorder}" stroke-width="1.5"/>
    <text x="142" y="26" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">${escapeXml(cat.badgeText)}</text>
  </g>

  <!-- ==================== MAIN CONTENT ==================== -->
  <!-- Department Tag -->
  <g transform="translate(55, 128)">
    <rect x="0" y="0" width="530" height="34" rx="8" fill="${selectedTheme.deptBg}" fill-opacity="0.75" stroke="${selectedTheme.deptBorder}" stroke-width="1"/>
    <text x="16" y="22" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="800" fill="${selectedTheme.deptText}" letter-spacing="1">🏛️ ${escapeXml(department.toUpperCase())}</text>
  </g>

  <!-- Main Title -->
  <text x="55" y="${startY}" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${titleFontSize}" font-weight="900" fill="#FFFFFF">
    ${titleLines.map((line, idx) => `<tspan x="55" dy="${idx === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`).join('')}
  </text>

  <!-- Subtitle Feature Tagline -->
  <g transform="translate(55, ${subtitleY})">
    <text x="0" y="0" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="url(#goldGrad)" letter-spacing="0.5">
      ★ Online Form • Official Notification PDF • Eligibility Criteria • Selection Process
    </text>
  </g>

  <!-- ==================== 3 INFO FEATURE CARDS ==================== -->
  <g transform="translate(55, 424)">
    <!-- Card 1: Total Vacancies -->
    <g transform="translate(0, 0)">
      <rect x="0" y="0" width="345" height="96" rx="16" fill="url(#cardGrad)" stroke="${selectedTheme.secondaryAccent}" stroke-opacity="0.45" stroke-width="1.5"/>
      <rect x="18" y="18" width="40" height="40" rx="10" fill="${selectedTheme.deptBg}"/>
      <text x="38" y="44" font-size="20" text-anchor="middle">👥</text>
      <text x="70" y="34" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="800" fill="#94A3B8" letter-spacing="1">TOTAL VACANCIES</text>
      <text x="70" y="62" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">${escapeXml(totalPosts || 'Various Posts')}</text>
    </g>

    <!-- Card 2: Qualification -->
    <g transform="translate(372, 0)">
      <rect x="0" y="0" width="345" height="96" rx="16" fill="url(#cardGrad)" stroke="#059669" stroke-opacity="0.45" stroke-width="1.5"/>
      <rect x="18" y="18" width="40" height="40" rx="10" fill="#064E3B"/>
      <text x="38" y="44" font-size="20" text-anchor="middle">🎓</text>
      <text x="70" y="34" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="800" fill="#94A3B8" letter-spacing="1">QUALIFICATION</text>
      <text x="70" y="62" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="19" font-weight="800" fill="#34D399">${escapeXml(qualification || 'Check Notification')}</text>
    </g>

    <!-- Card 3: Last Date -->
    <g transform="translate(745, 0)">
      <rect x="0" y="0" width="345" height="96" rx="16" fill="url(#cardGrad)" stroke="#E11D48" stroke-opacity="0.5" stroke-width="1.5"/>
      <rect x="18" y="18" width="40" height="40" rx="10" fill="#881337"/>
      <text x="38" y="44" font-size="20" text-anchor="middle">⏳</text>
      <text x="70" y="34" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="800" fill="#FDA4AF" letter-spacing="1">APPLICATION DEADLINE</text>
      <text x="70" y="62" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="900" fill="#FB7185">${escapeXml(lastDate || 'Check Notification')}</text>
    </g>
  </g>

  <!-- ==================== BOTTOM FOOTER STRIP ==================== -->
  <g transform="translate(55, 558)">
    <text x="0" y="24" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="#64748B">
      🌐 sarkariresultcorner.com • <tspan fill="${selectedTheme.primaryAccent}">Instant Verified Updates</tspan>
    </text>

    <!-- CTA Button -->
    <g transform="translate(865, 0)">
      <rect x="0" y="0" width="225" height="38" rx="19" fill="${selectedTheme.ctaBg}"/>
      <text x="112" y="24" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="0.5">APPLY ONLINE NOW ➔</text>
    </g>
  </g>
</svg>
`;

  const webpFileName = `${slug}.webp`;
  const webpFilePath = path.join(finalOutputDir, webpFileName);

  // Convert SVG buffer to WebP with Sharp (High quality, ~50KB)
  await sharp(Buffer.from(svg))
    .webp({ quality: 92, effort: 6 })
    .toFile(webpFilePath);

  // Also export PNG for OpenGraph / WhatsApp / Telegram compatibility
  const pngFileName = `${slug}.png`;
  const pngFilePath = path.join(finalOutputDir, pngFileName);
  await sharp(Buffer.from(svg))
    .png({ quality: 95 })
    .toFile(pngFilePath);

  return {
    webpFileName,
    webpFilePath,
    pngFileName,
    pngFilePath,
    relativeWebpUrl: `/images/posts/${webpFileName}`,
    relativePngUrl: `/images/posts/${pngFileName}`,
    theme: selectedTheme,
    seoAltText: `${title} Notification, Online Form, Eligibility & Exam Date - Sarkari Result Corner`
  };
}
