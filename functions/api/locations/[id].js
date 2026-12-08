import { isAuthenticated, jsonResponse } from "../../../lib/auth.js";
import { ensureSchema } from "../../../lib/db.js";

export async function onRequestDelete({ request, env, params }) {
  if (!(await isAuthenticated(request, env))) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ error: "Invalid location ID." }, 400);
  }

  try {
    await ensureSchema(env.DB);
    await env.DB.prepare("DELETE FROM locations WHERE id = ?").bind(id).run();
    return jsonResponse({ status: "deleted", id });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Failed to delete location." },
      500
    );
  }
}
