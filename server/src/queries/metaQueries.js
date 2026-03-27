export const metaQueries = {
  countTopics: `
    SELECT COUNT(*) AS "total"
    FROM TOPIC_CATEGORY
  `,
  countSubmitters: `
    SELECT COUNT(*) AS "total"
    FROM SUBMITTER
  `,
  insertTopic: `
    INSERT INTO TOPIC_CATEGORY (
      topic_name,
      description
    )
    VALUES (:1, :2)
  `,
  insertSubmitter: `
    INSERT INTO SUBMITTER (
      first_name,
      last_name,
      email,
      submitter_type,
      organization,
      created_at
    )
    VALUES (:1, :2, :3, :4, :5, :6)
  `,
  topics: `
    SELECT
      topic_id AS "topicId",
      topic_name AS "topicName",
      description AS "description"
    FROM TOPIC_CATEGORY
    ORDER BY topic_name ASC
  `,
  submitters: `
    SELECT
      submitter_id AS "submitterId",
      first_name || ' ' || last_name AS "submitterName",
      email AS "email"
    FROM SUBMITTER
    ORDER BY first_name ASC, last_name ASC
  `,
  claims: `
    SELECT
      claim_id AS "claimId",
      title AS "title",
      status AS "status"
    FROM CLAIM
    ORDER BY submit_date DESC
  `,
  sources: `
    SELECT
      source_id AS "sourceId",
      source_name AS "sourceName",
      source_type AS "sourceType"
    FROM SOURCE
    ORDER BY source_name ASC
  `,
  evidence: `
    SELECT
      e.evidence_id AS "evidenceId",
      c.title || ' | ' || e.evidence_type AS "evidenceLabel"
    FROM EVIDENCE e
    INNER JOIN CLAIM c ON c.claim_id = e.claim_id
    ORDER BY e.collected_date DESC
  `,
  rounds: `
    SELECT
      rr.round_id AS "roundId",
      c.title || ' | Round ' || rr.round_number || ' | ' || rr.round_status AS "roundLabel",
      rr.round_status AS "roundStatus"
    FROM REVIEW_ROUND rr
    INNER JOIN CLAIM c ON c.claim_id = rr.claim_id
    ORDER BY rr.created_date DESC
  `,
  reviewers: `
    SELECT
      reviewer_id AS "reviewerId",
      first_name || ' ' || last_name AS "reviewerName",
      reviewer_role AS "reviewerRole"
    FROM REVIEWER
    ORDER BY reviewer_role DESC, first_name ASC
  `,
  tags: `
    SELECT DISTINCT
      tag_value AS "tagValue"
    FROM CLAIM_TAG
    ORDER BY "tagValue" ASC
  `,
};
