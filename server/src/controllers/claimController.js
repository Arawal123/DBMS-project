import { claimQueries, buildClaimSearchQuery } from '../queries/claimQueries.js';
import { runQuery, withTransaction } from '../services/dbService.js';
import {
  createHttpError,
  ensureDateTime,
  ensureEnum,
  ensurePositiveInteger,
  normalizeStringArray,
  requireFields,
  sanitizeText,
} from '../utils/validators.js';

const CLAIM_STATUSES = ['Submitted', 'Under Review', 'Needs Evidence', 'Verified', 'Rejected'];

function nestClaimDetail(header, evidenceRows, snippetRows, roundRows, voteRows) {
  const evidenceMap = new Map(
    evidenceRows.map((row) => [
      row.evidenceId,
      {
        ...row,
        snippets: [],
      },
    ]),
  );

  snippetRows.forEach((snippet) => {
    const parent = evidenceMap.get(snippet.evidenceId);
    if (parent) {
      parent.snippets.push(snippet);
    }
  });

  const roundMap = new Map(
    roundRows.map((row) => [
      row.roundId,
      {
        ...row,
        votes: [],
      },
    ]),
  );

  voteRows.forEach((vote) => {
    const parent = roundMap.get(vote.roundId);
    if (parent) {
      parent.votes.push(vote);
    }
  });

  return {
    ...header,
    tags: header.tags ? header.tags.split(', ').filter(Boolean) : [],
    evidence: Array.from(evidenceMap.values()),
    reviewRounds: Array.from(roundMap.values()),
  };
}

export async function listClaims(req, res) {
  const result = await runQuery({
    statement: claimQueries.list,
    title: 'List Claims',
    explanation: 'Builds the default claim explorer table with submitter, topic, tags, and evidence counts.',
  });

  res.json({
    success: true,
    data: result.rows,
    sql: result.sql,
  });
}

export async function createClaim(req, res) {
  requireFields(req.body, ['title', 'statementText', 'language', 'submitterId', 'topicId']);

  const title = sanitizeText(req.body.title, 'title', { maxLength: 180 });
  const statementText = sanitizeText(req.body.statementText, 'statementText', { maxLength: 5000 });
  const language = sanitizeText(req.body.language, 'language', { maxLength: 40 });
  const submitterId = ensurePositiveInteger(req.body.submitterId, 'submitterId');
  const topicId = ensurePositiveInteger(req.body.topicId, 'topicId');
  const status = ensureEnum(req.body.status || 'Submitted', CLAIM_STATUSES, 'status');
  const submitDate = ensureDateTime(req.body.submitDate, 'submitDate', true);
  const tags = normalizeStringArray(req.body.tags);

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const insertClaim = await runQuery({
      connection,
      statement: claimQueries.insert,
      params: [title, statementText, submitDate, language, status, submitterId, topicId],
      title: 'Create Claim',
      explanation: 'Inserts the core claim record with its submitter and topic foreign keys.',
    });

    queries.push(insertClaim.sql);
    const sequenceResult = await runQuery({
      connection,
      statement: claimQueries.currentClaimId,
      title: 'Read CLAIM_SEQ.CURRVAL',
      explanation: 'Captures the Oracle sequence value generated for the inserted claim row.',
    });
    queries.push(sequenceResult.sql);
    const claimId = sequenceResult.rows[0].insertId;

    for (const tag of tags) {
      const insertTag = await runQuery({
        connection,
        statement: claimQueries.insertTag,
        params: [claimId, tag],
        title: 'Attach Claim Tag',
        explanation: 'Adds a multivalued tag entry in the CLAIM_TAG bridge table.',
      });
      queries.push(insertTag.sql);
    }

    return { claimId, queries };
  });

  const createdClaim = await runQuery({
    statement: claimQueries.headerById,
    params: [transactionResult.claimId],
    title: 'Fetch Created Claim',
    explanation: 'Reads the new claim back with submitter, topic, tags, and verdict metadata.',
  });

  res.status(201).json({
    success: true,
    message: 'Claim created successfully.',
    data: createdClaim.rows[0],
    queries: [...transactionResult.queries, createdClaim.sql],
  });
}

