/**
 * Date utilities for SarkariResultCorner
 * Handles multi-format date parsing and job recruitment status classification.
 */

const MONTH_NAMES = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11
};

/**
 * Parses dates from various formats:
 * - ISO: '2026-09-08T11:13:00.000Z'
 * - YYYY-MM-DD: '2026-10-07'
 * - DD Month YYYY: '07 October 2026', '21 June 2026'
 * - DD-MM-YYYY or DD/MM/YYYY: '07-10-2026'
 */
export function parseDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr;

  const str = String(dateStr).trim();
  if (!str) return null;

  // 1. Try native Date parse (ISO, standard English date strings)
  let d = new Date(str);
  if (!isNaN(d.getTime())) return d;

  // 2. Try "DD Month YYYY" like "07 October 2026" or "21 June 2026"
  const matchMonthName = str.match(/^(\d{1,2})[\s-]+([A-Za-z]+)[\s-]+(\d{4})$/);
  if (matchMonthName) {
    const day = parseInt(matchMonthName[1], 10);
    const monthKey = matchMonthName[2].toLowerCase();
    const year = parseInt(matchMonthName[3], 10);
    if (MONTH_NAMES[monthKey] !== undefined) {
      d = new Date(year, MONTH_NAMES[monthKey], day);
      if (!isNaN(d.getTime())) return d;
    }
  }

  // 3. Try "DD-MM-YYYY" or "DD/MM/YYYY"
  const matchDmy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (matchDmy) {
    const day = parseInt(matchDmy[1], 10);
    const month = parseInt(matchDmy[2], 10) - 1;
    const year = parseInt(matchDmy[3], 10);
    d = new Date(year, month, day);
    if (!isNaN(d.getTime())) return d;
  }

  return null;
}

/**
 * Computes recruitment status:
 * - isOutdated: true if lastDate has already passed before referenceDate
 * - isLive: true if !isOutdated
 * - isLatest: true if !isOutdated and published within the past 7 days
 * - isExpiringSoon: true if !isOutdated and deadline is within 7 days from now
 * - daysLeft: number of days left until lastDate
 */
export function getJobStatus(post, referenceDate = new Date()) {
  const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
  const now = isNaN(ref.getTime()) ? Date.now() : ref.getTime();
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

  let lastDateTime = null;
  if (post.lastDate) {
    const parsed = parseDate(post.lastDate);
    if (parsed) {
      // Set to 23:59:59 end of day so current day is not treated as expired
      const endOfDay = new Date(parsed);
      endOfDay.setHours(23, 59, 59, 999);
      lastDateTime = endOfDay.getTime();
    }
  }

  // Outdated: last date is in the past
  const isOutdated = lastDateTime !== null && lastDateTime < now;

  // Published time
  const pubDate = parseDate(post.publishedAt || post.date || post._createdAt);
  const pubTime = pubDate ? pubDate.getTime() : 0;

  // Live: not outdated
  const isLive = !isOutdated;

  // Latest: published within past 7 days and NOT outdated
  const isLatest = !isOutdated && pubTime > 0 && (now - pubTime) <= SEVEN_DAYS_MS && pubTime <= now + (24 * 60 * 60 * 1000);

  // Expiring Soon: lastDate is within 7 days from now and NOT outdated
  const isExpiringSoon = !isOutdated && lastDateTime !== null && (lastDateTime - now) <= SEVEN_DAYS_MS && lastDateTime >= now;

  let daysLeft = null;
  if (lastDateTime !== null && !isOutdated) {
    daysLeft = Math.max(0, Math.ceil((lastDateTime - now) / (24 * 60 * 60 * 1000)));
  }

  let badgeText = null;
  let badgeColor = null;

  if (isExpiringSoon) {
    badgeText = daysLeft === 0 ? 'Last Day Today!' : daysLeft === 1 ? '1 Day Left!' : `${daysLeft} Days Left`;
    badgeColor = 'danger';
  } else if (isLatest) {
    badgeText = '🔥 Fresh / New';
    badgeColor = 'success';
  } else if (isLive) {
    badgeText = '🟢 Active';
    badgeColor = 'primary';
  }

  return {
    isOutdated,
    isLive,
    isLatest,
    isExpiringSoon,
    daysLeft,
    badgeText,
    badgeColor
  };
}

/**
 * Formats a date string nicely (e.g. '07 Oct 2026')
 */
export function formatDisplayDate(dateInput) {
  const d = parseDate(dateInput);
  if (!d) return dateInput || '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}
