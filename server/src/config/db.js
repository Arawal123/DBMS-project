import oracledb from 'oracledb';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = false;
oracledb.fetchAsString = [oracledb.CLOB];

let poolPromise;

export async function getPool() {
  if (!poolPromise) {
    poolPromise = oracledb.createPool({
      user: process.env.DB_USER || 'system',
      password: process.env.DB_PASSWORD || '',
      connectString: process.env.DB_CONNECT_STRING || 'localhost/XEPDB1',
      poolMin: 1,
      poolMax: 10,
      poolIncrement: 1,
    });
  }

  return poolPromise;
}

export async function checkDatabaseConnection() {
  const pool = await getPool();
  const connection = await pool.getConnection();

  try {
    await connection.execute(`SELECT 1 AS "dbReady" FROM dual`);
  } finally {
    await connection.close();
  }
}

export default getPool;
