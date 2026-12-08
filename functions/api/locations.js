import { isAuthenticated, jsonResponse } from "../../lib/auth.js";
import { ensureSchema } from "../../lib/db.js";

export async function onRequestGet({ request, env }) {
  if (!(await isAuthenticated(request, env))) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  try {
    await ensureSchema(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, label, latitude, longitude, accuracy, ip, city, country, user_agent, photo, session_id, created_at
       FROM locations
       ORDER BY created_at DESC
       LIMIT 500`
    ).all();

    return jsonResponse({ locations: results || [] });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Failed to fetch locations." },
      500
    );
  }
}

export async function onRequestDelete({ request, env }) {
  if (!(await isAuthenticated(request, env))) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  try {
    await ensureSchema(env.DB);
    await env.DB.prepare("DELETE FROM locations").run();
    return jsonResponse({ status: "cleared" });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Failed to clear locations." },
      500
    );
  }
}
