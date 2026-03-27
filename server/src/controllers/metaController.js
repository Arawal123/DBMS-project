import { metaQueries } from '../queries/metaQueries.js';
import { runQuery, withTransaction } from '../services/dbService.js';

const DEFAULT_TOPICS = [
  ['Elections', 'Claims relating to electoral commissions, ballots, and campaign activity.'],
  ['Public Health', 'Vaccination, hospitals, outbreaks, and health policy statements.'],
  ['Climate Policy', 'Carbon taxes, emissions rules, and environmental regulation claims.'],
  ['Finance & Economy', 'Banking policy, fiscal changes, and market-moving economic claims.'],
  ['Technology Platforms', 'AI, platform moderation, and digital product capability claims.'],
  ['International Affairs', 'Cross-border aid, diplomacy, trade, and international response claims.'],
];

const DEFAULT_SUBMITTERS = [
  ['Maya', 'Rao', 'maya.rao@example.com', 'Public User', 'Civic Watch Forum'],
  ['Arjun', 'Kapoor', 'arjun.kapoor@example.com', 'Internal Staff', 'ClaimLens Desk'],
  ['Leena', 'Dutta', 'leena.dutta@example.com', 'Partner Organization', 'Policy Archive Lab'],
];

async function ensureBootstrapSeedData() {
  const [topicCountResult, submitterCountResult] = await Promise.all([
    runQuery({
      statement: metaQueries.countTopics,
      title: 'Count Topic Categories',
      explanation: 'Checks whether topic categories exist before loading Claim Studio dropdowns.',
    }),
    runQuery({
      statement: metaQueries.countSubmitters,
      title: 'Count Submitters',
      explanation: 'Checks whether submitters exist before loading claim creation dropdowns.',
    }),
  ]);

  const topicCount = Number(topicCountResult.rows?.[0]?.total || 0);
  const submitterCount = Number(submitterCountResult.rows?.[0]?.total || 0);

  if (topicCount > 0 && submitterCount > 0) {
    return;
  }

  await withTransaction(async (connection) => {
    if (topicCount === 0) {
      for (const [topicName, description] of DEFAULT_TOPICS) {
        await runQuery({
          connection,
          statement: metaQueries.insertTopic,
          params: [topicName, description],
          title: 'Seed Topic Category',
          explanation: 'Creates starter topic categories so the Claim Studio topic selector is always usable.',
        });
      }
    }

    if (submitterCount === 0) {
      for (const [firstName, lastName, email, submitterType, organization] of DEFAULT_SUBMITTERS) {
        await runQuery({
          connection,
          statement: metaQueries.insertSubmitter,
          params: [firstName, lastName, email, submitterType, organization, new Date()],
          title: 'Seed Submitter',
          explanation: 'Creates starter submitters so the Claim Studio submitter selector is always usable.',
        });
      }
    }
  });
}

export async function getBootstrapOptions(req, res) {
  await ensureBootstrapSeedData();

  const [topics, submitters, claims, sources, evidence, rounds, reviewers, tags] =
    await Promise.all([
      runQuery({
        statement: metaQueries.topics,
        title: 'List Topics',
        explanation: 'Loads topic categories for dropdown selection across the app.',
      }),
      runQuery({
        statement: metaQueries.submitters,
        title: 'List Submitters For Forms',
        explanation: 'Loads submitter names for the claim creation form.',
      }),
      runQuery({
        statement: metaQueries.claims,
        title: 'List Claims For Forms',
        explanation: 'Provides claim identifiers and titles for tag, evidence, and review actions.',
      }),
      runQuery({
        statement: metaQueries.sources,
        title: 'List Sources For Forms',
        explanation: 'Provides source options for evidence creation.',
      }),
      runQuery({
        statement: metaQueries.evidence,
        title: 'List Evidence For Forms',
        explanation: 'Provides evidence rows for selecting a parent record when adding snippets.',
      }),
      runQuery({
        statement: metaQueries.rounds,
        title: 'List Review Rounds For Forms',
        explanation: 'Provides round choices for the vote-casting workflow.',
      }),
      runQuery({
        statement: metaQueries.reviewers,
        title: 'List Reviewers',
        explanation: 'Loads reviewers and lead editors for vote and verdict forms.',
      }),
      runQuery({
        statement: metaQueries.tags,
        title: 'List Distinct Claim Tags',
        explanation: 'Provides existing tags to support the claim explorer filters.',
      }),
    ]);

  res.json({
    success: true,
    data: {
      topics: topics.rows,
      submitters: submitters.rows,
      claims: claims.rows,
      sources: sources.rows,
      evidence: evidence.rows,
      rounds: rounds.rows,
      reviewers: reviewers.rows,
      tags: tags.rows,
    },
    queries: [
      topics.sql,
      submitters.sql,
      claims.sql,
      sources.sql,
      evidence.sql,
      rounds.sql,
      reviewers.sql,
      tags.sql,
    ],
  });
}
