export const evidenceQueries = {
  listSources: `
    SELECT
      source_id AS "sourceId",
      source_name AS "sourceName",
      source_type AS "sourceType",
      source_url AS "sourceUrl",
      trust_rating AS "trustRating",
      publisher AS "publisher",
      TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt"
    FROM SOURCE
    ORDER BY created_at DESC
  `,
  insertSource: `
    INSERT INTO SOURCE (
      source_name,
      source_type,
      source_url,
      publisher,
      trust_rating
    )
    VALUES (:1, :2, :3, :4, :5)
  `,
  currentSourceId: `
    SELECT SOURCE_SEQ.CURRVAL AS "insertId"
    FROM dual
  `,
  sourceById: `
    SELECT
      source_id AS "sourceId",
      source_name AS "sourceName",
      source_type AS "sourceType",
      source_url AS "sourceUrl",
      publisher AS "publisher",
      trust_rating AS "trustRating",
      TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt"
    FROM SOURCE
    WHERE source_id = :1
  `,
  listEvidence: `
    SELECT
      e.evidence_id AS "evidenceId",
      e.claim_id AS "claimId",
      c.title AS "claimTitle",
      e.source_id AS "sourceId",
      src.source_name AS "sourceName",
      e.evidence_type AS "evidenceType",
      e.evidence_url AS "evidenceUrl",
      e.summary AS "summary",
      TO_CHAR(e.collected_date, 'YYYY-MM-DD HH24:MI') AS "collectedDate",
      (
        SELECT COUNT(*)
        FROM EVIDENCE_SNIPPET es
        WHERE es.evidence_id = e.evidence_id
      ) AS "snippetCount"
    FROM EVIDENCE e
    INNER JOIN CLAIM c ON c.claim_id = e.claim_id
    INNER JOIN SOURCE src ON src.source_id = e.source_id
    ORDER BY e.collected_date DESC
  `,
  insertEvidence: `
    INSERT INTO EVIDENCE (
      claim_id,
      source_id,
      evidence_type,
      evidence_url,
      summary,
      collected_date
    )
    VALUES (:1, :2, :3, :4, :5, :6)
  `,
  currentEvidenceId: `
    SELECT EVIDENCE_SEQ.CURRVAL AS "insertId"
    FROM dual
  `,
  evidenceById: `
    SELECT
      e.evidence_id AS "evidenceId",
      e.claim_id AS "claimId",
      c.title AS "claimTitle",
      e.source_id AS "sourceId",
      src.source_name AS "sourceName",
      e.evidence_type AS "evidenceType",
      e.evidence_url AS "evidenceUrl",
      e.summary AS "summary",
      TO_CHAR(e.collected_date, 'YYYY-MM-DD HH24:MI') AS "collectedDate"
    FROM EVIDENCE e
    INNER JOIN CLAIM c ON c.claim_id = e.claim_id
    INNER JOIN SOURCE src ON src.source_id = e.source_id
    WHERE e.evidence_id = :1
  `,
  nextSnippetNumber: `
    SELECT NVL(MAX(snippet_no), 0) + 1 AS "nextSnippetNumber"
    FROM EVIDENCE_SNIPPET
    WHERE evidence_id = :1
  `,
  insertSnippet: `
    INSERT INTO EVIDENCE_SNIPPET (
      evidence_id,
      snippet_no,
      snippet_text,
      anchor_reference
    )
    VALUES (:1, :2, :3, :4)
  `,
  snippetsByEvidence: `
    SELECT
      evidence_id AS "evidenceId",
      snippet_no AS "snippetNo",
      snippet_text AS "snippetText",
      anchor_reference AS "anchorReference"
    FROM EVIDENCE_SNIPPET
    WHERE evidence_id = :1
    ORDER BY snippet_no ASC
  `,
};
