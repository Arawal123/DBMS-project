export function createHttpError(statusCode, message, details) {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (details) {
    error.details = details;
  }
  return error;
}

export function requireFields(payload, fieldNames) {
  const missing = fieldNames.filter((field) => {
    const value = payload[field];
    return value === undefined || value === null || value === '';
  });

  if (missing.length > 0) {
    throw createHttpError(400, `Missing required field(s): ${missing.join(', ')}`);
  }
}

export function ensurePositiveInteger(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw createHttpError(400, `${fieldName} must be a positive integer.`);
  }
  return parsed;
}

export function ensureEmail(value, fieldName = 'email') {
  const email = String(value || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw createHttpError(400, `Please provide a valid ${fieldName}.`);
  }

  return email;
}

export function ensureEnum(value, allowed, fieldName) {
  if (!allowed.includes(value)) {
    throw createHttpError(400, `${fieldName} must be one of: ${allowed.join(', ')}`);
  }
  return value;
}

export function sanitizeText(value, fieldName, { maxLength = 5000, allowEmpty = false } = {}) {
  const text = String(value ?? '').trim();

  if (!allowEmpty && !text) {
    throw createHttpError(400, `${fieldName} cannot be empty.`);
  }

  if (text.length > maxLength) {
    throw createHttpError(400, `${fieldName} is too long.`);
  }

  return text;
}

export function normalizeStringArray(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
  }

  if (typeof value === 'string') {
    return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))];
  }

  return [];
}

export function ensureDateTime(value, fieldName, fallbackToNow = false) {
  if (!value && fallbackToNow) {
    return new Date();
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw createHttpError(400, `${fieldName} must be a valid date.`);
  }
  return date;
}

export function ensureScore(value, fieldName, { min = 0, max = 100 } = {}) {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < min || parsed > max) {
    throw createHttpError(400, `${fieldName} must be between ${min} and ${max}.`);
  }
  return parsed;
}
