import pg from "pg";
import { normalizeMessage } from "../messages.js";

const { Pool } = pg;

export function createPostgresStore({ databaseUrl }) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL es obligatorio cuando DATA_PROVIDER=postgres");
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: databaseUrl.includes("localhost")
      ? false
      : { rejectUnauthorized: false }
  });

  async function query(sql, params = []) {
    const result = await pool.query(sql, params);
    return result.rows.map(normalizeMessage);
  }

  return {
    async getPendingMessages() {
      return query(
        `select id, phone, message, sent
         from messages
         where sent = false
         order by created_at asc`
      );
    },

    async getNextMessage() {
      const rows = await query(
        `select id, phone, message, sent
         from messages
         where sent = false
         order by created_at asc
         limit 1`
      );
      return rows[0] || null;
    },

    async updateMessageStatus(id, nextStatus) {
      const rows = await query(
        `update messages
         set sent = $2,
             updated_at = now(),
             sent_at = case when $2 = true then now() else sent_at end
         where id = $1
         returning id, phone, message, sent`,
        [id, nextStatus === "sent"]
      );

      return rows[0] || null;
    }
  };
}
