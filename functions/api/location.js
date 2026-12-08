import { jsonResponse } from "../../lib/auth.js";
import { ensureSchema } from "../../lib/db.js";

const MAX_PHOTO_LENGTH = 300_000;
const PHOTO_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function generateSessionId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const accuracy = Number(body.accuracy ?? 0);
    const rawLabel = typeof body.label === "string" ? body.label.trim() : "";
    const label = rawLabel.slice(0, 100);
    
    // Get or create session ID from cookie
    let sessionId = request.headers.get("cookie")?.match(/session_id=([^;]+)/)?.[1];
    if (!sessionId) {
      sessionId = generateSessionId();
    }

    let photo = "";
    if (typeof body.photo === "string" && body.photo.length > 0) {
      if (body.photo.length > MAX_PHOTO_LENGTH) {
        return jsonResponse({ error: "Photo is too large." }, 400);
      }
      if (!PHOTO_DATA_URL_RE.test(body.photo)) {
        return jsonResponse({ error: "Invalid photo format." }, 400);
      }
      photo = body.photo;
    }

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return jsonResponse({ error: "Invalid latitude or longitude." }, 400);
    }

    const safeAccuracy = Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : 0;
    const ip =
      request.headers.get("CF-Connecting-IP") ||
      request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
      "";
    const userAgent = (request.headers.get("User-Agent") || "").slice(0, 300);
    const city = request.cf?.city || "";
    const country = request.cf?.country || "";
    const createdAt = new Date().toISOString();

    await ensureSchema(env.DB);
    
    // Check if session_id column exists, if not add it
    try {
      await env.DB.prepare(`ALTER TABLE locations ADD COLUMN session_id TEXT DEFAULT ''`).run();
    } catch {}
    
    const result = await env.DB.prepare(
      `INSERT INTO locations (label, latitude, longitude, accuracy, ip, city, country, user_agent, photo, session_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(label, latitude, longitude, safeAccuracy, ip, city, country, userAgent, photo, sessionId, createdAt)
      .run();

    const response = jsonResponse(
      {
        status: "saved",
        id: result.meta?.last_row_id ?? null,
        created_at: createdAt,
      },
      201
    );
    
    // Set session cookie
    response.headers.set("Set-Cookie", `session_id=${sessionId}; Path=/; Max-Age=86400; SameSite=Lax`);
    
    return response;
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : "Failed to save location." },
      400
    );
  }
}
