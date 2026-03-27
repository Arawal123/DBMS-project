const ORACLE_MESSAGES = {
  'ORA-00001': {
    statusCode: 409,
    message: 'A record with the same unique value already exists.',
  },
  'ORA-02291': {
    statusCode: 400,
    message: 'The request references a related record that does not exist.',
  },
  'ORA-02292': {
    statusCode: 409,
    message: 'This record is still referenced by other data and cannot be changed that way.',
  },
};

function serializeValue(value, seen = new WeakSet()) {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeValue(item, seen));
  }

  if (value instanceof Error) {
    return {
      message: value.message,
      code: value.code || null,
      errorNum: value.errorNum || null,
      offset: value.offset || null,
      isRecoverable: value.isRecoverable || null,
    };
  }

  if (typeof value === 'object') {
    if (seen.has(value)) {
      return '[Circular]';
    }

    seen.add(value);
    const entries = Object.entries(value).slice(0, 20);
    const plainObject = {};

    for (const [key, nestedValue] of entries) {
      plainObject[key] = serializeValue(nestedValue, seen);
    }

    seen.delete(value);
    return plainObject;
  }

  return String(value);
}

function safeDetails(details, error) {
  if (details !== undefined) {
    return serializeValue(details);
  }

  if (error?.code || error?.errorNum || error?.offset) {
    return serializeValue({
      code: error.code || null,
      errorNum: error.errorNum || null,
      offset: error.offset || null,
      isRecoverable: error.isRecoverable || null,
    });
  }

  return null;
}

export function errorHandler(error, req, res, next) {
  const oracleCode = error.code || (error.errorNum ? `ORA-${String(error.errorNum).padStart(5, '0')}` : null);
  const mappedOracleError = ORACLE_MESSAGES[oracleCode];
  const statusCode = error.statusCode || mappedOracleError?.statusCode || 500;
  const message =
    mappedOracleError?.message || error.message || 'The server could not process the request.';

  if (statusCode >= 500) {
    console.error('[server-error]', error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    code: oracleCode,
    details: safeDetails(error.details, error),
  });
}
