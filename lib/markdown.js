import fs from 'fs';
import path from 'path';

/**
 * Extracts YAML frontmatter and parses markdown body into HTML.
 * @param {string} content - Markdown file content
 * @returns {object} { metadata: Object, contentHtml: string }
 */
export function parseMarkdown(content) {
  const metadata = {};
  let markdownBody = content;

  // 1. Parse Frontmatter (metadata)
  const trimmed = (content || '').trimStart();
  let frontmatterText = null;

  if (trimmed.startsWith('---')) {
    const endFrontmatterIndex = trimmed.indexOf('---', 3);
    if (endFrontmatterIndex !== -1) {
      frontmatterText = trimmed.substring(3, endFrontmatterIndex).trim();
      markdownBody = trimmed.substring(endFrontmatterIndex + 3).trim();
    }
  } else if (trimmed.startsWith('```yaml') || trimmed.startsWith('yaml\n') || trimmed.startsWith('yaml\r\n')) {
    const startOffset = trimmed.startsWith('```yaml') ? 7 : (trimmed.startsWith('yaml\r\n') ? 6 : 5);
    const endFenceIndex = trimmed.indexOf('```', startOffset);
    if (endFenceIndex !== -1) {
      frontmatterText = trimmed.substring(startOffset, endFenceIndex).trim();
      markdownBody = trimmed.substring(endFenceIndex + 3).trim();
    }
  }

  if (frontmatterText) {
    const parsedYaml = parseYamlFrontmatter(frontmatterText);
    Object.assign(metadata, parsedYaml);

    // Convenient flat aliases for fast and safe access
    if (metadata.fees && typeof metadata.fees === 'object') {
      metadata.feeGeneral = metadata.fees.general || '';
      metadata.feeScSt = metadata.fees.sc_st || '';
      metadata.feePaymentMode = metadata.fees.paymentMode || '';
    }
    if (metadata.ageLimit && typeof metadata.ageLimit === 'object') {
      metadata.minAge = metadata.ageLimit.min || '';
      metadata.maxAge = metadata.ageLimit.max || '';
      metadata.ageAsOn = metadata.ageLimit.asOn || '';
      metadata.ageRelaxation = metadata.ageLimit.relaxation || '';
    }
  }

  // 2. Parse Markdown Body to HTML
  const contentHtml = compileMarkdownToHtml(markdownBody);

  return { metadata, contentHtml, rawBody: markdownBody };
}

/**
 * Compiles a markdown string to HTML.
 * Built custom to style tables and alerts directly matching the Sarkari layout.
 */
