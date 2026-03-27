const KEYWORD_REGEX =
  /\b(SELECT|FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|FULL JOIN|JOIN|ON|ORDER BY|GROUP BY|FETCH FIRST|WITHIN GROUP|LISTAGG|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|DELETE|INSERT|INTO|AND|OR|CASE|WHEN|THEN|ELSE|END|EXISTS|AS|COUNT|DISTINCT|TRUNC|TO_DATE|TO_CHAR|DUAL|LEFT|RIGHT|INNER|OUTER|DESC|ASC|HAVING|UNION|ALL|NULL|IS|NOT|IN|LIKE|BETWEEN)\b/gi;

const FUNCTION_REGEX = /\b(COUNT|LISTAGG|TRUNC|TO_DATE|TO_CHAR|SUM|AVG|MIN|MAX|NVL|COALESCE|SYSDATE)\b/gi;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatSql(statement = '') {
  return String(statement)
    .replace(/\s+/g, ' ')
    .replace(
      /\b(SELECT|FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|JOIN|ORDER BY|GROUP BY|FETCH FIRST|WITHIN GROUP|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM)\b/gi,
      '\n$1',
    )
    .trim();
}

export function highlightSql(statement = '') {
  const tokens = [];

  let highlighted = escapeHtml(formatSql(statement))
    .replace(/'([^']*)'/g, (match) => {
      const token = `@@SQL_TOKEN_${tokens.length}@@`;
      tokens.push(`<span class="sql-string">${match}</span>`);
      return token;
    })
    .replace(/([:][$]?\d+|:\d+)/g, (match) => {
      const token = `@@SQL_TOKEN_${tokens.length}@@`;
      tokens.push(`<span class="sql-param">${match}</span>`);
      return token;
    })
    .replace(/\b\d+(?:\.\d+)?\b/g, (match) => {
      const token = `@@SQL_TOKEN_${tokens.length}@@`;
      tokens.push(`<span class="sql-number">${match}</span>`);
      return token;
    })
    .replace(
      /\b(FROM|JOIN|INTO|UPDATE|DELETE FROM)\s+([A-Za-z_][A-Za-z0-9_$]*)\b/gi,
      (match, keyword, entity) => `${keyword} <span class="sql-entity">${entity}</span>`,
    )
    .replace(/\b([A-Za-z_][A-Za-z0-9_$]*)\s*\.\s*([A-Za-z_][A-Za-z0-9_$]*)\b/g, (_match, alias, column) => {
      return `<span class="sql-alias">${alias}</span><span class="sql-punctuation">.</span><span class="sql-column">${column}</span>`;
    })
    .replace(FUNCTION_REGEX, '<span class="sql-function">$1</span>')
    .replace(KEYWORD_REGEX, '<span class="sql-keyword">$1</span>')
    .replace(/([(),;])/g, '<span class="sql-punctuation">$1</span>')
    .replace(/(<>|!=|>=|<=|=|<|>)/g, '<span class="sql-operator">$1</span>');

  return highlighted.replace(/@@SQL_TOKEN_(\d+)@@/g, (_match, index) => tokens[Number(index)] || '');
}

export function normalizeQueries(input) {
  if (!input) {
    return [];
  }

  if (Array.isArray(input)) {
    return input;
  }

  if (input.queries) {
    return input.queries;
  }

  if (input.sql) {
    return [input.sql];
  }

  return [input];
}

export function parseCommaSeparated(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
