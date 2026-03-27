export const dashboardQueries = {
  metrics: `
    SELECT
      (SELECT COUNT(*) FROM CLAIM) AS "totalClaims",
      (SELECT COUNT(*) FROM EVIDENCE) AS "totalEvidenceItems",
      (SELECT COUNT(*) FROM REVIEW_ROUND) AS "totalReviewRounds",
      (SELECT COUNT(*) FROM FINAL_VERDICT) AS "totalVerdicts"
    FROM dual
  `,
  statusBreakdown: `
    SELECT
      c.status AS "status",
      COUNT(*) AS "total"
    FROM CLAIM c
    GROUP BY c.status
    ORDER BY COUNT(*) DESC, c.status ASC
  `,
  recentClaims: `
    SELECT
      c.claim_id AS "claimId",
      c.title AS "title",
      c.status AS "status",
      TO_CHAR(c.submit_date, 'YYYY-MM-DD HH24:MI') AS "submitDate",
      tc.topic_name AS "topicName",
      s.first_name || ' ' || s.last_name AS "submitterName",
      (SELECT COUNT(*)
       FROM EVIDENCE e
       WHERE e.claim_id = c.claim_id) AS "evidenceCount",
      (
        SELECT LISTAGG(tag_value, ', ') WITHIN GROUP (ORDER BY tag_value)
        FROM (
          SELECT DISTINCT ct.tag_value AS tag_value
          FROM CLAIM_TAG ct
          WHERE ct.claim_id = c.claim_id
        )
      ) AS "tags"
    FROM CLAIM c
    INNER JOIN SUBMITTER s ON s.submitter_id = c.submitter_id
    INNER JOIN TOPIC_CATEGORY tc ON tc.topic_id = c.topic_id
    ORDER BY c.submit_date DESC
    FETCH FIRST 8 ROWS ONLY
  `,
};
