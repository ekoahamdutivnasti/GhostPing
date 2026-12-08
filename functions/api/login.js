import {
  createSessionCookie,
  jsonResponse,
  verifyPassword,
} from "../../lib/auth.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyPassword(password, env)) {
      return jsonResponse({ error: "Invalid password." }, 401);
    }

    const cookie = await createSessionCookie(request, env);
    return jsonResponse({ status: "ok" }, 200, { "Set-Cookie": cookie });
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }
}
