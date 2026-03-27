import { evidenceQueries } from '../queries/evidenceQueries.js';
import { runQuery, withTransaction } from '../services/dbService.js';
import {
  ensureDateTime,
  ensureEnum,
  ensurePositiveInteger,
  ensureScore,
  requireFields,
  sanitizeText,
} from '../utils/validators.js';

const SOURCE_TYPES = [
  'News Site',
  'Research Paper',
  'Social Post',
  'Government Site',
  'Fact-Check Portal',
  'Video Channel',
];

const EVIDENCE_TYPES = ['URL', 'PDF', 'Image', 'Video', 'Dataset', 'Transcript'];

export async function listSources(req, res) {
  const result = await runQuery({
    statement: evidenceQueries.listSources,
    title: 'List Sources',
    explanation: 'Retrieves every source with its type, publisher, and trust rating metadata.',
  });

  res.json({
    success: true,
    data: result.rows,
    sql: result.sql,
  });
}

export async function createSource(req, res) {
  requireFields(req.body, ['sourceName', 'sourceType', 'trustRating']);

  const sourceName = sanitizeText(req.body.sourceName, 'sourceName', { maxLength: 180 });
  const sourceType = ensureEnum(req.body.sourceType, SOURCE_TYPES, 'sourceType');
  const sourceUrl = sanitizeText(req.body.sourceUrl, 'sourceUrl', {
    maxLength: 500,
    allowEmpty: true,
  });
  const publisher = sanitizeText(req.body.publisher, 'publisher', {
    maxLength: 160,
    allowEmpty: true,
  });
  const trustRating = ensureScore(req.body.trustRating, 'trustRating', { min: 1, max: 5 });

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const inserted = await runQuery({
      connection,
      statement: evidenceQueries.insertSource,
      params: [sourceName, sourceType, sourceUrl || null, publisher || null, trustRating],
      title: 'Create Source',
      explanation: 'Stores a new source so evidence can reference it through a foreign key.',
    });
    queries.push(inserted.sql);

    const currentId = await runQuery({
      connection,
      statement: evidenceQueries.currentSourceId,
      title: 'Read SOURCE_SEQ.CURRVAL',
      explanation: 'Captures the Oracle sequence value generated for the inserted source row.',
    });
    queries.push(currentId.sql);

    return {
      sourceId: currentId.rows[0].insertId,
      queries,
    };
  });

  const created = await runQuery({
    statement: evidenceQueries.sourceById,
    params: [transactionResult.sourceId],
    title: 'Fetch Created Source',
    explanation: 'Loads the newly added source row for the success state on the frontend.',
  });

  res.status(201).json({
    success: true,
    message: 'Source added successfully.',
    data: created.rows[0],
    queries: [...transactionResult.queries, created.sql],
  });
}

export async function listEvidence(req, res) {
  const result = await runQuery({
    statement: evidenceQueries.listEvidence,
    title: 'List Evidence',
    explanation: 'Joins evidence rows back to claims and sources while counting stored snippets.',
  });

  res.json({
    success: true,
    data: result.rows,
    sql: result.sql,
  });
}

export async function createEvidence(req, res) {
  requireFields(req.body, ['claimId', 'sourceId', 'evidenceType', 'evidenceUrl', 'summary']);

  const claimId = ensurePositiveInteger(req.body.claimId, 'claimId');
  const sourceId = ensurePositiveInteger(req.body.sourceId, 'sourceId');
  const evidenceType = ensureEnum(req.body.evidenceType, EVIDENCE_TYPES, 'evidenceType');
  const evidenceUrl = sanitizeText(req.body.evidenceUrl, 'evidenceUrl', { maxLength: 500 });
  const summary = sanitizeText(req.body.summary, 'summary', { maxLength: 1500 });
  const collectedDate = ensureDateTime(req.body.collectedDate, 'collectedDate', true);

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const inserted = await runQuery({
      connection,
      statement: evidenceQueries.insertEvidence,
      params: [claimId, sourceId, evidenceType, evidenceUrl, summary, collectedDate],
      title: 'Create Evidence',
      explanation: 'Links evidence to both a claim and a source so the provenance trail is explicit.',
    });
    queries.push(inserted.sql);

    const currentId = await runQuery({
      connection,
      statement: evidenceQueries.currentEvidenceId,
      title: 'Read EVIDENCE_SEQ.CURRVAL',
      explanation: 'Captures the Oracle sequence value generated for the inserted evidence row.',
    });
    queries.push(currentId.sql);

    return {
      evidenceId: currentId.rows[0].insertId,
      queries,
    };
  });

  const created = await runQuery({
    statement: evidenceQueries.evidenceById,
    params: [transactionResult.evidenceId],
    title: 'Fetch Created Evidence',
    explanation: 'Returns the evidence row with claim and source labels for immediate UI refresh.',
  });

  res.status(201).json({
    success: true,
    message: 'Evidence added successfully.',
    data: created.rows[0],
    queries: [...transactionResult.queries, created.sql],
  });
}

export async function createEvidenceSnippet(req, res) {
  requireFields(req.body, ['evidenceId', 'snippetText']);

  const evidenceId = ensurePositiveInteger(req.body.evidenceId, 'evidenceId');
  const snippetText = sanitizeText(req.body.snippetText, 'snippetText', { maxLength: 2500 });
  const anchorReference = sanitizeText(req.body.anchorReference, 'anchorReference', {
    maxLength: 120,
    allowEmpty: true,
  });

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const nextSnippet = await runQuery({
      connection,
      statement: evidenceQueries.nextSnippetNumber,
      params: [evidenceId],
      title: 'Compute Next Snippet Number',
      explanation: 'Finds the next snippet sequence value within the selected evidence record.',
    });

    queries.push(nextSnippet.sql);
    const snippetNo = nextSnippet.rows[0].nextSnippetNumber;

    const insertSnippet = await runQuery({
      connection,
      statement: evidenceQueries.insertSnippet,
      params: [evidenceId, snippetNo, snippetText, anchorReference || null],
      title: 'Create Evidence Snippet',
      explanation: 'Stores the quoted passage in the weak EVIDENCE_SNIPPET table.',
    });

    queries.push(insertSnippet.sql);
    return { snippetNo, queries };
  });

  const snippets = await runQuery({
    statement: evidenceQueries.snippetsByEvidence,
    params: [evidenceId],
    title: 'Fetch Evidence Snippets',
    explanation: 'Reads back the snippet list so the latest addition can be displayed immediately.',
  });

  const createdSnippet = snippets.rows.find(
    (row) => row.snippetNo === transactionResult.snippetNo,
  );

  res.status(201).json({
    success: true,
    message: 'Evidence snippet added successfully.',
    data: createdSnippet,
    queries: [...transactionResult.queries, snippets.sql],
  });
}
