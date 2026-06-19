import * as cheerio from 'cheerio';

export function parsePostData(html, title = '') {
  const data = {
    title: title,
    examType: 'other',
    dates: {
      applyStart: '',
      applyLast: '',
      examDate: '',
      admitCardDate: '',
      resultDate: ''
    },
    fees: {
      general: 100,
      obc: 100,
      sc_st: 0,
      ews: 100,
      rawText: ''
    },
    age: {
      min: 18,
      max: 30,
      noLimit: false,
      rawText: ''
    },
    salary: {
      basic: 35400,
      level: 6,
      rawText: ''
    },
    links: {
      applyOnline: '',
      downloadNotification: '',
      officialWebsite: ''
    }
  };

  if (!html) return data;

  try {
    const $ = cheerio.load(html);

    // 1. Detect Exam Type from Title
    const t = (title || '').toLowerCase();
    if (t.includes('cgl')) data.examType = 'ssc-cgl';
    else if (t.includes('chsl')) data.examType = 'ssc-chsl';
    else if (t.includes('mts')) data.examType = 'ssc-mts';
    else if (t.includes('constable') || t.includes('gd') || t.includes('police')) data.examType = 'police';
    else if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb') || t.includes('group d')) data.examType = 'railway';
    else if (t.includes('upsc') || t.includes('ias') || t.includes('pcs')) data.examType = 'upsc';
    else if (t.includes('ibps') || t.includes('sbi') || t.includes('bank') || t.includes('clerk') || t.includes('po')) data.examType = 'bank';

    // 2. Parse Links from tables
    $('a').each((_, el) => {
      const $el = $(el);
      const text = $el.text().toLowerCase().trim();
      const href = $el.attr('href');
      if (!href) return;

      const parentText = $el.closest('tr').text().toLowerCase();

      if (text.includes('apply online') || parentText.includes('apply online') || parentText.includes('apply online link')) {
        if (!data.links.applyOnline) data.links.applyOnline = href;
      }
      if (text.includes('notification') || text.includes('download notification') || parentText.includes('notification') || parentText.includes('download notification')) {
        if (!data.links.downloadNotification) data.links.downloadNotification = href;
      }
      if (text.includes('official website') || parentText.includes('official website')) {
        if (!data.links.officialWebsite) data.links.officialWebsite = href;
      }
    });

    // 3. Parse Dates
    const textContent = $.text().toLowerCase();

    // Regex to find dates in format like "14 June 2026", "15/07/2026", "15-07-2026", "15.07.2026"
    const dateRegex = /(\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+\d{4})|(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/gi;

    const findDateNear = (keyword, contextText) => {
      const idx = contextText.indexOf(keyword);
      if (idx === -1) return '';
      // Slice a window around the keyword
      const window = contextText.slice(idx, idx + 200);
      const match = window.match(dateRegex);
      return match ? match[0] : '';
    };

    data.dates.applyStart = findDateNear('apply start', textContent) || findDateNear('notification date', textContent) || findDateNear('application start', textContent);
    data.dates.applyLast = findDateNear('apply last date', textContent) || findDateNear('last date for apply', textContent) || findDateNear('last date', textContent);
    data.dates.examDate = findDateNear('exam date', textContent) || findDateNear('examination date', textContent);
    data.dates.admitCardDate = findDateNear('admit card', textContent);
    data.dates.resultDate = findDateNear('result date', textContent) || findDateNear('result declared', textContent);

    // Clean and standardise dates to ISO format if possible
    const formatToYmd = (dateStr) => {
      if (!dateStr) return '';
      try {
        const d = new Date(dateStr);
        if (!isNaN(d.getTime())) {
          return d.toISOString().split('T')[0];
        }
      } catch (e) {}
      return dateStr;
    };

    data.dates.applyStart = formatToYmd(data.dates.applyStart);
    data.dates.applyLast = formatToYmd(data.dates.applyLast);

    // 4. Parse Fees
    // Look for fee texts inside tables
    const feeRowText = $('th:contains("Application Fee"), td:contains("Application Fee")').closest('table, tr, td, div').text() || '';
    if (feeRowText) {
      data.fees.rawText = feeRowText.replace(/\s+/g, ' ').trim();
      const extractFee = (kw) => {
        const lowerText = feeRowText.toLowerCase();
        const idx = lowerText.indexOf(kw);
        if (idx === -1) return null;
        const window = lowerText.slice(idx, idx + 80);
        const match = window.match(/(?:₹|rs\.?)\s*(\d+)/i) || window.match(/(\d+)\s*\/-/) || window.match(/(\d+)/);
        return match ? parseInt(match[1]) : null;
      };
      
      data.fees.general = extractFee('general') || extractFee('ur') || extractFee('creamy') || 100;
      data.fees.obc = extractFee('obc') || data.fees.general || 100;
      data.fees.ews = extractFee('ews') || data.fees.general || 100;
      data.fees.sc_st = extractFee('sc') || extractFee('st') || extractFee('ph') || 0;
    }

    // 5. Parse Age Limits
    const ageRowText = $('th:contains("Age Limit"), td:contains("Age Limit"), h5:contains("Age Limit")').closest('table, tr, td, div').text() || '';
    if (ageRowText) {
      data.age.rawText = ageRowText.replace(/\s+/g, ' ').trim();
      if (ageRowText.toLowerCase().includes('no age limit') || ageRowText.toLowerCase().includes('no limit')) {
        data.age.noLimit = true;
      } else {
        const minMatch = ageRowText.match(/minimum\s*age\s*:\s*(\d+)/i) || ageRowText.match(/min\s*age\s*:\s*(\d+)/i) || ageRowText.match(/min\s*:\s*(\d+)/i) || ageRowText.match(/(\d+)\s*years/i);
        const maxMatch = ageRowText.match(/maximum\s*age\s*:\s*(\d+)/i) || ageRowText.match(/max\s*age\s*:\s*(\d+)/i) || ageRowText.match(/max\s*:\s*(\d+)/i);
        if (minMatch) data.age.min = parseInt(minMatch[1]);
        if (maxMatch) data.age.max = parseInt(maxMatch[1]);
      }
    }

    // 6. Parse Pay Scale / Salary
    const salaryIndex = textContent.search(/pay\s*scale|salary|pay\s*level|grade\s*pay/i);
    if (salaryIndex !== -1) {
      const window = textContent.slice(salaryIndex, salaryIndex + 200);
      const match = window.match(/(\d{2,3},\d{3})|(\d{5})/);
      if (match) {
        const salaryVal = parseInt(match[0].replace(/,/g, ''));
        data.salary.basic = salaryVal;
        data.salary.rawText = `₹${salaryVal}`;
        // Auto-detect pay Level
        if (salaryVal >= 44900) data.salary.level = 7;
        else if (salaryVal >= 35400) data.salary.level = 6;
        else if (salaryVal >= 29200) data.salary.level = 5;
        else if (salaryVal >= 25500) data.salary.level = 4;
        else if (salaryVal >= 21700) data.salary.level = 3;
        else if (salaryVal >= 19900) data.salary.level = 2;
        else data.salary.level = 1;
      }
    }

    // 7. Parse Education Qualification
    data.education = {
      required: '10th Pass',
      rank: 2,
      rawText: ''
    };

    const eduRowText = $('th:contains("Eligibility"), td:contains("Eligibility"), th:contains("Qualification"), td:contains("Qualification")').closest('table, tr, td, div').text() || '';
    if (eduRowText) {
      data.education.rawText = eduRowText.replace(/\s+/g, ' ').trim();
      const lowerEdu = eduRowText.toLowerCase();
      if (lowerEdu.includes('post graduate') || lowerEdu.includes('master degree') || lowerEdu.includes('pg ')) {
        data.education.required = 'Post Graduation';
        data.education.rank = 5;
      } else if (lowerEdu.includes('degree') || lowerEdu.includes('graduate') || lowerEdu.includes('bachelor') || lowerEdu.includes('passed degree')) {
        data.education.required = 'Graduation';
        data.education.rank = 4;
      } else if (lowerEdu.includes('12th') || lowerEdu.includes('intermediate') || lowerEdu.includes('10+2') || lowerEdu.includes('hsc')) {
        data.education.required = '12th Pass';
        data.education.rank = 3;
      } else if (lowerEdu.includes('10th') || lowerEdu.includes('high school') || lowerEdu.includes('matric') || lowerEdu.includes('ssc') || lowerEdu.includes('class 10')) {
        data.education.required = '10th Pass';
        data.education.rank = 2;
      } else if (lowerEdu.includes('8th') || lowerEdu.includes('class 8')) {
        data.education.required = '8th Pass';
        data.education.rank = 1;
      }
    } else {
      // Fallback: search whole text
      const lowerText = textContent.toLowerCase();
      if (lowerText.includes('post graduate') || lowerText.includes('master degree')) {
        data.education.required = 'Post Graduation';
        data.education.rank = 5;
      } else if (lowerText.includes('degree') || lowerText.includes('graduate') || lowerText.includes('bachelor')) {
        data.education.required = 'Graduation';
        data.education.rank = 4;
      } else if (lowerText.includes('12th') || lowerText.includes('intermediate') || lowerText.includes('10+2')) {
        data.education.required = '12th Pass';
        data.education.rank = 3;
      }
    }

  } catch (err) {
    console.error("Error parsing post html:", err);
  }

  return data;
}
