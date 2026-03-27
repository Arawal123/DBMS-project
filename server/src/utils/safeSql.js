import { createHttpError } from './validators.js';

const ALLOWED_ROOT_COMMANDS = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];
const BANNED_PATTERNS = [
  /\bDROP\b/i,
  /\bTRUNCATE\b/i,
  /\bALTER\b/i,
  /\bGRANT\b/i,
  /\bREVOKE\b/i,
  /\bSHUTDOWN\b/i,
  /\bCREATE\s+USER\b/i,
  /\bCREATE\s+DATABASE\b/i,
  /\bCREATE\s+TABLE\b/i,
  /\bCREATE\s+SEQUENCE\b/i,
  /\bCREATE\s+TRIGGER\b/i,
  /\bRENAME\b/i,
  /\bLOCK\b/i,
  /\bUNLOCK\b/i,
  /\bCALL\b/i,
  /\bOUTFILE\b/i,
  /\bINFILE\b/i,
  /\bSET\s+GLOBAL\b/i,
  /\bALTER\s+SYSTEM\b/i,
  /\bALTER\s+SESSION\b/i,
  /\bDROP\s+USER\b/i,
  /\bCREATE\s+PROCEDURE\b/i,
  /\bCREATE\s+FUNCTION\b/i,
  /\bBEGIN\b/i,
  /\bDECLARE\b/i,
  /\bINFORMATION_SCHEMA\b/i,
  /\bMYSQL\./i,
];

export function prepareSafeQuery(input) {
  const rawQuery = String(input || '').trim();

  if (!rawQuery) {
    throw createHttpError(400, 'Please enter a SQL query to execute.');
  }

  if (/--|\/\*|\*\/|#/i.test(rawQuery)) {
    throw createHttpError(400, 'Comments are not allowed in the SQL runner.');
  }

  const trimmed = rawQuery.replace(/;\s*$/, '').trim();

  if (trimmed.includes(';')) {
    throw createHttpError(400, 'Only one SQL statement can be executed at a time.');
  }

  const operationMatch = trimmed.match(/^([a-z]+)/i);
  const operation = operationMatch?.[1]?.toUpperCase();

  if (!operation || !ALLOWED_ROOT_COMMANDS.includes(operation)) {
    throw createHttpError(
      400,
      'The SQL runner only allows a single SELECT, INSERT, UPDATE, or DELETE statement.',
    );
  }

  const blockedPattern = BANNED_PATTERNS.find((pattern) => pattern.test(trimmed));
  if (blockedPattern) {
    throw createHttpError(
      400,
      'That statement uses a restricted SQL keyword for safety reasons in the course demo.',
    );
  }

  return {
    operation,
    statement: trimmed,
  };
}
