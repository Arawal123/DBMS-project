import { runQuery } from '../services/dbService.js';
import { prepareSafeQuery } from '../utils/safeSql.js';

export async function executeSql(req, res) {
  const { statement, operation } = prepareSafeQuery(req.body.query);
  const queryResult = await runQuery({
    title: 'SQL Runner Execution',
    statement,
    explanation:
      'Executes a single guarded SQL statement from the DBMS demo console after backend safety checks.',
  });

  const payload =
    operation === 'SELECT'
      ? {
          mode: 'select',
          rows: queryResult.rows || [],
          rowCount: queryResult.rows?.length || 0,
        }
      : {
          mode: 'mutation',
          affectedRows: queryResult.result.rowsAffected ?? 0,
          insertId: queryResult.result.lastRowid ?? null,
          warningStatus: 0,
        };

  res.json({
    success: true,
    message: `${operation} query executed successfully.`,
    data: payload,
    sql: queryResult.sql,
  });
}