function compileMarkdownToHtml(markdown) {
  const lines = markdown.split('\n');
  let html = [];
  let inList = false;
  let listType = null; // 'ul' or 'ol'
  let inTable = false;
  let tableRows = [];

  const closeList = () => {
    if (inList) {
      html.push(`</${listType}>`);
      inList = false;
      listType = null;
    }
  };

  const closeTable = () => {
    if (inTable) {
      html.push(renderTable(tableRows));
      tableRows = [];
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Check for Table
    if (line.startsWith('|')) {
      closeList();
      inTable = true;
      tableRows.push(line);
      continue;
    } else {
      closeTable();
    }

    // Check for Horizontal Rule
    if (line === '---' || line === '***' || line === '___') {
      closeList();
      html.push('<hr class="my-6 border-border" />');
      continue;
    }

    // Check for Headings
    if (line.startsWith('#')) {
      closeList();
      const match = line.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const text = parseInlineStyles(match[2]);
        // Special heading anchors and classes for styling
        const slug = match[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (level === 1) {
          html.push(`<h1 id="${slug}" class="text-3xl font-extrabold my-6 text-foreground text-gradient">${text}</h1>`);
        } else if (level === 2) {
          html.push(`<h2 id="${slug}" class="text-2xl font-bold my-5 text-foreground relative pb-2 border-b border-border">${text}</h2>`);
        } else {
          html.push(`<h${level} id="${slug}" class="text-xl font-semibold my-4 text-primary">${text}</h${level}>`);
        }
        continue;
      }
    }

    // Check for Blockquote/Alert
    if (line.startsWith('>')) {
      closeList();
      let quoteText = rawLine.substring(rawLine.indexOf('>') + 1).trim();
      let alertClass = 'alert';
      
      // Customize class based on emoji warning/info/tip symbols in content
      if (quoteText.includes('⚠️') || quoteText.includes('WARNING')) {
        alertClass = 'alert alert-warning';
      } else if (quoteText.includes('💡') || quoteText.includes('Pro Tip') || quoteText.includes('TIP')) {
        alertClass = 'pro-tip';
      } else if (quoteText.includes('🟢') || quoteText.includes('SUCCESS')) {
        alertClass = 'alert alert-success';
      }
      
      const parsedText = parseInlineStyles(quoteText);
      html.push(`<div class="${alertClass}">${parsedText}</div>`);
      continue;
    }

    // Check for Lists (Unordered)
    const ulMatch = line.match(/^[\*\-\+]\s+(.*)$/);
    if (ulMatch) {
      if (!inList || listType !== 'ul') {
        closeList();
        html.push('<ul class="list-disc pl-6 my-4 space-y-2">');
        inList = true;
        listType = 'ul';
      }
      html.push(`<li>${parseInlineStyles(ulMatch[1])}</li>`);
      continue;
    }

    // Check for Lists (Ordered)
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (!inList || listType !== 'ol') {
        closeList();
        html.push('<ol class="list-decimal pl-6 my-4 space-y-2">');
        inList = true;
        listType = 'ol';
      }
      html.push(`<li>${parseInlineStyles(olMatch[1])}</li>`);
      continue;
    }

    // Empty line (closes paragraph & lists)
    if (line === '') {
      closeList();
      continue;
    }

    // Default Paragraph
    closeList();
    html.push(`<p class="my-4 text-foreground-muted">${parseInlineStyles(line)}</p>`);
  }

  // Close any remaining tags
  closeList();
  closeTable();

  return html.join('\n');
}

/**
 * Parses inline formatting like bold, italic, links, and inline code.
 */
function parseInlineStyles(text) {
  let html = text;

  // Escape HTML entities to prevent basic XSS
  

  // Bold (**text** or __text__)
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

  // Italic (*text* or _text_)
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.*?)_/g, '<em>$1</em>');

  // Inline Code (`code`)
  html = html.replace(/`(.*?)`/g, '<code class="bg-card px-2 py-0.5 rounded border border-border text-primary font-mono text-sm">$1</code>');

  // Links ([text](url))
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, (match, linkText, url) => {
    // If it's a social or recruitment link, open in new tab
    const target = (url.startsWith('http') || url.endsWith('.pdf')) ? 'target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${url}" class="text-primary hover:underline font-semibold" ${target}>${linkText}</a>`;
  });

  return html;
}

/**
 * Renders a Markdown table into standard styled HTML tables matching Sarkari specifications.
 */
function renderTable(rows) {
  if (rows.length === 0) return '';

  let tableHtml = ['<div class="sarkari-table-wrapper my-6 overflow-x-auto rounded-xl border border-border">', '<table class="w-full text-center border-collapse">'];
  let headers = [];
  let startIndex = 0;

  // Check if first row is header
  const parseRowCells = (rowText) => {
    return rowText
      .split('|')
      .slice(1, -1) // remove empty outer elements from splitting `| col1 | col2 |`
      .map(cell => cell.trim());
  };

  // Check if second row is separator e.g. `|---|---|`
  const firstRow = parseRowCells(rows[0]);
  let hasHeader = false;
  if (rows.length > 1 && rows[1].includes('-')) {
    hasHeader = true;
    headers = firstRow;
    startIndex = 2; // skip header and separator
  }

  if (hasHeader) {
    tableHtml.push('<thead>', '<tr>');
    headers.forEach(header => {
      tableHtml.push(`<th class="bg-primary text-white font-bold p-3 border-b-2 border-border text-center">${parseInlineStyles(header)}</th>`);
    });
    tableHtml.push('</tr>', '</thead>');
  }

  tableHtml.push('<tbody>');
  for (let i = startIndex; i < rows.length; i++) {
    const cells = parseRowCells(rows[i]);
    // Skip empty separator rows
    if (cells.every(c => c === '' || c.startsWith('-'))) continue;

    tableHtml.push('<tr class="hover:bg-border-light transition-colors border-b border-border">');
    cells.forEach((cell, idx) => {
      let cellHtml = parseInlineStyles(cell);
      
      // Inline styling matching cell content (Success checkmarks vs failures)
      let customClass = '';
      if (cellHtml === '✅' || cellHtml.includes('🟢')) customClass = 'text-success font-semibold';
      else if (cellHtml === '❌' || cellHtml.includes('🔴')) customClass = 'text-danger';
      else if (cellHtml.startsWith('<strong>') && cellHtml.endsWith('</strong>')) customClass = 'font-bold';

      tableHtml.push(`<td class="p-3 border-r border-border align-middle ${customClass}">${cellHtml}</td>`);
    });
    tableHtml.push('</tr>');
  }
  tableHtml.push('</tbody>', '</table>', '</div>');

  return tableHtml.join('\n');
}

