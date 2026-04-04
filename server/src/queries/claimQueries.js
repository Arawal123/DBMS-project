export const claimQueries = {
  list: `
    SELECT
      c.claim_id AS "claimId",
      c.title AS "title",
      TO_CHAR(c.submit_date, 'YYYY-MM-DD HH24:MI') AS "submitDate",
      TRUNC(SYSDATE) - TRUNC(c.submit_date) AS "daysOpen",
      c.language AS "language",
      c.status AS "status",
      tc.topic_name AS "topicName",
      s.first_name || ' ' || s.last_name AS "submitterName",
      (
        SELECT LISTAGG(tag_value, ', ') WITHIN GROUP (ORDER BY tag_value)
        FROM (
          SELECT DISTINCT ct.tag_value AS tag_value
          FROM CLAIM_TAG ct
          WHERE ct.claim_id = c.claim_id
        )
      ) AS "tags",
      (
        SELECT COUNT(*)
        FROM EVIDENCE e
        WHERE e.claim_id = c.claim_id
      ) AS "evidenceCount"
    FROM CLAIM c
    INNER JOIN TOPIC_CATEGORY tc ON tc.topic_id = c.topic_id
    INNER JOIN SUBMITTER s ON s.submitter_id = c.submitter_id
    ORDER BY c.submit_date DESC
  `,
  insert: `
    INSERT INTO CLAIM (
      title,
      statement_text,
      submit_date,
      language,
      status,
      submitter_id,
      topic_id
    )
    VALUES (:1, :2, :3, :4, :5, :6, :7)
  `,
  currentClaimId: `
    SELECT CLAIM_SEQ.CURRVAL AS "insertId"
    FROM dual
  `,
  insertTag: `
    INSERT INTO CLAIM_TAG (
      claim_id,
      tag_value
    )
    VALUES (:1, :2)
  `,
  headerById: `
    SELECT
      c.claim_id AS "claimId",
      c.title AS "title",
      c.statement_text AS "statementText",
      TO_CHAR(c.submit_date, 'YYYY-MM-DD HH24:MI') AS "submitDate",
      TRUNC(SYSDATE) - TRUNC(c.submit_date) AS "daysOpen",
      c.language AS "language",
      c.status AS "status",
      c.submitter_id AS "submitterId",
      c.topic_id AS "topicId",
      tc.topic_name AS "topicName",
      tc.description AS "topicDescription",
      s.first_name || ' ' || s.last_name AS "submitterName",
      s.email AS "submitterEmail",
      s.submitter_type AS "submitterType",
      (
        SELECT LISTAGG(tag_value, ', ') WITHIN GROUP (ORDER BY tag_value)
        FROM (
          SELECT DISTINCT ct.tag_value AS tag_value
          FROM CLAIM_TAG ct
          WHERE ct.claim_id = c.claim_id
        )
      ) AS "tags",
      fv.verdict_id AS "verdictId",
      fv.verdict_label AS "verdictLabel",
      fv.rationale_summary AS "rationaleSummary",
      TO_CHAR(fv.published_date, 'YYYY-MM-DD HH24:MI') AS "publishedDate",
      fv.final_confidence AS "finalConfidence",
      CASE
        WHEN rv.reviewer_id IS NOT NULL THEN rv.first_name || ' ' || rv.last_name
        ELSE NULL
      END AS "publishedByName"
    FROM CLAIM c
    INNER JOIN TOPIC_CATEGORY tc ON tc.topic_id = c.topic_id
    INNER JOIN SUBMITTER s ON s.submitter_id = c.submitter_id
    LEFT JOIN FINAL_VERDICT fv ON fv.claim_id = c.claim_id
    LEFT JOIN REVIEWER rv ON rv.reviewer_id = fv.published_by
    WHERE c.claim_id = :1
  `,
  evidenceByClaim: `
    SELECT
      e.evidence_id AS "evidenceId",
      e.evidence_type AS "evidenceType",
      e.evidence_url AS "evidenceUrl",
      e.summary AS "summary",
      TO_CHAR(e.collected_date, 'YYYY-MM-DD HH24:MI') AS "collectedDate",
      src.source_id AS "sourceId",
      src.source_name AS "sourceName",
      src.source_type AS "sourceType",
      src.source_url AS "sourceUrl",
      src.trust_rating AS "trustRating"
    FROM EVIDENCE e
    INNER JOIN SOURCE src ON src.source_id = e.source_id
    WHERE e.claim_id = :1
    ORDER BY e.collected_date DESC, e.evidence_id DESC
  `,
  snippetsByClaim: `
    SELECT
      e.claim_id AS "claimId",
      es.evidence_id AS "evidenceId",
      es.snippet_no AS "snippetNo",
      es.snippet_text AS "snippetText",
      es.anchor_reference AS "anchorReference"
    FROM EVIDENCE_SNIPPET es
    INNER JOIN EVIDENCE e ON e.evidence_id = es.evidence_id
    WHERE e.claim_id = :1
    ORDER BY es.evidence_id ASC, es.snippet_no ASC
  `,
  reviewRoundsByClaim: `
    SELECT
      rr.round_id AS "roundId",
      rr.claim_id AS "claimId",
      rr.round_number AS "roundNumber",
      TO_CHAR(rr.created_date, 'YYYY-MM-DD HH24:MI') AS "createdDate",
      rr.round_status AS "roundStatus",
      rr.round_notes AS "roundNotes",
      (
        SELECT ROUND(AVG(rv.confidence_score), 2)
        FROM REVIEW_VOTE rv
        WHERE rv.round_id = rr.round_id
      ) AS "roundConfidence"
    FROM REVIEW_ROUND rr
    WHERE rr.claim_id = :1
    ORDER BY rr.round_number ASC
  `,
  votesByClaim: `
    SELECT
      rr.round_id AS "roundId",
      rv.reviewer_id AS "reviewerId",
      r.first_name || ' ' || r.last_name AS "reviewerName",
      r.expertise_area AS "expertiseArea",
      rv.vote_label AS "voteLabel",
      rv.vote_comment AS "voteComment",
      TO_CHAR(rv.vote_time, 'YYYY-MM-DD HH24:MI') AS "voteTime",
      rv.confidence_score AS "confidenceScore"
    FROM REVIEW_VOTE rv
    INNER JOIN REVIEW_ROUND rr ON rr.round_id = rv.round_id
    INNER JOIN REVIEWER r ON r.reviewer_id = rv.reviewer_id
    WHERE rr.claim_id = :1
    ORDER BY rr.round_number ASC, rv.vote_time ASC
  `,
};

