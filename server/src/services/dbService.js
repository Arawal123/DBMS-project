import oracledb from 'oracledb';
import getPool from '../config/db.js';

function normalizeScalar(value, seen = new WeakSet()) {
  if (value === null || value === undefined) {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === 'bigint') {
    return value.toString();
  }

  if (typeof value === 'object') {
    if (Buffer.isBuffer(value)) {
      return value.toString('utf8');
    }

    if (seen.has(value)) {
      return '[Circular]';
    }

    if (typeof value.toJSON === 'function') {
      try {
        return value.toJSON();
      } catch {
        return String(value);
      }
    }

    if (Array.isArray(value)) {
      seen.add(value);
      return value.map((item) => normalizeScalar(item, seen));
    }

    seen.add(value);
    const plain = {};

    for (const [key, nestedValue] of Object.entries(value)) {
      if (typeof nestedValue !== 'function') {
        plain[key] = normalizeScalar(nestedValue, seen);
      }
    }

    return plain;
  }

  return value;
}

function normalizeRows(rows = []) {
  return rows.map((row) => {
    const normalizedRow = {};
    const seen = new WeakSet();

    for (const [key, value] of Object.entries(row)) {
      normalizedRow[key] = normalizeScalar(value, seen);
    }

    return normalizedRow;
  });
}

export function buildSqlPayload({ title, statement, params = [], explanation = '' }) {
  return {
    title,
    statement: statement.trim(),
    params: params.map((param) => normalizeScalar(param, new WeakSet())),
    explanation,
  };
}

function isMutation(statement) {
  return /^(INSERT|UPDATE|DELETE|MERGE)/i.test(statement.trim());
}

export async function runQuery({
  statement,
  params = [],
  title,
  explanation = '',
  connection = null,
  options = {},
}) {
  const pool = connection ? null : await getPool();
  const activeConnection = connection || (await pool.getConnection());

  try {
    const result = await activeConnection.execute(statement, params, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: !connection && isMutation(statement),
      ...options,
    });

    const rows = normalizeRows(result.rows || []);

    return {
      rows,
      result,
      sql: buildSqlPayload({
        title,
        statement,
        params,
        explanation,
      }),
    };
  } finally {
    if (!connection) {
      await activeConnection.close();
    }
  }
}

export async function withTransaction(work) {
  const pool = await getPool();
  const connection = await pool.getConnection();

  try {
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.close();
  }
}

export function extractOutBind(result, bindName) {
  const value = result?.outBinds?.[bindName];
  return Array.isArray(value) ? value[0] : value ?? null;
}
