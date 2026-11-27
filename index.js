import { Client } from "pg";

export default {
  async fetch(request, env) {
    if (request.method !== "GET" || new URL(request.url).pathname !== "/db-smoke") {
      return new Response("Not found", { status: 404 });
    }

    const client = new Client({
      connectionString: env.HYPERDRIVE.connectionString,
      connectionTimeoutMillis: 5000,
      query_timeout: 5000,
    });

    try {
      await client.connect();
      const { rows } = await client.query("SELECT 1 AS ok, RANDOM() AS nonce");
      return Response.json(rows[0]);
    } catch (error) {
      console.error("Hyperdrive smoke test failed", {
        code: error.code,
        message: error.message,
      });
      return Response.json({ error: "Database smoke test failed" }, { status: 502 });
    } finally {
      await client.end().catch(() => {});
    }
  },
};
