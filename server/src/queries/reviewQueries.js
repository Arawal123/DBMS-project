export const reviewQueries = {
  listReviewers: `
    SELECT
      reviewer_id AS "reviewerId",
      first_name AS "firstName",
      last_name AS "lastName",
      first_name || ' ' || last_name AS "reviewerName",
      expertise_area AS "expertiseArea",
      email AS "email",
      reviewer_role AS "reviewerRole"
    FROM REVIEWER
    ORDER BY reviewer_role DESC, first_name ASC, last_name ASC
  `,
  listRounds: `
    SELECT
      rr.round_id AS "roundId",
      rr.claim_id AS "claimId",
      c.title AS "claimTitle",
      rr.round_number AS "roundNumber",
      rr.round_status AS "roundStatus",
      rr.round_notes AS "roundNotes",
      TO_CHAR(rr.created_date, 'YYYY-MM-DD HH24:MI') AS "createdDate",
      (
        SELECT ROUND(AVG(rv.confidence_score), 2)
        FROM REVIEW_VOTE rv
        WHERE rv.round_id = rr.round_id
      ) AS "roundConfidence",
      (
        SELECT COUNT(*)
        FROM REVIEW_VOTE rv
        WHERE rv.round_id = rr.round_id
      ) AS "voteCount"
    FROM REVIEW_ROUND rr
    INNER JOIN CLAIM c ON c.claim_id = rr.claim_id
    ORDER BY rr.created_date DESC
  `,
  nextRoundNumber: `
    SELECT NVL(MAX(round_number), 0) + 1 AS "nextRoundNumber"
    FROM REVIEW_ROUND
    WHERE claim_id = :1
  `,
  insertRound: `
    INSERT INTO REVIEW_ROUND (
      claim_id,
      round_number,
      created_date,
      round_status,
      round_notes
    )
    VALUES (:1, :2, :3, :4, :5)
  `,
  currentRoundId: `
    SELECT REVIEW_ROUND_SEQ.CURRVAL AS "insertId"
    FROM dual
  `,
  roundById: `
    SELECT
      round_id AS "roundId",
      claim_id AS "claimId",
      round_number AS "roundNumber",
      round_status AS "roundStatus",
      round_notes AS "roundNotes",
      TO_CHAR(created_date, 'YYYY-MM-DD HH24:MI') AS "createdDate",
      (
        SELECT ROUND(AVG(rv.confidence_score), 2)
        FROM REVIEW_VOTE rv
        WHERE rv.round_id = REVIEW_ROUND.round_id
      ) AS "roundConfidence"
    FROM REVIEW_ROUND
    WHERE round_id = :1
  `,
  updateClaimToUnderReview: `
    UPDATE CLAIM
    SET status = 'Under Review'
    WHERE claim_id = :1
      AND status IN ('Submitted', 'Needs Evidence')
  `,
  insertVote: `
    INSERT INTO REVIEW_VOTE (
      round_id,
      reviewer_id,
      vote_label,
      vote_comment,
      vote_time,
      confidence_score
    )
    VALUES (:1, :2, :3, :4, :5, :6)
  `,
  roundStatusById: `
    SELECT
      round_id AS "roundId",
      claim_id AS "claimId",
      round_status AS "roundStatus"
    FROM REVIEW_ROUND
    WHERE round_id = :1
  `,
  voteByRoundAndReviewer: `
    SELECT
      round_id AS "roundId",
      reviewer_id AS "reviewerId",
      vote_label AS "voteLabel",
      vote_comment AS "voteComment",
      TO_CHAR(vote_time, 'YYYY-MM-DD HH24:MI') AS "voteTime",
      confidence_score AS "confidenceScore"
    FROM REVIEW_VOTE
    WHERE round_id = :1
      AND reviewer_id = :2
  `,
  countRoundsForClaim: `
    SELECT COUNT(*) AS "totalRounds"
    FROM REVIEW_ROUND
    WHERE claim_id = :1
  `,
  insertVerdict: `
    INSERT INTO FINAL_VERDICT (
      claim_id,
      verdict_label,
      rationale_summary,
      published_date,
      final_confidence,
      published_by
    )
    VALUES (:1, :2, :3, :4, :5, :6)
  `,
  verdictByClaim: `
    SELECT
      fv.verdict_id AS "verdictId",
      fv.claim_id AS "claimId",
      fv.verdict_label AS "verdictLabel",
      fv.rationale_summary AS "rationaleSummary",
      TO_CHAR(fv.published_date, 'YYYY-MM-DD HH24:MI') AS "publishedDate",
      fv.final_confidence AS "finalConfidence",
      r.first_name || ' ' || r.last_name AS "publishedByName"
    FROM FINAL_VERDICT fv
    LEFT JOIN REVIEWER r ON r.reviewer_id = fv.published_by
    WHERE fv.claim_id = :1
  `,
  closeOpenRoundsForClaim: `
    UPDATE REVIEW_ROUND
    SET round_status = 'Closed'
    WHERE claim_id = :1
      AND round_status = 'Open'
  `,
  updateClaimStatus: `
    UPDATE CLAIM
    SET status = :1
    WHERE claim_id = :2
  `,
};
