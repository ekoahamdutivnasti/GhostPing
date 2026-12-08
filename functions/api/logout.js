import { clearSessionCookie, jsonResponse } from "../../lib/auth.js";

export async function onRequestPost({ request }) {
  return jsonResponse({ status: "logged_out" }, 200, {
    "Set-Cookie": clearSessionCookie(request),
  });
}