export async function addClaimTags(req, res) {
  const claimId = ensurePositiveInteger(req.params.id, 'claimId');
  const tags = normalizeStringArray(req.body.tags);

  if (tags.length === 0) {
    throw createHttpError(400, 'Provide at least one tag to attach to the claim.');
  }

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    for (const tag of tags) {
      const insertTag = await runQuery({
        connection,
        statement: claimQueries.insertTag,
        params: [claimId, tag],
        title: 'Add Claim Tag',
        explanation: 'Stores each tag as its own row linked to the selected claim.',
      });
      queries.push(insertTag.sql);
    }

    return { queries };
  });

  const updatedClaim = await runQuery({
    statement: claimQueries.headerById,
    params: [claimId],
    title: 'Fetch Claim After Tag Update',
    explanation: 'Returns the claim with its refreshed tag collection after insertion.',
  });

  res.status(201).json({
    success: true,
    message: 'Tags added to the claim.',
    data: updatedClaim.rows[0],
    queries: [...transactionResult.queries, updatedClaim.sql],
  });
}

export async function getClaimById(req, res) {
  const claimId = ensurePositiveInteger(req.params.id, 'claimId');

  const [headerResult, evidenceResult, snippetsResult, roundsResult, votesResult] =
    await Promise.all([
      runQuery({
        statement: claimQueries.headerById,
        params: [claimId],
        title: 'Claim Header',
        explanation: 'Joins the claim with submitter, topic, tags, and any published verdict.',
      }),
      runQuery({
        statement: claimQueries.evidenceByClaim,
        params: [claimId],
        title: 'Claim Evidence',
        explanation: 'Retrieves all evidence items and their originating sources for the claim.',
      }),
      runQuery({
        statement: claimQueries.snippetsByClaim,
        params: [claimId],
        title: 'Evidence Snippets',
        explanation: 'Loads all granular evidence snippets linked through the claim evidence set.',
      }),
      runQuery({
        statement: claimQueries.reviewRoundsByClaim,
        params: [claimId],
        title: 'Review Rounds',
        explanation: 'Lists every review round created for the claim in lifecycle order.',
      }),
      runQuery({
        statement: claimQueries.votesByClaim,
        params: [claimId],
        title: 'Review Votes',
        explanation: 'Joins reviewer identities to the votes cast across each review round.',
      }),
    ]);

  if (headerResult.rows.length === 0) {
    throw createHttpError(404, 'Claim not found.');
  }

  res.json({
    success: true,
    data: nestClaimDetail(
      headerResult.rows[0],
      evidenceResult.rows,
      snippetsResult.rows,
      roundsResult.rows,
      votesResult.rows,
    ),
    queries: [
      headerResult.sql,
      evidenceResult.sql,
      snippetsResult.sql,
      roundsResult.sql,
      votesResult.sql,
    ],
  });
}

export async function searchClaims(req, res) {
  const filters = {
    topicId: req.query.topicId ? ensurePositiveInteger(req.query.topicId, 'topicId') : undefined,
    tag: req.query.tag ? sanitizeText(req.query.tag, 'tag', { maxLength: 60 }) : undefined,
    status: req.query.status
      ? ensureEnum(req.query.status, CLAIM_STATUSES, 'status')
      : undefined,
    startDate: req.query.startDate || undefined,
    endDate: req.query.endDate || undefined,
  };

  const searchQuery = buildClaimSearchQuery(filters);
  const result = await runQuery({
    statement: searchQuery.statement,
    params: searchQuery.params,
    title: 'Search Claims',
    explanation: 'Applies topic, tag, status, and date filters using joins and EXISTS-based search logic.',
  });

  res.json({
    success: true,
    data: result.rows,
    sql: result.sql,
  });
}
