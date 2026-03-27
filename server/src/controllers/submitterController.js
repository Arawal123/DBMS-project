import { submitterQueries } from '../queries/submitterQueries.js';
import { runQuery, withTransaction } from '../services/dbService.js';
import {
  ensureEmail,
  ensureEnum,
  normalizeStringArray,
  requireFields,
  sanitizeText,
} from '../utils/validators.js';

const SUBMITTER_TYPES = ['Public User', 'Internal Staff', 'Partner Organization'];

export async function listSubmitters(req, res) {
  const result = await runQuery({
    statement: submitterQueries.list,
    title: 'List Submitters',
    explanation: 'Shows all registered submitters and aggregates any phone numbers into one row.',
  });

  res.json({
    success: true,
    data: result.rows,
    sql: result.sql,
  });
}

export async function createSubmitter(req, res) {
  requireFields(req.body, ['firstName', 'lastName', 'email', 'submitterType']);

  const firstName = sanitizeText(req.body.firstName, 'firstName', { maxLength: 80 });
  const lastName = sanitizeText(req.body.lastName, 'lastName', { maxLength: 80 });
  const email = ensureEmail(req.body.email);
  const submitterType = ensureEnum(req.body.submitterType, SUBMITTER_TYPES, 'submitterType');
  const organization = sanitizeText(req.body.organization, 'organization', {
    maxLength: 120,
    allowEmpty: true,
  });
  const phones = normalizeStringArray(req.body.phones);

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const insertSubmitter = await runQuery({
      connection,
      statement: submitterQueries.insert,
      params: [firstName, lastName, email, submitterType, organization || null],
      title: 'Insert Submitter',
      explanation: 'Registers the submitter profile before any phone numbers are attached.',
    });

    queries.push(insertSubmitter.sql);
    const sequenceResult = await runQuery({
      connection,
      statement: submitterQueries.currentId,
      title: 'Read SUBMITTER_SEQ.CURRVAL',
      explanation: 'Captures the Oracle sequence value generated for the inserted submitter row.',
    });
    const submitterId = sequenceResult.rows[0].insertId;
    queries.push(sequenceResult.sql);

    for (const phone of phones) {
      const insertPhone = await runQuery({
        connection,
        statement: submitterQueries.insertPhone,
        params: [submitterId, phone],
        title: 'Attach Submitter Phone',
        explanation: 'Stores each phone number in the multivalued SUBMITTER_PHONE table.',
      });
      queries.push(insertPhone.sql);
    }

    return { submitterId, queries };
  });

  const fetchCreated = await runQuery({
    statement: submitterQueries.byId,
    params: [transactionResult.submitterId],
    title: 'Fetch Created Submitter',
    explanation: 'Reads back the newly created submitter for the frontend confirmation state.',
  });

  res.status(201).json({
    success: true,
    message: 'Submitter registered successfully.',
    data: fetchCreated.rows[0],
    queries: [...transactionResult.queries, fetchCreated.sql],
  });
}