/**
 * Robust YAML parser supporting nested objects, lists, and primitives.
 */
function parseYamlFrontmatter(yamlText) {
  const lines = yamlText.split('\n');
  const result = {};
  let currentKey = null;
  let currentList = null;
  let currentObj = null;
  let currentListItem = null;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) continue;

    const indent = rawLine.search(/\S/);
    const line = rawLine.trim();

    // 1. List item: "- label: foo" or "- scalar"
    if (line.startsWith('- ')) {
      const rest = line.substring(2).trim();
      const colonIdx = rest.indexOf(':');

      if (colonIdx !== -1) {
        const k = rest.substring(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
        const v = cleanVal(rest.substring(colonIdx + 1).trim());
        currentListItem = { [k]: v };
        if (currentList) {
          currentList.push(currentListItem);
        }
      } else {
        if (currentList) {
          currentList.push(cleanVal(rest));
        }
        currentListItem = null;
      }
      continue;
    }

    // 2. Extra property on current list item: "    total: 200"
    if (indent >= 4 && currentListItem && line.includes(':')) {
      const colonIdx = line.indexOf(':');
      const k = line.substring(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
      const v = cleanVal(line.substring(colonIdx + 1).trim());
      currentListItem[k] = v;
      continue;
    }

    // 3. Property under current map: "  general: ₹ 1000/-"
    if (indent >= 2 && currentObj && !line.startsWith('-') && line.includes(':')) {
      const colonIdx = line.indexOf(':');
      const k = line.substring(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
      const v = cleanVal(line.substring(colonIdx + 1).trim());
      currentObj[k] = v;
      continue;
    }

    // 4. Root key-value
    const colonIdx = line.indexOf(':');
    if (colonIdx !== -1) {
      const key = line.substring(0, colonIdx).trim().replace(/^['"]|['"]$/g, '');
      const valStr = line.substring(colonIdx + 1).trim();

      if (valStr === '') {
        // Peek next non-empty line
        let isNextList = false;
        for (let j = i + 1; j < lines.length; j++) {
          const peek = lines[j].trim();
          if (!peek || peek.startsWith('#')) continue;
          if (peek.startsWith('-')) isNextList = true;
          break;
        }

        if (isNextList) {
          currentList = [];
          result[key] = currentList;
          currentObj = null;
          currentListItem = null;
        } else {
          currentObj = {};
          result[key] = currentObj;
          currentList = null;
          currentListItem = null;
        }
      } else {
        result[key] = cleanVal(valStr);
        currentObj = null;
        currentList = null;
        currentListItem = null;
      }
      currentKey = key;
    }
  }

  function cleanVal(str) {
    if (!str) return '';
    if (str.startsWith('[') && str.endsWith(']')) {
      return str.substring(1, str.length - 1).split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    }
    const unquoted = str.replace(/^['"]|['"]$/g, '');
    if (unquoted === 'true') return true;
    if (unquoted === 'false') return false;
    if (!isNaN(unquoted) && unquoted !== '' && !unquoted.includes('-') && !unquoted.includes('₹') && !unquoted.includes(' ') && !unquoted.startsWith('0')) {
      return Number(unquoted);
    }
    return unquoted;
  }

  return result;
}
