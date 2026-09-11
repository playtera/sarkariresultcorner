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
  outputDir = null
}) {
  const finalOutputDir = outputDir || path.join(process.cwd(), 'public', 'images', 'posts');
  if (!fs.existsSync(finalOutputDir)) {
    fs.mkdirSync(finalOutputDir, { recursive: true });
  }

  // Category specific styling
  const categoryConfig = {
    'job': {
      badgeText: '💼 NEW VACANCY 2026',
      badgeBg: '#E11D48',
      badgeBorder: '#FDA4AF',
      accentColor: '#38BDF8'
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

  // Build SVG string
  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Dark Tech Radial & Linear Background -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060D1A"/>
      <stop offset="45%" stop-color="#0A1832"/>
      <stop offset="100%" stop-color="#061022"/>
    </linearGradient>

    <!-- Card Background -->
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#132649" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#0B1830" stop-opacity="0.95"/>
    </linearGradient>

    <!-- Golden Highlight Gradient -->
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F59E0B"/>
      <stop offset="50%" stop-color="#FDE68A"/>
      <stop offset="100%" stop-color="#F59E0B"/>
    </linearGradient>

    <!-- Ambient Glow filters -->
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="20" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>

  <!-- Decorative Ambient Glows -->
  <circle cx="1120" cy="70" r="300" fill="#1D4ED8" opacity="0.30" filter="url(#glow)"/>
  <circle cx="80" cy="560" r="260" fill="${cat.accentColor}" opacity="0.18" filter="url(#glow)"/>

  <!-- Tech Grid Background -->
  <g stroke="#38BDF8" stroke-opacity="0.04" stroke-width="1">
    <line x1="0" y1="105" x2="1200" y2="105"/>
    <line x1="0" y1="210" x2="1200" y2="210"/>
    <line x1="0" y1="315" x2="1200" y2="315"/>
    <line x1="0" y1="420" x2="1200" y2="420"/>
    <line x1="0" y1="525" x2="1200" y2="525"/>
    <line x1="200" y1="0" x2="200" y2="630"/>
    <line x1="400" y1="0" x2="400" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/>
    <line x1="800" y1="0" x2="800" y2="630"/>
    <line x1="1000" y1="0" x2="1000" y2="630"/>
  </g>

  <!-- Outer Frame -->
  <rect x="24" y="24" width="1152" height="582" rx="20" fill="none" stroke="#2563EB" stroke-opacity="0.25" stroke-width="2"/>

  <!-- ==================== HEADER BAR ==================== -->
  <!-- Brand Logo & Name -->
  <g transform="translate(55, 48)">
    <rect x="0" y="0" width="48" height="48" rx="14" fill="#2563EB"/>
    <path d="M24 8 L37 14 L37 25 C37 32 24 40 24 40 C24 40 11 32 11 25 L11 14 Z" fill="#ffffff"/>
    <path d="M24 16 L29 21 L27 28 L24 25 L21 28 L19 21 Z" fill="#2563EB"/>

    <text x="62" y="27" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" letter-spacing="1">SARKARI RESULT <tspan fill="#38BDF8">CORNER</tspan></text>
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
    <rect x="0" y="0" width="520" height="34" rx="8" fill="#1E3A8A" fill-opacity="0.6" stroke="#3B82F6" stroke-width="1"/>
    <text x="16" y="22" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="800" fill="#93C5FD" letter-spacing="1">🏛️ ${escapeXml(department.toUpperCase())}</text>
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
      <rect x="0" y="0" width="345" height="96" rx="16" fill="url(#cardGrad)" stroke="#2563EB" stroke-opacity="0.4" stroke-width="1.5"/>
      <rect x="18" y="18" width="40" height="40" rx="10" fill="#1E3A8A"/>
      <text x="38" y="44" font-size="20" text-anchor="middle">👥</text>
      <text x="70" y="34" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="800" fill="#94A3B8" letter-spacing="1">TOTAL VACANCIES</text>
      <text x="70" y="62" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">${escapeXml(totalPosts || 'Various Posts')}</text>
    </g>

    <!-- Card 2: Qualification -->
    <g transform="translate(372, 0)">
      <rect x="0" y="0" width="345" height="96" rx="16" fill="url(#cardGrad)" stroke="#059669" stroke-opacity="0.4" stroke-width="1.5"/>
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
      🌐 sarkariresultcorner.com • <tspan fill="#38BDF8">Instant Verified Updates</tspan>
    </text>

    <!-- CTA Button -->
    <g transform="translate(865, 0)">
      <rect x="0" y="0" width="225" height="38" rx="19" fill="#2563EB"/>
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
    seoAltText: `${title} Notification, Online Form, Eligibility & Exam Date - Sarkari Result Corner`
  };
}
