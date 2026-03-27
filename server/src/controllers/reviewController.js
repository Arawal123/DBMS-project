import { reviewQueries } from '../queries/reviewQueries.js';
import { runQuery, withTransaction } from '../services/dbService.js';
import {
  createHttpError,
  ensureDateTime,
  ensureEnum,
  ensurePositiveInteger,
  ensureScore,
  requireFields,
  sanitizeText,
} from '../utils/validators.js';

const ROUND_STATUSES = ['Open', 'Closed'];
const VOTE_LABELS = ['True', 'False', 'Misleading', 'Unverifiable', 'Partly True'];

function mapVerdictToClaimStatus(verdictLabel) {
  if (verdictLabel === 'True' || verdictLabel === 'Partly True') {
    return 'Verified';
  }

  if (verdictLabel === 'Unverifiable') {
    return 'Needs Evidence';
  }

  return 'Rejected';
}

export async function listReviewRounds(req, res) {
  const result = await runQuery({
    statement: reviewQueries.listRounds,
    title: 'List Review Rounds',
    explanation: 'Combines review rounds with claim titles and vote counts for workflow monitoring.',
  });

  res.json({
    success: true,
    data: result.rows,
    sql: result.sql,
  });
}

export async function createReviewRound(req, res) {
  requireFields(req.body, ['claimId']);

  const claimId = ensurePositiveInteger(req.body.claimId, 'claimId');
  const roundStatus = ensureEnum(req.body.roundStatus || 'Open', ROUND_STATUSES, 'roundStatus');
  const roundNotes = sanitizeText(req.body.roundNotes, 'roundNotes', {
    maxLength: 1200,
    allowEmpty: true,
  });
  const createdDate = ensureDateTime(req.body.createdDate, 'createdDate', true);

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const nextRound = await runQuery({
      connection,
      statement: reviewQueries.nextRoundNumber,
      params: [claimId],
      title: 'Compute Next Review Round',
      explanation: 'Determines the next round number within the selected claim workflow.',
    });

    queries.push(nextRound.sql);
    const roundNumber = nextRound.rows[0].nextRoundNumber;

    const insertRound = await runQuery({
      connection,
      statement: reviewQueries.insertRound,
      params: [claimId, roundNumber, createdDate, roundStatus, roundNotes || null],
      title: 'Create Review Round',
      explanation: 'Opens a new review round linked to the claim with a sequential round number.',
    });

    queries.push(insertRound.sql);
    const currentRoundId = await runQuery({
      connection,
      statement: reviewQueries.currentRoundId,
      title: 'Read REVIEW_ROUND_SEQ.CURRVAL',
      explanation: 'Captures the Oracle sequence value generated for the inserted review round.',
    });
    queries.push(currentRoundId.sql);
    const roundId = currentRoundId.rows[0].insertId;

    const updateClaim = await runQuery({
      connection,
      statement: reviewQueries.updateClaimToUnderReview,
      params: [claimId],
      title: 'Promote Claim To Under Review',
      explanation: 'Moves the claim lifecycle status into Under Review when a round is opened.',
    });

    queries.push(updateClaim.sql);

    return { roundId, queries };
  });

  const created = await runQuery({
    statement: reviewQueries.roundById,
    params: [transactionResult.roundId],
    title: 'Fetch Created Review Round',
    explanation: 'Reads the new review round back for the frontend confirmation view.',
  });

  res.status(201).json({
    success: true,
    message: 'Review round created successfully.',
    data: created.rows[0],
    queries: [...transactionResult.queries, created.sql],
  });
}

