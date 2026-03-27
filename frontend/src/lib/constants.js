export const submitterTypes = ['Public User', 'Internal Staff', 'Partner Organization'];

export const claimStatuses = ['Submitted', 'Under Review', 'Needs Evidence', 'Verified', 'Rejected'];

export const sourceTypes = [
  'News Site',
  'Research Paper',
  'Social Post',
  'Government Site',
  'Fact-Check Portal',
  'Video Channel',
];

export const evidenceTypes = ['URL', 'PDF', 'Image', 'Video', 'Dataset', 'Transcript'];

export const voteLabels = ['True', 'False', 'Misleading', 'Unverifiable', 'Partly True'];

export const exampleQueries = [
  {
    label: 'Joined Claim Overview',
    query: `SELECT c.claim_id, c.title, c.status, tc.topic_name, fv.verdict_label
FROM CLAIM c
JOIN TOPIC_CATEGORY tc ON tc.topic_id = c.topic_id
LEFT JOIN FINAL_VERDICT fv ON fv.claim_id = c.claim_id
ORDER BY c.submit_date DESC;`,
  },
  {
    label: 'Evidence Per Claim',
    query: `SELECT c.title, COUNT(e.evidence_id) AS evidence_count
FROM CLAIM c
LEFT JOIN EVIDENCE e ON e.claim_id = c.claim_id
GROUP BY c.claim_id, c.title
ORDER BY evidence_count DESC;`,
  },
  {
    label: 'Claim Detail With Tags',
    query: `SELECT c.claim_id, c.title, tc.topic_name, s.first_name || ' ' || s.last_name AS submitter_name,
LISTAGG(ct.tag_value, ', ') WITHIN GROUP (ORDER BY ct.tag_value) AS tag_list
FROM CLAIM c
JOIN TOPIC_CATEGORY tc ON tc.topic_id = c.topic_id
JOIN SUBMITTER s ON s.submitter_id = c.submitter_id
LEFT JOIN CLAIM_TAG ct ON ct.claim_id = c.claim_id
GROUP BY c.claim_id, c.title, tc.topic_name, s.first_name, s.last_name
ORDER BY c.claim_id DESC;`,
  },
  {
    label: 'Review Consensus View',
    query: `SELECT rr.round_id, c.title, rr.round_status,
COUNT(rv.reviewer_id) AS total_votes,
LISTAGG(r.first_name || ' ' || r.last_name || ': ' || rv.vote_label, ' | ') WITHIN GROUP (ORDER BY r.first_name, r.last_name) AS vote_breakdown
FROM REVIEW_ROUND rr
JOIN CLAIM c ON c.claim_id = rr.claim_id
LEFT JOIN REVIEW_VOTE rv ON rv.round_id = rr.round_id
LEFT JOIN REVIEWER r ON r.reviewer_id = rv.reviewer_id
GROUP BY rr.round_id, c.title, rr.round_status
ORDER BY rr.round_id DESC;`,
  },
  {
    label: 'Verdict Publishing Summary',
    query: `SELECT c.title, fv.verdict_label, fv.final_confidence,
r.first_name || ' ' || r.last_name AS published_by,
fv.published_date
FROM FINAL_VERDICT fv
JOIN CLAIM c ON c.claim_id = fv.claim_id
LEFT JOIN REVIEWER r ON r.reviewer_id = fv.published_by
ORDER BY fv.published_date DESC;`,
  },
  {
    label: 'Topic Performance Analytics',
    query: `SELECT tc.topic_name,
COUNT(DISTINCT c.claim_id) AS total_claims,
COUNT(DISTINCT e.evidence_id) AS total_evidence,
COUNT(DISTINCT fv.verdict_id) AS total_verdicts
FROM TOPIC_CATEGORY tc
LEFT JOIN CLAIM c ON c.topic_id = tc.topic_id
LEFT JOIN EVIDENCE e ON e.claim_id = c.claim_id
LEFT JOIN FINAL_VERDICT fv ON fv.claim_id = c.claim_id
GROUP BY tc.topic_name
ORDER BY total_claims DESC, total_evidence DESC;`,
  },
  {
    label: 'Unresolved Claims Queue',
    query: `SELECT c.claim_id, c.title, c.status, COUNT(e.evidence_id) AS evidence_count
FROM CLAIM c
LEFT JOIN EVIDENCE e ON e.claim_id = c.claim_id
LEFT JOIN FINAL_VERDICT fv ON fv.claim_id = c.claim_id
WHERE fv.verdict_id IS NULL
GROUP BY c.claim_id, c.title, c.status
ORDER BY c.submit_date ASC;`,
  },
  {
    label: 'Reviewer Confidence Score',
    query: `SELECT r.first_name || ' ' || r.last_name AS reviewer_name,
COUNT(rv.reviewer_id) AS votes_cast,
ROUND(AVG(rv.confidence_score), 2) AS avg_confidence
FROM REVIEWER r
LEFT JOIN REVIEW_VOTE rv ON rv.reviewer_id = r.reviewer_id
GROUP BY r.first_name, r.last_name
ORDER BY avg_confidence DESC NULLS LAST;`,
  },
  {
    label: 'Update Claim Status',
    query: `UPDATE CLAIM
SET status = 'Needs Evidence'
WHERE claim_id = 5;`,
  },
  {
    label: 'Delete A Sample Tag',
    query: `DELETE FROM CLAIM_TAG
WHERE claim_id = 5
  AND tag_value = 'rumor';`,
  },
];