export function buildClaimSearchQuery(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.topicId) {
    params.push(Number(filters.topicId));
    conditions.push(`c.topic_id = :${params.length}`);
  }

  if (filters.tag) {
    params.push(filters.tag);
    conditions.push(`
      EXISTS (
        SELECT 1
        FROM CLAIM_TAG ct_filter
        WHERE ct_filter.claim_id = c.claim_id
          AND ct_filter.tag_value = :${params.length}
      )
    `);
  }

  if (filters.status) {
    params.push(filters.status);
    conditions.push(`c.status = :${params.length}`);
  }

  if (filters.startDate) {
    params.push(filters.startDate);
    conditions.push(`TRUNC(c.submit_date) >= TO_DATE(:${params.length}, 'YYYY-MM-DD')`);
  }

  if (filters.endDate) {
    params.push(filters.endDate);
    conditions.push(`TRUNC(c.submit_date) <= TO_DATE(:${params.length}, 'YYYY-MM-DD')`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return {
    statement: `
      SELECT
        c.claim_id AS "claimId",
        c.title AS "title",
        TO_CHAR(c.submit_date, 'YYYY-MM-DD HH24:MI') AS "submitDate",
        TRUNC(SYSDATE) - TRUNC(c.submit_date) AS "daysOpen",
        c.language AS "language",
        c.status AS "status",
        tc.topic_name AS "topicName",
        s.first_name || ' ' || s.last_name AS "submitterName",
        (
          SELECT LISTAGG(tag_value, ', ') WITHIN GROUP (ORDER BY tag_value)
          FROM (
            SELECT DISTINCT ct.tag_value AS tag_value
            FROM CLAIM_TAG ct
            WHERE ct.claim_id = c.claim_id
          )
        ) AS "tags",
        (
          SELECT COUNT(*)
          FROM EVIDENCE e
          WHERE e.claim_id = c.claim_id
        ) AS "evidenceCount",
        fv.verdict_label AS "verdictLabel"
      FROM CLAIM c
      INNER JOIN TOPIC_CATEGORY tc ON tc.topic_id = c.topic_id
      INNER JOIN SUBMITTER s ON s.submitter_id = c.submitter_id
      LEFT JOIN FINAL_VERDICT fv ON fv.claim_id = c.claim_id
      ${whereClause}
      ORDER BY c.submit_date DESC
    `,
    params,
  };
}