export async function castReviewVote(req, res) {
  requireFields(req.body, ['roundId', 'reviewerId', 'voteLabel', 'voteComment', 'confidenceScore']);

  const roundId = ensurePositiveInteger(req.body.roundId, 'roundId');
  const reviewerId = ensurePositiveInteger(req.body.reviewerId, 'reviewerId');
  const voteLabel = ensureEnum(req.body.voteLabel, VOTE_LABELS, 'voteLabel');
  const voteComment = sanitizeText(req.body.voteComment, 'voteComment', { maxLength: 2000 });
  const voteTime = ensureDateTime(req.body.voteTime, 'voteTime', true);
  const confidenceScore = ensureScore(req.body.confidenceScore, 'confidenceScore');

  const roundStatus = await runQuery({
    statement: reviewQueries.roundStatusById,
    params: [roundId],
    title: 'Validate Review Round Status',
    explanation: 'Checks whether the selected review round is still open before a vote is inserted.',
  });

  if (roundStatus.rows.length === 0) {
    throw createHttpError(404, 'Review round not found.');
  }

  if (roundStatus.rows[0].roundStatus !== 'Open') {
    throw createHttpError(400, 'Votes can only be cast in an open review round.');
  }

  const inserted = await runQuery({
    statement: reviewQueries.insertVote,
    params: [roundId, reviewerId, voteLabel, voteComment, voteTime, confidenceScore],
    title: 'Cast Review Vote',
    explanation: 'Stores exactly one reviewer vote for the selected review round.',
  });

  const created = await runQuery({
    statement: reviewQueries.voteByRoundAndReviewer,
    params: [roundId, reviewerId],
    title: 'Fetch Review Vote',
    explanation: 'Returns the newly recorded vote so the table can refresh in-place.',
  });

  res.status(201).json({
    success: true,
    message: 'Review vote recorded successfully.',
    data: created.rows[0],
    queries: [roundStatus.sql, inserted.sql, created.sql],
  });
}

export async function publishFinalVerdict(req, res) {
  requireFields(req.body, ['claimId', 'verdictLabel', 'rationaleSummary', 'finalConfidence']);

  const claimId = ensurePositiveInteger(req.body.claimId, 'claimId');
  const verdictLabel = ensureEnum(req.body.verdictLabel, VOTE_LABELS, 'verdictLabel');
  const rationaleSummary = sanitizeText(req.body.rationaleSummary, 'rationaleSummary', {
    maxLength: 2500,
  });
  const finalConfidence = ensureScore(req.body.finalConfidence, 'finalConfidence');
  const publishedDate = ensureDateTime(req.body.publishedDate, 'publishedDate', true);
  const publishedBy = req.body.publishedBy
    ? ensurePositiveInteger(req.body.publishedBy, 'publishedBy')
    : null;

  const roundsCount = await runQuery({
    statement: reviewQueries.countRoundsForClaim,
    params: [claimId],
    title: 'Validate Review Round Count',
    explanation: 'Ensures at least one review round exists before a final verdict is published.',
  });

  if ((roundsCount.rows[0]?.totalRounds || 0) < 1) {
    throw createHttpError(400, 'At least one review round is required before publishing a verdict.');
  }

  const finalStatus = mapVerdictToClaimStatus(verdictLabel);

  const transactionResult = await withTransaction(async (connection) => {
    const queries = [];

    const insertVerdict = await runQuery({
      connection,
      statement: reviewQueries.insertVerdict,
      params: [claimId, verdictLabel, rationaleSummary, publishedDate, finalConfidence, publishedBy],
      title: 'Publish Final Verdict',
      explanation: 'Creates the one-to-one FINAL_VERDICT record linked to the reviewed claim.',
    });

    queries.push(insertVerdict.sql);

    const closeRounds = await runQuery({
      connection,
      statement: reviewQueries.closeOpenRoundsForClaim,
      params: [claimId],
      title: 'Close Open Review Rounds',
      explanation: 'Closes any open rounds once the editorial verdict has been published.',
    });

    queries.push(closeRounds.sql);

    const updateClaimStatus = await runQuery({
      connection,
      statement: reviewQueries.updateClaimStatus,
      params: [finalStatus, claimId],
      title: 'Update Claim Status',
      explanation: 'Aligns the broader claim status with the published verdict outcome.',
    });

    queries.push(updateClaimStatus.sql);
    return { queries };
  });

  const verdict = await runQuery({
    statement: reviewQueries.verdictByClaim,
    params: [claimId],
    title: 'Fetch Final Verdict',
    explanation: 'Returns the published verdict record with the editor identity for the UI.',
  });

  res.status(201).json({
    success: true,
    message: 'Final verdict published successfully.',
    data: verdict.rows[0],
    queries: [roundsCount.sql, ...transactionResult.queries, verdict.sql],
  });
}
