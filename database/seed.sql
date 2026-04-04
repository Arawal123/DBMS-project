SET DEFINE OFF;

INSERT ALL
  INTO SUBMITTER (submitter_id, first_name, last_name, email, submitter_type, organization, created_at) VALUES (1, 'Maya', 'Rao', 'maya.rao@example.com', 'Public User', 'Civic Watch Forum', TO_TIMESTAMP('2026-02-03 09:10:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SUBMITTER (submitter_id, first_name, last_name, email, submitter_type, organization, created_at) VALUES (2, 'Arjun', 'Kapoor', 'arjun.kapoor@example.com', 'Internal Staff', 'ClaimLens Desk', TO_TIMESTAMP('2026-02-07 11:15:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SUBMITTER (submitter_id, first_name, last_name, email, submitter_type, organization, created_at) VALUES (3, 'Leena', 'Dutta', 'leena.dutta@example.com', 'Partner Organization', 'Policy Archive Lab', TO_TIMESTAMP('2026-02-12 16:45:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SUBMITTER (submitter_id, first_name, last_name, email, submitter_type, organization, created_at) VALUES (4, 'Rahul', 'Sethi', 'rahul.sethi@example.com', 'Public User', 'Tech Accountability Guild', TO_TIMESTAMP('2026-02-18 13:30:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SUBMITTER (submitter_id, first_name, last_name, email, submitter_type, organization, created_at) VALUES (5, 'Nisha', 'Iyer', 'nisha.iyer@example.com', 'Public User', 'Market Monitor Network', TO_TIMESTAMP('2026-02-21 10:05:00', 'YYYY-MM-DD HH24:MI:SS'))
SELECT 1 FROM dual;

INSERT ALL
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (1, '+91-9000001001')
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (1, '+91-9000001002')
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (2, '+91-9000002001')
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (3, '+91-9000003001')
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (4, '+91-9000004001')
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (4, '+91-9000004002')
  INTO SUBMITTER_PHONE (submitter_id, phone_no) VALUES (5, '+91-9000005001')
SELECT 1 FROM dual;

INSERT ALL
  INTO TOPIC_CATEGORY (topic_id, topic_name, description) VALUES (1, 'Elections', 'Claims relating to electoral commissions, ballots, and campaign activity.')
  INTO TOPIC_CATEGORY (topic_id, topic_name, description) VALUES (2, 'Public Health', 'Vaccination, hospitals, outbreaks, and health policy statements.')
  INTO TOPIC_CATEGORY (topic_id, topic_name, description) VALUES (3, 'Climate Policy', 'Carbon taxes, emissions rules, and environmental regulation claims.')
  INTO TOPIC_CATEGORY (topic_id, topic_name, description) VALUES (4, 'Finance & Economy', 'Banking policy, fiscal changes, and market-moving economic claims.')
  INTO TOPIC_CATEGORY (topic_id, topic_name, description) VALUES (5, 'Technology Platforms', 'AI, platform moderation, and digital product capability claims.')
  INTO TOPIC_CATEGORY (topic_id, topic_name, description) VALUES (6, 'International Affairs', 'Cross-border aid, diplomacy, trade, and international response claims.')
SELECT 1 FROM dual;

INSERT ALL
  INTO CLAIM (claim_id, title, statement_text, submit_date, language, status, submitter_id, topic_id) VALUES (1, 'State health dashboard overcounted vaccination numbers by 12 percent', 'An internal dashboard screenshot claims the state health department inflated district vaccination totals by roughly twelve percent.', TO_TIMESTAMP('2026-03-01 09:00:00', 'YYYY-MM-DD HH24:MI:SS'), 'English', 'Verified', 1, 2)
  INTO CLAIM (claim_id, title, statement_text, submit_date, language, status, submitter_id, topic_id) VALUES (2, 'Viral post says the city election was cancelled overnight', 'A viral social post alleges that the city election commission quietly cancelled municipal elections after midnight.', TO_TIMESTAMP('2026-03-02 12:30:00', 'YYYY-MM-DD HH24:MI:SS'), 'English', 'Rejected', 2, 1)
  INTO CLAIM (claim_id, title, statement_text, submit_date, language, status, submitter_id, topic_id) VALUES (3, 'Government announced a carbon tax on all domestic flights next month', 'A blog article says a new carbon tax on every domestic flight will take effect next month.', TO_TIMESTAMP('2026-03-05 08:45:00', 'YYYY-MM-DD HH24:MI:SS'), 'English', 'Submitted', 3, 3)
  INTO CLAIM (claim_id, title, statement_text, submit_date, language, status, submitter_id, topic_id) VALUES (4, 'Startup AI detects fake invoices with 99 percent accuracy', 'A startup marketing webinar claims its AI detector catches fake invoices with ninety-nine percent accuracy in live deployments.', TO_TIMESTAMP('2026-03-07 18:20:00', 'YYYY-MM-DD HH24:MI:SS'), 'English', 'Rejected', 4, 5)
  INTO CLAIM (claim_id, title, statement_text, submit_date, language, status, submitter_id, topic_id) VALUES (5, 'Central bank is preparing an emergency weekend cash withdrawal cap', 'A chain message says the central bank will impose an emergency cash withdrawal cap over the weekend.', TO_TIMESTAMP('2026-03-10 14:10:00', 'YYYY-MM-DD HH24:MI:SS'), 'English', 'Needs Evidence', 5, 4)
  INTO CLAIM (claim_id, title, statement_text, submit_date, language, status, submitter_id, topic_id) VALUES (6, 'New aid package includes direct grain subsidies for district hospitals', 'A diplomatic briefing summary claims a new aid package includes grain subsidies specifically for district hospitals.', TO_TIMESTAMP('2026-03-14 16:05:00', 'YYYY-MM-DD HH24:MI:SS'), 'English', 'Under Review', 2, 6)
SELECT 1 FROM dual;

INSERT ALL
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (1, 'vaccination')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (1, 'state dashboard')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (1, 'public records')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (2, 'municipal election')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (2, 'viral post')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (2, 'misinformation')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (3, 'aviation')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (3, 'carbon tax')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (4, 'artificial intelligence')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (4, 'invoice fraud')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (4, 'product claim')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (5, 'banking')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (5, 'rumor')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (6, 'aid package')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (6, 'food security')
  INTO CLAIM_TAG (claim_id, tag_value) VALUES (6, 'health infrastructure')
SELECT 1 FROM dual;

INSERT ALL
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (1, 'State Health Bulletin March 2026', 'Government Site', 'https://health.example.gov/bulletins/march-2026', 'State Health Department', 5, TO_TIMESTAMP('2026-03-01 10:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (2, 'Independent Vaccination Audit Note', 'Research Paper', 'https://auditlab.example.org/vax-audit-note', 'Public Audit Lab', 4, TO_TIMESTAMP('2026-03-01 13:20:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (3, 'NightAlert Citizen Thread', 'Social Post', 'https://social.example.com/nightalert/election-post', 'NightAlert', 2, TO_TIMESTAMP('2026-03-02 13:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (4, 'Municipal Election Commission Statement', 'Government Site', 'https://mec.example.gov/press/election-status', 'Municipal Election Commission', 5, TO_TIMESTAMP('2026-03-02 15:25:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (5, 'Invoice AI Launch Webinar', 'Video Channel', 'https://video.example.com/watch/invoice-ai-launch', 'FinAI Labs', 2, TO_TIMESTAMP('2026-03-07 19:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (6, 'Procurement Fraud Benchmark Report', 'Research Paper', 'https://benchmarks.example.org/procurement-fraud-2026', 'Benchmark Research Group', 4, TO_TIMESTAMP('2026-03-08 09:35:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO SOURCE (source_id, source_name, source_type, source_url, publisher, trust_rating, created_at) VALUES (7, 'Weekend Capital Controls Rumor Roundup', 'News Site', 'https://economywatch.example.com/weekend-rumor-roundup', 'Economy Watch', 3, TO_TIMESTAMP('2026-03-10 19:10:00', 'YYYY-MM-DD HH24:MI:SS'))
SELECT 1 FROM dual;

INSERT ALL
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (1, 1, 1, 'PDF', 'https://health.example.gov/bulletins/march-2026.pdf', 'Official district dashboard bulletin listing revised vaccination counts after reconciliation.', TO_TIMESTAMP('2026-03-01 10:30:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (2, 1, 2, 'PDF', 'https://auditlab.example.org/vax-audit-note.pdf', 'Third-party audit note comparing dashboard totals against district registers.', TO_TIMESTAMP('2026-03-01 14:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (3, 2, 3, 'URL', 'https://social.example.com/nightalert/election-post', 'Original viral post claiming a secret cancellation of the city election.', TO_TIMESTAMP('2026-03-02 13:10:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (4, 2, 4, 'URL', 'https://mec.example.gov/press/election-status', 'Election commission notice explicitly confirming the election schedule remains unchanged.', TO_TIMESTAMP('2026-03-02 15:40:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (5, 4, 5, 'Video', 'https://video.example.com/watch/invoice-ai-launch', 'Startup webinar where the 99 percent accuracy figure is presented without methodology.', TO_TIMESTAMP('2026-03-07 20:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (6, 4, 6, 'PDF', 'https://benchmarks.example.org/procurement-fraud-2026.pdf', 'Independent benchmark report showing much lower real-world precision for similar systems.', TO_TIMESTAMP('2026-03-08 11:10:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (7, 5, 7, 'URL', 'https://economywatch.example.com/weekend-rumor-roundup', 'News roundup noting that officials denied the existence of any confirmed withdrawal cap order.', TO_TIMESTAMP('2026-03-10 20:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO EVIDENCE (evidence_id, claim_id, source_id, evidence_type, evidence_url, summary, collected_date) VALUES (8, 6, 1, 'Dataset', 'https://health.example.gov/bulletins/aid-logistics-sheet.xlsx', 'Government logistics sheet referenced by staff as evidence for hospital support allocations.', TO_TIMESTAMP('2026-03-15 09:25:00', 'YYYY-MM-DD HH24:MI:SS'))
SELECT 1 FROM dual;

INSERT ALL
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (1, 1, 'Reconciled district totals show a downward revision in three districts after duplicate entries were removed.', 'page 2')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (1, 2, 'The corrected statewide total is 11.8 percent lower than the dashboard figure circulated on 28 February.', 'page 4')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (2, 1, 'Audit sampling found duplicate identifiers in batches uploaded between 24 and 28 February.', 'section 3.1')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (2, 2, 'The overcount range across audited districts was between 9.4 and 12.1 percent.', 'section 4.2')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (3, 1, 'The city election has been cancelled effective immediately, sources say.', 'post text')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (4, 1, 'Municipal elections remain scheduled for 27 March. No cancellation order has been issued.', 'paragraph 1')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (4, 2, 'The commission urges citizens to disregard unverified social media rumors.', 'paragraph 3')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (5, 1, 'Our production deployment now reaches 99 percent accuracy on fake invoice detection.', '00:12:08')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (6, 1, 'Median precision across evaluated systems ranged from 71 to 84 percent on real procurement datasets.', 'page 11')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (6, 2, 'Claims above 95 percent were not reproduced under independent testing conditions.', 'page 14')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (7, 1, 'Officials contacted by Economy Watch said there was no signed order establishing a weekend withdrawal cap.', 'paragraph 2')
  INTO EVIDENCE_SNIPPET (evidence_id, snippet_no, snippet_text, anchor_reference) VALUES (8, 1, 'District hospital allocation notes include line items for grain support pending donor sign-off.', 'row 18')
SELECT 1 FROM dual;

INSERT ALL
  INTO REVIEWER (reviewer_id, first_name, last_name, expertise_area, email, reviewer_role) VALUES (1, 'Anika', 'Sen', 'Public Policy', 'anika.sen@claimlens.local', 'Reviewer')
  INTO REVIEWER (reviewer_id, first_name, last_name, expertise_area, email, reviewer_role) VALUES (2, 'Dev', 'Mehta', 'Election Integrity', 'dev.mehta@claimlens.local', 'Reviewer')
  INTO REVIEWER (reviewer_id, first_name, last_name, expertise_area, email, reviewer_role) VALUES (3, 'Isha', 'Nair', 'Data Verification', 'isha.nair@claimlens.local', 'Reviewer')
  INTO REVIEWER (reviewer_id, first_name, last_name, expertise_area, email, reviewer_role) VALUES (4, 'Kavya', 'Menon', 'Editorial Review', 'kavya.menon@claimlens.local', 'Lead Editor')
  INTO REVIEWER (reviewer_id, first_name, last_name, expertise_area, email, reviewer_role) VALUES (5, 'Rohan', 'Gupta', 'Macroeconomics', 'rohan.gupta@claimlens.local', 'Lead Editor')
SELECT 1 FROM dual;

INSERT ALL
  INTO REVIEW_ROUND (round_id, claim_id, round_number, created_date, round_status, round_notes) VALUES (1, 1, 1, TO_TIMESTAMP('2026-03-01 17:00:00', 'YYYY-MM-DD HH24:MI:SS'), 'Closed', 'Initial evidence review after the dashboard bulletin arrived.')
  INTO REVIEW_ROUND (round_id, claim_id, round_number, created_date, round_status, round_notes) VALUES (2, 2, 1, TO_TIMESTAMP('2026-03-02 18:00:00', 'YYYY-MM-DD HH24:MI:SS'), 'Closed', 'Urgent rumor verification round for election misinformation.')
  INTO REVIEW_ROUND (round_id, claim_id, round_number, created_date, round_status, round_notes) VALUES (3, 4, 1, TO_TIMESTAMP('2026-03-08 16:30:00', 'YYYY-MM-DD HH24:MI:SS'), 'Closed', 'Review of the product performance claim against benchmark data.')
  INTO REVIEW_ROUND (round_id, claim_id, round_number, created_date, round_status, round_notes) VALUES (4, 5, 1, TO_TIMESTAMP('2026-03-11 09:30:00', 'YYYY-MM-DD HH24:MI:SS'), 'Open', 'Evidence is still thin, so the team opened a monitoring round.')
  INTO REVIEW_ROUND (round_id, claim_id, round_number, created_date, round_status, round_notes) VALUES (5, 6, 1, TO_TIMESTAMP('2026-03-15 13:00:00', 'YYYY-MM-DD HH24:MI:SS'), 'Open', 'International desk requested a first-pass review on the aid package claim.')
  INTO REVIEW_ROUND (round_id, claim_id, round_number, created_date, round_status, round_notes) VALUES (6, 1, 2, TO_TIMESTAMP('2026-03-03 11:20:00', 'YYYY-MM-DD HH24:MI:SS'), 'Closed', 'Follow-up round after the external audit note was uploaded.')
SELECT 1 FROM dual;

INSERT ALL
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (1, 1, 'True', 'The official correction memo directly supports the overcount claim.', TO_TIMESTAMP('2026-03-01 18:10:00', 'YYYY-MM-DD HH24:MI:SS'), 84)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (1, 3, 'Partly True', 'The evidence supports an overcount, though district variation matters.', TO_TIMESTAMP('2026-03-01 18:40:00', 'YYYY-MM-DD HH24:MI:SS'), 78)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (2, 2, 'False', 'The commission statement clearly contradicts the cancellation rumor.', TO_TIMESTAMP('2026-03-02 18:50:00', 'YYYY-MM-DD HH24:MI:SS'), 90)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (2, 3, 'Misleading', 'The social post omits the official clarification and overstates anonymous sourcing.', TO_TIMESTAMP('2026-03-02 19:05:00', 'YYYY-MM-DD HH24:MI:SS'), 88)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (3, 1, 'Misleading', 'The company cites a headline number without external validation.', TO_TIMESTAMP('2026-03-08 17:10:00', 'YYYY-MM-DD HH24:MI:SS'), 75)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (3, 2, 'False', 'Independent benchmark evidence does not support the advertised 99 percent claim.', TO_TIMESTAMP('2026-03-08 17:28:00', 'YYYY-MM-DD HH24:MI:SS'), 81)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (3, 3, 'False', 'Methodology is missing and the available benchmark report points much lower.', TO_TIMESTAMP('2026-03-08 17:41:00', 'YYYY-MM-DD HH24:MI:SS'), 86)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (4, 5, 'Unverifiable', 'Rumor coverage exists, but no primary bank document confirms the cap.', TO_TIMESTAMP('2026-03-11 10:20:00', 'YYYY-MM-DD HH24:MI:SS'), 56)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (5, 1, 'Partly True', 'The logistics sheet references hospital support but needs donor-side confirmation.', TO_TIMESTAMP('2026-03-15 15:12:00', 'YYYY-MM-DD HH24:MI:SS'), 68)
  INTO REVIEW_VOTE (round_id, reviewer_id, vote_label, vote_comment, vote_time, confidence_score) VALUES (6, 3, 'True', 'The audit note narrows the overcount estimate and strengthens the original claim.', TO_TIMESTAMP('2026-03-03 12:05:00', 'YYYY-MM-DD HH24:MI:SS'), 91)
SELECT 1 FROM dual;

INSERT ALL
  INTO FINAL_VERDICT (verdict_id, claim_id, verdict_label, rationale_summary, published_date, final_confidence, published_by) VALUES (1, 1, 'True', 'Official reconciliation records and an independent audit both support the claim that dashboard counts were materially overstated.', TO_TIMESTAMP('2026-03-03 18:00:00', 'YYYY-MM-DD HH24:MI:SS'), 89, 4)
  INTO FINAL_VERDICT (verdict_id, claim_id, verdict_label, rationale_summary, published_date, final_confidence, published_by) VALUES (2, 2, 'Misleading', 'The rumor relied on an unsupported social post while the election commission publicly confirmed the election schedule was unchanged.', TO_TIMESTAMP('2026-03-02 21:15:00', 'YYYY-MM-DD HH24:MI:SS'), 87, 4)
  INTO FINAL_VERDICT (verdict_id, claim_id, verdict_label, rationale_summary, published_date, final_confidence, published_by) VALUES (3, 4, 'False', 'The startup cited a marketing figure that was not supported by independent benchmark evidence or disclosed test methodology.', TO_TIMESTAMP('2026-03-08 21:00:00', 'YYYY-MM-DD HH24:MI:SS'), 82, 5)
SELECT 1 FROM dual;

INSERT ALL
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (7, 1, 'Submitted', 'Under Review', TO_TIMESTAMP('2026-03-01 17:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (8, 1, 'Under Review', 'Verified', TO_TIMESTAMP('2026-03-03 18:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (9, 2, 'Submitted', 'Under Review', TO_TIMESTAMP('2026-03-02 18:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (10, 2, 'Under Review', 'Rejected', TO_TIMESTAMP('2026-03-02 21:15:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (11, 4, 'Submitted', 'Under Review', TO_TIMESTAMP('2026-03-08 16:30:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (12, 4, 'Under Review', 'Rejected', TO_TIMESTAMP('2026-03-08 21:00:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (13, 5, 'Submitted', 'Needs Evidence', TO_TIMESTAMP('2026-03-11 09:30:00', 'YYYY-MM-DD HH24:MI:SS'))
  INTO CLAIM_STATUS_HISTORY (history_id, claim_id, previous_status, new_status, changed_at) VALUES (14, 6, 'Submitted', 'Under Review', TO_TIMESTAMP('2026-03-15 13:00:00', 'YYYY-MM-DD HH24:MI:SS'))
SELECT 1 FROM dual;

COMMIT;

DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(submitter_id), 0) INTO v_target FROM SUBMITTER; SELECT SUBMITTER_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE SUBMITTER_SEQ INCREMENT BY ' || (v_target - v_current); SELECT SUBMITTER_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE SUBMITTER_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(topic_id), 0) INTO v_target FROM TOPIC_CATEGORY; SELECT TOPIC_CATEGORY_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE TOPIC_CATEGORY_SEQ INCREMENT BY ' || (v_target - v_current); SELECT TOPIC_CATEGORY_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE TOPIC_CATEGORY_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(claim_id), 0) INTO v_target FROM CLAIM; SELECT CLAIM_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE CLAIM_SEQ INCREMENT BY ' || (v_target - v_current); SELECT CLAIM_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE CLAIM_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(history_id), 0) INTO v_target FROM CLAIM_STATUS_HISTORY; SELECT CLAIM_STATUS_HISTORY_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE CLAIM_STATUS_HISTORY_SEQ INCREMENT BY ' || (v_target - v_current); SELECT CLAIM_STATUS_HISTORY_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE CLAIM_STATUS_HISTORY_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(source_id), 0) INTO v_target FROM SOURCE; SELECT SOURCE_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE SOURCE_SEQ INCREMENT BY ' || (v_target - v_current); SELECT SOURCE_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE SOURCE_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(evidence_id), 0) INTO v_target FROM EVIDENCE; SELECT EVIDENCE_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE EVIDENCE_SEQ INCREMENT BY ' || (v_target - v_current); SELECT EVIDENCE_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE EVIDENCE_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(reviewer_id), 0) INTO v_target FROM REVIEWER; SELECT REVIEWER_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE REVIEWER_SEQ INCREMENT BY ' || (v_target - v_current); SELECT REVIEWER_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE REVIEWER_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(round_id), 0) INTO v_target FROM REVIEW_ROUND; SELECT REVIEW_ROUND_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE REVIEW_ROUND_SEQ INCREMENT BY ' || (v_target - v_current); SELECT REVIEW_ROUND_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE REVIEW_ROUND_SEQ INCREMENT BY 1'; END;
/
DECLARE v_target NUMBER; v_current NUMBER; BEGIN SELECT NVL(MAX(verdict_id), 0) INTO v_target FROM FINAL_VERDICT; SELECT FINAL_VERDICT_SEQ.NEXTVAL INTO v_current FROM dual; IF v_target > v_current THEN EXECUTE IMMEDIATE 'ALTER SEQUENCE FINAL_VERDICT_SEQ INCREMENT BY ' || (v_target - v_current); SELECT FINAL_VERDICT_SEQ.NEXTVAL INTO v_current FROM dual; END IF; EXECUTE IMMEDIATE 'ALTER SEQUENCE FINAL_VERDICT_SEQ INCREMENT BY 1'; END;
/
