export const submitterQueries = {
  list: `
    SELECT
      s.submitter_id AS "submitterId",
      s.first_name AS "firstName",
      s.last_name AS "lastName",
      s.email AS "email",
      s.submitter_type AS "submitterType",
      s.organization AS "organization",
      TO_CHAR(s.created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt",
      (
        SELECT LISTAGG(sp.phone_no, ', ') WITHIN GROUP (ORDER BY sp.phone_no)
        FROM SUBMITTER_PHONE sp
        WHERE sp.submitter_id = s.submitter_id
      ) AS "phoneNumbers"
    FROM SUBMITTER s
    ORDER BY s.created_at DESC
  `,
  insert: `
    INSERT INTO SUBMITTER (
      first_name,
      last_name,
      email,
      submitter_type,
      organization
    )
    VALUES (:1, :2, :3, :4, :5)
  `,
  currentId: `
    SELECT SUBMITTER_SEQ.CURRVAL AS "insertId"
    FROM dual
  `,
  insertPhone: `
    INSERT INTO SUBMITTER_PHONE (
      submitter_id,
      phone_no
    )
    VALUES (:1, :2)
  `,
  byId: `
    SELECT
      s.submitter_id AS "submitterId",
      s.first_name AS "firstName",
      s.last_name AS "lastName",
      s.email AS "email",
      s.submitter_type AS "submitterType",
      s.organization AS "organization",
      TO_CHAR(s.created_at, 'YYYY-MM-DD HH24:MI') AS "createdAt",
      (
        SELECT LISTAGG(sp.phone_no, ', ') WITHIN GROUP (ORDER BY sp.phone_no)
        FROM SUBMITTER_PHONE sp
        WHERE sp.submitter_id = s.submitter_id
      ) AS "phoneNumbers"
    FROM SUBMITTER s
    WHERE s.submitter_id = :1
  `,
};
