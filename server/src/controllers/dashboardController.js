import { dashboardQueries } from '../queries/dashboardQueries.js';
import { runQuery } from '../services/dbService.js';

export async function getDashboardOverview(req, res) {
  const [metricsResult, statusResult, recentClaimsResult] = await Promise.all([
    runQuery({
      statement: dashboardQueries.metrics,
      title: 'Dashboard Metrics',
      explanation: 'Counts the major entities that appear on the dashboard summary cards.',
    }),
    runQuery({
      statement: dashboardQueries.statusBreakdown,
      title: 'Claims By Status',
      explanation: 'Aggregates claim counts by lifecycle status for the analytics section.',
    }),
    runQuery({
      statement: dashboardQueries.recentClaims,
      title: 'Recent Claims Feed',
      explanation: 'Builds the recent claims table with topic, submitter, evidence count, and tags.',
    }),
  ]);

  res.json({
    success: true,
    data: {
      metrics: metricsResult.rows[0] || {},
      statusBreakdown: statusResult.rows,
      recentClaims: recentClaimsResult.rows,
    },
    queries: [metricsResult.sql, statusResult.sql, recentClaimsResult.sql],
  });
}
