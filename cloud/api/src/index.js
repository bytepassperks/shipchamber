var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/mail.js
var SITE = "https://shipchamber.pages.dev";
var escapeHtml = /* @__PURE__ */ __name((s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), "escapeHtml");
var layout = /* @__PURE__ */ __name((title, bodyHtml) => `<!doctype html><html><body style="margin:0;background:#f4f1ec;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1a1714">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" style="max-width:560px;background:#fff;border:1px solid #e6e0d6;border-radius:12px" cellpadding="0" cellspacing="0">
<tr><td style="padding:28px 32px 0"><img src="${SITE}/wordmark-light.png" alt="ShipChamber" height="26" style="height:26px"></td></tr>
<tr><td style="padding:20px 32px 8px;font-size:22px;font-weight:700">${escapeHtml(title)}</td></tr>
<tr><td style="padding:0 32px 28px;font-size:15px;line-height:1.55;color:#3a3531">${bodyHtml}</td></tr>
<tr><td style="padding:16px 32px;border-top:1px solid #eee7dc;font-size:12px;color:#8a817a">ShipChamber by BytePassPerks \xB7 <a href="${SITE}/support" style="color:#a84e2b">Support</a> \xB7 <a href="${SITE}/docs" style="color:#a84e2b">Docs</a></td></tr>
</table></td></tr></table></body></html>`, "layout");
var keyBlock = /* @__PURE__ */ __name((key) => `<div style="margin:18px 0;padding:14px 18px;background:#f7f3ed;border:1px dashed #d9cfc1;border-radius:8px;font-family:SFMono-Regular,Menlo,Consolas,monospace;font-size:18px;letter-spacing:.06em;text-align:center">${escapeHtml(key)}</div>
<p style="margin:0 0 8px">Paste it in the app under <b>Settings \u2192 General \u2192 License</b>. It works on up to five machines; move it any time.</p>`, "keyBlock");
var tierLabel = /* @__PURE__ */ __name((tier) => tier === "admin" ? "Admin (unlimited)" : tier === "lifetime" ? "Lifetime" : "Free", "tierLabel");
var TEMPLATES = {
  issued: /* @__PURE__ */ __name((l) => ({
    subject: "Your ShipChamber license key",
    html: layout("Your license key", `<p style="margin:0">Thanks for getting ShipChamber ${tierLabel(l.tier)}. Here is your key:</p>${keyBlock(l.key)}<p style="margin:12px 0 0"><a href="${SITE}/download" style="color:#a84e2b">Download the app</a> if you have not yet.</p>`)
  }), "issued"),
  upgraded: /* @__PURE__ */ __name((l) => ({
    subject: `Your ShipChamber plan is now ${tierLabel(l.tier)}`,
    html: layout(`You are on ${tierLabel(l.tier)}`, `<p style="margin:0">Your ShipChamber account was moved to <b>${tierLabel(l.tier)}</b>. Private Relay, Multi-run with Fusion, Session Goals and Changes Walkthrough are unlocked with this key:</p>${keyBlock(l.key)}${l.expires_at ? `<p style="margin:12px 0 0">This plan runs until ${new Date(l.expires_at).toUTCString().slice(0, 16)}.</p>` : ""}`)
  }), "upgraded"),
  downgraded: /* @__PURE__ */ __name((l) => ({
    subject: "Your ShipChamber plan was changed to Free",
    html: layout("Moved to Free", `<p style="margin:0">Your ShipChamber license <span style="font-family:monospace">${escapeHtml(l.key)}</span> was moved to the <b>Free</b> plan. The app keeps working; Lifetime features switch off at the next check-in (within 24 hours).</p><p style="margin:12px 0 0">If this is unexpected, reply to this email or write to <a href="${SITE}/support" style="color:#a84e2b">support</a>.</p>`)
  }), "downgraded"),
  revoked: /* @__PURE__ */ __name((l) => ({
    subject: "Your ShipChamber license was revoked",
    html: layout("License revoked", `<p style="margin:0">The license <span style="font-family:monospace">${escapeHtml(l.key)}</span> is no longer valid. The app will fall back to the Free plan at its next check-in.</p><p style="margin:12px 0 0">Questions? <a href="${SITE}/support" style="color:#a84e2b">Contact support</a>.</p>`)
  }), "revoked"),
  restored: /* @__PURE__ */ __name((l) => ({
    subject: "Your ShipChamber license is active again",
    html: layout("License restored", `<p style="margin:0">Good news: your license is active again.</p>${keyBlock(l.key)}`)
  }), "restored"),
  regenerated: /* @__PURE__ */ __name((l) => ({
    subject: "Your new ShipChamber license key",
    html: layout("New license key", `<p style="margin:0">Your previous key was replaced. Use this one from now on; the old key stops working immediately.</p>${keyBlock(l.key)}`)
  }), "regenerated"),
  seats_reset: /* @__PURE__ */ __name((l) => ({
    subject: "ShipChamber: your machines were reset",
    html: layout("Machines reset", `<p style="margin:0">All machines were removed from license <span style="font-family:monospace">${escapeHtml(l.key)}</span>. Re-enter the key on the machines you still use.</p>`)
  }), "seats_reset"),
  custom: /* @__PURE__ */ __name((l, extra) => ({
    subject: extra?.subject || "A note from ShipChamber",
    html: layout(extra?.subject || "A note from ShipChamber", `<p style="margin:0;white-space:pre-wrap">${escapeHtml(extra?.body || "")}</p>${extra?.includeKey ? keyBlock(l.key) : ""}`)
  }), "custom")
};
var sendLicenseEmail = /* @__PURE__ */ __name(async (env, kind, license, extra) => {
  const template = TEMPLATES[kind];
  const to = extra?.to || license?.email;
  const record = { id: crypto.randomUUID(), at: Date.now(), to_email: to ?? "", kind, license_id: license?.id ?? null, provider_id: null, ok: 0, error: null };
  if (!template) record.error = "unknown template";
  else if (!to) record.error = "no recipient email";
  else if (!env.RESEND_API_KEY) record.error = "RESEND_API_KEY not configured";
  else {
    const { subject, html } = template(license, extra);
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ from: env.MAIL_FROM || "ShipChamber <noreply@shipchamber.pages.dev>", to: [to], subject, html, reply_to: env.MAIL_REPLY_TO || void 0 })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        record.ok = 1;
        record.provider_id = data.id ?? null;
      } else record.error = data.message || `resend ${res.status}`;
    } catch (error) {
      record.error = error?.message ?? String(error);
    }
  }
  await env.DB.prepare("INSERT INTO email_log (id, at, to_email, kind, license_id, provider_id, ok, error) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(record.id, record.at, record.to_email, record.kind, record.license_id, record.provider_id, record.ok, record.error).run();
  return record;
}, "sendLicenseEmail");

// src/admin.js
var JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
var allowedOrigin = /* @__PURE__ */ __name((request, env) => {
  const origin = request.headers.get("origin") ?? "";
  const allowed = (env.ADMIN_ORIGINS ?? "https://shipchamber.pages.dev").split(",").map((s) => s.trim());
  return allowed.includes(origin) || /^https:\/\/[a-z0-9-]+\.shipchamber\.pages\.dev$/.test(origin) ? origin : allowed[0];
}, "allowedOrigin");
var CORS_HEADERS = {
  "access-control-allow-origin": "https://shipchamber.pages.dev",
  "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type, authorization",
  "vary": "origin"
};
var json = /* @__PURE__ */ __name((body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...CORS_HEADERS } }), "json");
var fail = /* @__PURE__ */ __name((status, code, error) => json({ code, error }, status), "fail");
var TIERS = /* @__PURE__ */ new Set(["free", "lifetime", "admin"]);
var SESSION_TTL_MS = 12 * 60 * 60 * 1e3;
var DAY = 864e5;
var KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var generateKey = /* @__PURE__ */ __name(() => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const chars = Array.from(bytes, (b) => KEY_ALPHABET[b % KEY_ALPHABET.length]);
  const groups = [];
  for (let i = 0; i < 16; i += 4) groups.push(chars.slice(i, i + 4).join(""));
  return `SC-${groups.join("-")}`;
}, "generateKey");
var sha256 = /* @__PURE__ */ __name(async (text) => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}, "sha256");
var timingSafeEqual = /* @__PURE__ */ __name((a, b) => {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  if (ea.length !== eb.length) return false;
  let diff = 0;
  for (let i = 0; i < ea.length; i += 1) diff |= ea[i] ^ eb[i];
  return diff === 0;
}, "timingSafeEqual");
var readJson = /* @__PURE__ */ __name(async (request) => {
  try {
    const data = await request.json();
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}, "readJson");
var audit = /* @__PURE__ */ __name((env, actor, action, licenseId, detail) => env.DB.prepare("INSERT INTO audit_log (id, at, actor, action, license_id, detail) VALUES (?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), Date.now(), actor, action, licenseId ?? null, detail ? JSON.stringify(detail) : null).run(), "audit");
var LOGIN_WINDOW_MS = 15 * 60 * 1e3;
var LOGIN_MAX_FAILS = 8;
var login = /* @__PURE__ */ __name(async (request, env) => {
  const { email, password } = await readJson(request);
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return fail(503, "not_configured", "Admin login is not configured.");
  const ip = request.headers.get("cf-connecting-ip") ?? "";
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'login_failed' AND at >= ? AND detail LIKE ?").bind(Date.now() - LOGIN_WINDOW_MS, `%"ip":"${ip}"%`).first();
  if (recent.n >= LOGIN_MAX_FAILS) return fail(429, "too_many_attempts", "Too many failed sign-ins. Try again in 15 minutes.");
  const ok = typeof email === "string" && typeof password === "string" && timingSafeEqual(email.trim().toLowerCase(), env.ADMIN_EMAIL.toLowerCase()) && timingSafeEqual(password, env.ADMIN_PASSWORD);
  if (!ok) {
    await audit(env, String(email ?? "").slice(0, 120), "login_failed", null, { ip: request.headers.get("cf-connecting-ip") });
    return fail(401, "bad_credentials", "Email or password is wrong.");
  }
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const now = Date.now();
  await env.DB.prepare("INSERT INTO admin_sessions (token_hash, created_at, expires_at, last_ip) VALUES (?, ?, ?, ?)").bind(await sha256(token), now, now + SESSION_TTL_MS, request.headers.get("cf-connecting-ip")).run();
  await env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").bind(now).run();
  await audit(env, env.ADMIN_EMAIL, "login", null, { ip: request.headers.get("cf-connecting-ip") });
  return json({ token, expiresAt: now + SESSION_TTL_MS, email: env.ADMIN_EMAIL });
}, "login");
var bearer = /* @__PURE__ */ __name((request) => {
  const header = request.headers.get("authorization") ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}, "bearer");
var authenticate = /* @__PURE__ */ __name(async (request, env) => {
  const token = bearer(request);
  if (!token) return null;
  if (env.ADMIN_TOKEN && timingSafeEqual(token, env.ADMIN_TOKEN)) return "api-token";
  const row = await env.DB.prepare("SELECT expires_at FROM admin_sessions WHERE token_hash = ?").bind(await sha256(token)).first();
  if (!row || row.expires_at < Date.now()) return null;
  return env.ADMIN_EMAIL ?? "admin";
}, "authenticate");
var logout = /* @__PURE__ */ __name(async (request, env) => {
  const token = bearer(request);
  if (token) await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return json({ ok: true });
}, "logout");
var LICENSE_COLUMNS = "l.id, l.key, l.email, l.customer_id, l.payment_id, l.product_id, l.status, l.tier, l.max_installs, l.expires_at, l.note, l.created_at, l.updated_at, l.revoked_at, l.amount_cents, l.currency";
var withSeats = /* @__PURE__ */ __name((row) => ({
  ...row,
  seats: row.seats ?? 0,
  effective_max_installs: row.tier === "admin" ? 0 : row.max_installs
}), "withSeats");
var getLicense = /* @__PURE__ */ __name(async (env, id) => {
  const row = await env.DB.prepare(
    `SELECT ${LICENSE_COLUMNS}, (SELECT COUNT(*) FROM activations a WHERE a.license_id = l.id) AS seats FROM licenses l WHERE l.id = ? OR l.key = ?`
  ).bind(id, id).first();
  return row ? withSeats(row) : null;
}, "getLicense");
var listLicenses = /* @__PURE__ */ __name(async (request, env) => {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const status = url.searchParams.get("status");
  const tier = url.searchParams.get("tier");
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const size = Math.min(100, Math.max(1, Number(url.searchParams.get("size")) || 25));
  const where = [];
  const binds = [];
  if (q) {
    where.push("(l.key LIKE ? OR l.email LIKE ? OR l.payment_id LIKE ? OR l.customer_id LIKE ? OR l.note LIKE ?)");
    const like = `%${q}%`;
    binds.push(like, like, like, like, like);
  }
  if (status && status !== "all") {
    where.push("l.status = ?");
    binds.push(status);
  }
  if (tier && tier !== "all") {
    where.push("l.tier = ?");
    binds.push(tier);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM licenses l ${whereSql}`).bind(...binds).first()).n;
  const { results } = await env.DB.prepare(
    `SELECT ${LICENSE_COLUMNS}, (SELECT COUNT(*) FROM activations a WHERE a.license_id = l.id) AS seats FROM licenses l ${whereSql} ORDER BY l.created_at DESC LIMIT ? OFFSET ?`
  ).bind(...binds, size, (page - 1) * size).all();
  return json({ total, page, size, items: results.map(withSeats) });
}, "listLicenses");
var licenseDetail = /* @__PURE__ */ __name(async (env, id) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  const [activations, history, emails] = await Promise.all([
    env.DB.prepare("SELECT install_id, activated_at, last_seen_at, app_version, platform FROM activations WHERE license_id = ? ORDER BY last_seen_at DESC").bind(license.id).all(),
    env.DB.prepare("SELECT at, actor, action, detail FROM audit_log WHERE license_id = ? ORDER BY at DESC LIMIT 100").bind(license.id).all(),
    env.DB.prepare("SELECT at, to_email, kind, ok, error FROM email_log WHERE license_id = ? ORDER BY at DESC LIMIT 50").bind(license.id).all()
  ]);
  return json({ license, activations: activations.results, history: history.results, emails: emails.results });
}, "licenseDetail");
var parseExpiry = /* @__PURE__ */ __name((value) => {
  if (value === null || value === "" || value === void 0) return null;
  const ms = typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(ms) ? ms : void 0;
}, "parseExpiry");
var createLicense = /* @__PURE__ */ __name(async (request, env, actor) => {
  const body = await readJson(request);
  const tier = TIERS.has(body.tier) ? body.tier : "lifetime";
  const email = typeof body.email === "string" && body.email.includes("@") ? body.email.trim().toLowerCase() : null;
  const expiresAt = parseExpiry(body.expiresAt);
  if (expiresAt === void 0) return fail(400, "bad_expiry", "expiresAt must be a date or empty.");
  const maxInstalls = tier === "admin" ? 0 : body.maxInstalls === "" || body.maxInstalls == null ? null : Math.max(0, Number(body.maxInstalls) || 0);
  const now = Date.now();
  const id = crypto.randomUUID();
  const key = generateKey();
  await env.DB.prepare(
    "INSERT INTO licenses (id, key, email, payment_id, status, tier, max_installs, expires_at, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, key, email, `manual-${id}`, "active", tier, maxInstalls, expiresAt, body.note ?? null, now, now).run();
  await audit(env, actor, "license_created", id, { tier, email, maxInstalls, expiresAt });
  const license = await getLicense(env, id);
  let email_result = null;
  if (body.sendEmail !== false && email) email_result = await sendLicenseEmail(env, tier === "free" ? "downgraded" : "issued", license);
  return json({ license, email: email_result });
}, "createLicense");
var updateLicense = /* @__PURE__ */ __name(async (request, env, actor, id) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  const body = await readJson(request);
  const sets = [];
  const binds = [];
  const changes = {};
  let mailKind = null;
  if (body.tier !== void 0) {
    if (!TIERS.has(body.tier)) return fail(400, "bad_tier", "tier must be free, lifetime or admin.");
    if (body.tier !== license.tier) {
      sets.push("tier = ?");
      binds.push(body.tier);
      changes.tier = [license.tier, body.tier];
      const rank = { free: 0, lifetime: 1, admin: 2 };
      mailKind = rank[body.tier] > rank[license.tier] ? "upgraded" : "downgraded";
      if (body.tier === "admin") {
        sets.push("max_installs = 0", "expires_at = NULL");
      }
    }
  }
  if (body.status !== void 0) {
    if (!["active", "revoked"].includes(body.status)) return fail(400, "bad_status", "status must be active or revoked.");
    if (body.status !== license.status) {
      sets.push("status = ?", "revoked_at = ?");
      binds.push(body.status, body.status === "revoked" ? Date.now() : null);
      changes.status = [license.status, body.status];
      mailKind = body.status === "revoked" ? "revoked" : "restored";
    }
  }
  if (body.email !== void 0) {
    const email2 = body.email ? String(body.email).trim().toLowerCase() : null;
    if (email2 && !email2.includes("@")) return fail(400, "bad_email", "Email looks wrong.");
    sets.push("email = ?");
    binds.push(email2);
    changes.email = [license.email, email2];
  }
  if (body.maxInstalls !== void 0) {
    const value = body.maxInstalls === "" || body.maxInstalls === null ? null : Math.max(0, Number(body.maxInstalls) || 0);
    sets.push("max_installs = ?");
    binds.push(value);
    changes.maxInstalls = [license.max_installs, value];
  }
  if (body.expiresAt !== void 0) {
    const value = parseExpiry(body.expiresAt);
    if (value === void 0) return fail(400, "bad_expiry", "expiresAt must be a date or empty.");
    sets.push("expires_at = ?");
    binds.push(value);
    changes.expiresAt = [license.expires_at, value];
  }
  if (body.note !== void 0) {
    sets.push("note = ?");
    binds.push(body.note ? String(body.note).slice(0, 2e3) : null);
    changes.note = true;
  }
  if (!sets.length) return json({ license, email: null });
  sets.push("updated_at = ?");
  binds.push(Date.now());
  await env.DB.prepare(`UPDATE licenses SET ${sets.join(", ")} WHERE id = ?`).bind(...binds, license.id).run();
  await audit(env, actor, "license_updated", license.id, changes);
  const updated = await getLicense(env, license.id);
  const email = mailKind && body.sendEmail !== false ? await sendLicenseEmail(env, mailKind, updated) : null;
  return json({ license: updated, email });
}, "updateLicense");
var regenerateKey = /* @__PURE__ */ __name(async (request, env, actor, id) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  const body = await readJson(request);
  const key = generateKey();
  await env.DB.prepare("UPDATE licenses SET key = ?, updated_at = ? WHERE id = ?").bind(key, Date.now(), license.id).run();
  await env.DB.prepare("DELETE FROM activations WHERE license_id = ?").bind(license.id).run();
  await audit(env, actor, "key_regenerated", license.id, { old: license.key, new: key });
  const updated = await getLicense(env, license.id);
  const email = body.sendEmail !== false ? await sendLicenseEmail(env, "regenerated", updated) : null;
  return json({ license: updated, email });
}, "regenerateKey");
var resetSeats = /* @__PURE__ */ __name(async (request, env, actor, id) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  const body = await readJson(request);
  const result = await env.DB.prepare("DELETE FROM activations WHERE license_id = ?").bind(license.id).run();
  await audit(env, actor, "seats_reset", license.id, { removed: result.meta.changes });
  const updated = await getLicense(env, license.id);
  const email = body.sendEmail === true ? await sendLicenseEmail(env, "seats_reset", updated) : null;
  return json({ license: updated, removed: result.meta.changes, email });
}, "resetSeats");
var removeSeat = /* @__PURE__ */ __name(async (env, actor, id, installId) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  const result = await env.DB.prepare("DELETE FROM activations WHERE license_id = ? AND install_id = ?").bind(license.id, installId).run();
  await audit(env, actor, "seat_removed", license.id, { installId });
  return json({ ok: true, removed: result.meta.changes });
}, "removeSeat");
var sendEmail = /* @__PURE__ */ __name(async (request, env, actor, id) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  const body = await readJson(request);
  const kind = typeof body.kind === "string" ? body.kind : "issued";
  const result = await sendLicenseEmail(env, kind, license, { to: body.to, subject: body.subject, body: body.body, includeKey: body.includeKey });
  await audit(env, actor, "email_sent", license.id, { kind, to: result.to_email, ok: result.ok, error: result.error });
  return json({ email: result });
}, "sendEmail");
var deleteLicense = /* @__PURE__ */ __name(async (env, actor, id) => {
  const license = await getLicense(env, id);
  if (!license) return fail(404, "not_found", "No such license.");
  await env.DB.prepare("DELETE FROM activations WHERE license_id = ?").bind(license.id).run();
  await env.DB.prepare("DELETE FROM licenses WHERE id = ?").bind(license.id).run();
  await audit(env, actor, "license_deleted", license.id, { key: license.key, email: license.email });
  return json({ ok: true });
}, "deleteLicense");
var stats = /* @__PURE__ */ __name(async (env) => {
  const now = Date.now();
  const since30 = now - 30 * DAY;
  const [totals, tiers, seats, active7, active30, paid, daily, dailyAct, recent, emails, platforms, versions] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS licenses, SUM(status = 'active') AS active, SUM(status = 'revoked') AS revoked, SUM(created_at >= ?) AS new30, SUM(created_at >= ?) AS new7, SUM(created_at >= ?) AS new1 FROM licenses").bind(since30, now - 7 * DAY, now - DAY).first(),
    env.DB.prepare("SELECT tier, COUNT(*) AS n FROM licenses GROUP BY tier").all(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM activations").first(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM activations WHERE last_seen_at >= ?").bind(now - 7 * DAY).first(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM activations WHERE last_seen_at >= ?").bind(since30).first(),
    env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(amount_cents), 0) AS cents FROM licenses WHERE payment_id NOT LIKE 'manual-%'").first(),
    env.DB.prepare("SELECT (created_at / 86400000) * 86400000 AS day, COUNT(*) AS n, SUM(payment_id NOT LIKE 'manual-%') AS paid FROM licenses WHERE created_at >= ? GROUP BY day ORDER BY day").bind(since30).all(),
    env.DB.prepare("SELECT (activated_at / 86400000) * 86400000 AS day, COUNT(*) AS n FROM activations WHERE activated_at >= ? GROUP BY day ORDER BY day").bind(since30).all(),
    env.DB.prepare("SELECT at, actor, action, license_id, detail FROM audit_log ORDER BY at DESC LIMIT 15").all(),
    env.DB.prepare("SELECT COUNT(*) AS n, SUM(ok) AS ok FROM email_log WHERE at >= ?").bind(since30).first(),
    env.DB.prepare('SELECT COALESCE(platform, "unknown") AS platform, COUNT(*) AS n FROM activations GROUP BY platform ORDER BY n DESC').all(),
    env.DB.prepare('SELECT COALESCE(app_version, "unknown") AS version, COUNT(*) AS n FROM activations GROUP BY version ORDER BY n DESC LIMIT 8').all()
  ]);
  const price = Number(env.LIFETIME_PRICE_CENTS) || 7900;
  return json({
    generatedAt: now,
    licenses: totals,
    tiers: Object.fromEntries(tiers.results.map((r) => [r.tier, r.n])),
    seats: { total: seats.n, active7: active7.n, active30: active30.n },
    revenue: { paidLicenses: paid.n, cents: paid.cents || paid.n * price, estimated: !paid.cents },
    daily: daily.results,
    dailyActivations: dailyAct.results,
    recent: recent.results,
    emails30: emails,
    platforms: platforms.results,
    versions: versions.results
  });
}, "stats");
var auditList = /* @__PURE__ */ __name(async (request, env) => {
  const url = new URL(request.url);
  const limit = Math.min(500, Number(url.searchParams.get("limit")) || 100);
  const { results } = await env.DB.prepare("SELECT at, actor, action, license_id, detail FROM audit_log ORDER BY at DESC LIMIT ?").bind(limit).all();
  return json({ items: results });
}, "auditList");
var emailList = /* @__PURE__ */ __name(async (request, env) => {
  const url = new URL(request.url);
  const limit = Math.min(500, Number(url.searchParams.get("limit")) || 100);
  const { results } = await env.DB.prepare("SELECT at, to_email, kind, license_id, ok, error, provider_id FROM email_log ORDER BY at DESC LIMIT ?").bind(limit).all();
  return json({ items: results });
}, "emailList");
var webhookList = /* @__PURE__ */ __name(async (request, env) => {
  const url = new URL(request.url);
  const limit = Math.min(500, Number(url.searchParams.get("limit")) || 100);
  const { results } = await env.DB.prepare("SELECT id, type, received_at, payload FROM webhook_events ORDER BY received_at DESC LIMIT ?").bind(limit).all();
  return json({ items: results });
}, "webhookList");
var exportCsv = /* @__PURE__ */ __name(async (env) => {
  const { results } = await env.DB.prepare(`SELECT ${LICENSE_COLUMNS}, (SELECT COUNT(*) FROM activations a WHERE a.license_id = l.id) AS seats FROM licenses l ORDER BY l.created_at DESC`).all();
  const cols = ["id", "key", "email", "tier", "status", "seats", "max_installs", "expires_at", "payment_id", "customer_id", "amount_cents", "currency", "created_at", "revoked_at", "note"];
  const esc = /* @__PURE__ */ __name((v) => v == null ? "" : `"${String(v).replace(/"/g, '""')}"`, "esc");
  const lines = [cols.join(","), ...results.map((r) => cols.map((c) => esc(c.endsWith("_at") && r[c] ? new Date(r[c]).toISOString() : r[c])).join(","))];
  return new Response(lines.join("\n"), { headers: { ...CORS_HEADERS, "content-type": "text/csv", "content-disposition": 'attachment; filename="shipchamber-licenses.csv"' } });
}, "exportCsv");
var settings = /* @__PURE__ */ __name((env) => json({
  adminEmail: env.ADMIN_EMAIL ?? null,
  mailFrom: env.MAIL_FROM ?? null,
  mailConfigured: Boolean(env.RESEND_API_KEY),
  defaultMaxInstalls: Number(env.MAX_INSTALLS_PER_LICENSE) || 5,
  lifetimePriceCents: Number(env.LIFETIME_PRICE_CENTS) || 7900,
  checkoutUrl: env.CHECKOUT_URL ?? null,
  webhookConfigured: Boolean(env.DODO_WEBHOOK_SECRET)
}), "settings");
var handleAdmin = /* @__PURE__ */ __name(async (request, env, pathname) => {
  CORS_HEADERS = { ...CORS_HEADERS, "access-control-allow-origin": allowedOrigin(request, env) };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  const rest = pathname.replace(/^\/v1\/admin\/?/, "");
  const parts = rest.split("/").filter(Boolean);
  const method = request.method;
  if (method === "POST" && rest === "login") return login(request, env);
  const actor = await authenticate(request, env);
  if (!actor) return fail(401, "unauthorized", "Sign in first.");
  if (method === "POST" && rest === "logout") return logout(request, env);
  if (method === "GET" && rest === "me") return json({ email: actor });
  if (method === "GET" && rest === "stats") return stats(env);
  if (method === "GET" && rest === "settings") return settings(env);
  if (method === "GET" && rest === "audit") return auditList(request, env);
  if (method === "GET" && rest === "emails") return emailList(request, env);
  if (method === "GET" && rest === "webhooks") return webhookList(request, env);
  if (method === "GET" && rest === "licenses.csv") return exportCsv(env);
  if (parts[0] === "licenses") {
    const id = parts[1];
    if (!id && method === "GET") return listLicenses(request, env);
    if (!id && method === "POST") return createLicense(request, env, actor);
    if (id && parts.length === 2 && method === "GET") return licenseDetail(env, id);
    if (id && parts.length === 2 && method === "PATCH") return updateLicense(request, env, actor, id);
    if (id && parts.length === 2 && method === "DELETE") return deleteLicense(env, actor, id);
    if (id && parts[2] === "regenerate" && method === "POST") return regenerateKey(request, env, actor, id);
    if (id && parts[2] === "seats" && parts.length === 3 && method === "DELETE") return resetSeats(request, env, actor, id);
    if (id && parts[2] === "seats" && parts[3] && method === "DELETE") return removeSeat(env, actor, id, decodeURIComponent(parts[3]));
    if (id && parts[2] === "email" && method === "POST") return sendEmail(request, env, actor, id);
  }
  if (method === "POST" && rest === "license/issue") return createLicense(request, env, actor);
  if (method === "POST" && rest === "license/revoke") {
    const body = await readJson(request);
    const license = await getLicense(env, String(body.key ?? "").trim().toUpperCase());
    if (!license) return fail(404, "not_found", "No such license.");
    await env.DB.prepare("UPDATE licenses SET status = 'revoked', revoked_at = ?, updated_at = ? WHERE id = ?").bind(Date.now(), Date.now(), license.id).run();
    await audit(env, actor, "license_updated", license.id, { status: ["active", "revoked"] });
    return json({ ok: true, changed: 1 });
  }
  return fail(404, "not_found", "No such admin endpoint.");
}, "handleAdmin");

// src/index.js
var JSON_HEADERS2 = { "content-type": "application/json; charset=utf-8" };
var CORS_HEADERS2 = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, authorization"
};
var json2 = /* @__PURE__ */ __name((body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS2, ...CORS_HEADERS2, ...extra } }), "json");
var fail2 = /* @__PURE__ */ __name((status, code, error) => json2({ code, error }, status), "fail");
var KEY_PATTERN = /^SC-[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/;
var normalizeKey = /* @__PURE__ */ __name((value) => {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toUpperCase().replace(/\s+/g, "");
  return KEY_PATTERN.test(normalized) ? normalized : null;
}, "normalizeKey");
var readJson2 = /* @__PURE__ */ __name(async (request) => {
  try {
    const data = await request.json();
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}, "readJson");
var installIdOf = /* @__PURE__ */ __name((body) => typeof body?.installId === "string" && body.installId.length >= 8 && body.installId.length <= 128 ? body.installId : null, "installIdOf");
var findLicense = /* @__PURE__ */ __name((env, key) => env.DB.prepare("SELECT id, key, status, tier, max_installs, expires_at FROM licenses WHERE key = ?").bind(key).first(), "findLicense");
var licenseProblem = /* @__PURE__ */ __name((license) => {
  if (!license) return fail2(404, "invalid", "This license key was not found.");
  if (license.status !== "active") return fail2(403, "revoked", "This license has been revoked.");
  if (license.tier === "free") return fail2(403, "downgraded", "This license is on the Free plan.");
  if (license.expires_at && license.expires_at < Date.now()) return fail2(403, "expired", "This license has expired.");
  return null;
}, "licenseProblem");
var seatLimit = /* @__PURE__ */ __name((env, license) => {
  if (license.tier === "admin") return Infinity;
  if (license.max_installs === 0) return Infinity;
  if (license.max_installs != null) return license.max_installs;
  return Number(env.MAX_INSTALLS_PER_LICENSE) || 5;
}, "seatLimit");
var tierPayload = /* @__PURE__ */ __name((license) => ({ tier: "lifetime", plan: license.tier, licenseId: license.id, expiresAt: license.expires_at ?? null }), "tierPayload");
var clientMeta = /* @__PURE__ */ __name((request, body) => ({
  version: typeof body?.appVersion === "string" ? body.appVersion.slice(0, 32) : null,
  platform: typeof body?.platform === "string" ? body.platform.slice(0, 32) : (request.headers.get("user-agent") ?? "").slice(0, 32) || null
}), "clientMeta");
var licenseActivate = /* @__PURE__ */ __name(async (request, env) => {
  const body = await readJson2(request);
  const key = normalizeKey(body?.key);
  const installId = installIdOf(body);
  if (!key || !installId) return fail2(400, "invalid_key", "A license key and install id are required.");
  const license = await findLicense(env, key);
  const problem = licenseProblem(license);
  if (problem) return problem;
  const now = Date.now();
  const meta = clientMeta(request, body);
  const existing = await env.DB.prepare(
    "SELECT install_id FROM activations WHERE license_id = ? AND install_id = ?"
  ).bind(license.id, installId).first();
  if (!existing) {
    const { count } = await env.DB.prepare(
      "SELECT COUNT(*) AS count FROM activations WHERE license_id = ?"
    ).bind(license.id).first();
    const max = seatLimit(env, license);
    if (count >= max) {
      return fail2(409, "device_limit", `This license is already active on ${max} instances. Remove it from one of them first.`);
    }
    await env.DB.prepare(
      "INSERT INTO activations (license_id, install_id, activated_at, last_seen_at, app_version, platform) VALUES (?, ?, ?, ?, ?, ?)"
    ).bind(license.id, installId, now, now, meta.version, meta.platform).run();
  } else {
    await env.DB.prepare(
      "UPDATE activations SET last_seen_at = ?, app_version = COALESCE(?, app_version), platform = COALESCE(?, platform) WHERE license_id = ? AND install_id = ?"
    ).bind(now, meta.version, meta.platform, license.id, installId).run();
  }
  return json2(tierPayload(license));
}, "licenseActivate");
var licenseValidate = /* @__PURE__ */ __name(async (request, env) => {
  const body = await readJson2(request);
  const key = normalizeKey(body?.key);
  const installId = installIdOf(body);
  if (!key || !installId) return fail2(400, "invalid_key", "A license key and install id are required.");
  const license = await findLicense(env, key);
  const problem = licenseProblem(license);
  if (problem) return problem;
  const activation = await env.DB.prepare(
    "SELECT install_id FROM activations WHERE license_id = ? AND install_id = ?"
  ).bind(license.id, installId).first();
  if (!activation) return fail2(403, "invalid", "This license is not activated on this instance.");
  const meta = clientMeta(request, body);
  await env.DB.prepare(
    "UPDATE activations SET last_seen_at = ?, app_version = COALESCE(?, app_version), platform = COALESCE(?, platform) WHERE license_id = ? AND install_id = ?"
  ).bind(Date.now(), meta.version, meta.platform, license.id, installId).run();
  return json2(tierPayload(license));
}, "licenseValidate");
var licenseDeactivate = /* @__PURE__ */ __name(async (request, env) => {
  const body = await readJson2(request);
  const key = normalizeKey(body?.key);
  const installId = installIdOf(body);
  if (!key || !installId) return fail2(400, "invalid_key", "A license key and install id are required.");
  const license = await findLicense(env, key);
  if (license) {
    await env.DB.prepare("DELETE FROM activations WHERE license_id = ? AND install_id = ?").bind(license.id, installId).run();
  }
  return json2({ ok: true });
}, "licenseDeactivate");
var licenseClaim = /* @__PURE__ */ __name(async (request, env) => {
  const url = new URL(request.url);
  const paymentId = url.searchParams.get("payment_id") || url.searchParams.get("order_id") || url.searchParams.get("checkout_id");
  if (!paymentId || paymentId.length > 128) return fail2(400, "invalid", "payment_id is required.");
  const row = await env.DB.prepare(
    "SELECT key, email, status FROM licenses WHERE payment_id = ? OR checkout_id = ?"
  ).bind(paymentId, paymentId).first();
  if (!row) return fail2(404, "pending", "We have not received this payment yet. Give it a few seconds and refresh.");
  return json2({ key: row.key, email: row.email, status: row.status });
}, "licenseClaim");
var base64ToBytes = /* @__PURE__ */ __name((b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), "base64ToBytes");
var bytesToBase64 = /* @__PURE__ */ __name((bytes) => btoa(String.fromCharCode(...bytes)), "bytesToBase64");
var verifyStandardWebhook = /* @__PURE__ */ __name(async ({ secret, id, timestamp, signatureHeader, body }) => {
  if (!secret || !id || !timestamp || !signatureHeader) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1e3 - ts) > 5 * 60) return false;
  const rawSecret = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  const keyBytes = base64ToBytes(rawSecret);
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${timestamp}.${body}`));
  const expected = bytesToBase64(new Uint8Array(mac));
  return signatureHeader.split(" ").some((part) => {
    const [version, sig] = part.split(",");
    return version === "v1" && sig === expected;
  });
}, "verifyStandardWebhook");
var issueLicenseForPayment = /* @__PURE__ */ __name(async (env, payment) => {
  const paymentId = payment.payment_id;
  const existing = await env.DB.prepare("SELECT key FROM licenses WHERE payment_id = ?").bind(paymentId).first();
  if (existing) return existing.key;
  const key = generateKey();
  const id = crypto.randomUUID();
  const productId = Array.isArray(payment.product_cart) ? payment.product_cart[0]?.product_id ?? null : null;
  const email = payment.customer?.email ?? null;
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO licenses (id, key, email, customer_id, payment_id, product_id, status, tier, created_at, updated_at, amount_cents, currency) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    id,
    key,
    email,
    payment.customer?.customer_id ?? null,
    paymentId,
    productId,
    "active",
    "lifetime",
    now,
    now,
    Number.isFinite(Number(payment.total_amount)) ? Number(payment.total_amount) : null,
    payment.currency ?? null
  ).run();
  await env.DB.prepare("INSERT INTO audit_log (id, at, actor, action, license_id, detail) VALUES (?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), now, "dodo-webhook", "license_created", id, JSON.stringify({ paymentId, email, tier: "lifetime" })).run();
  await sendLicenseEmail(env, "issued", { id, key, email, tier: "lifetime" });
  return key;
}, "issueLicenseForPayment");
var dodoWebhook = /* @__PURE__ */ __name(async (request, env) => {
  const body = await request.text();
  const ok = await verifyStandardWebhook({
    secret: env.DODO_WEBHOOK_SECRET,
    id: request.headers.get("webhook-id"),
    timestamp: request.headers.get("webhook-timestamp"),
    signatureHeader: request.headers.get("webhook-signature"),
    body
  });
  if (!ok) return fail2(401, "bad_signature", "Webhook signature verification failed.");
  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return fail2(400, "bad_payload", "Body is not JSON.");
  }
  const eventId = request.headers.get("webhook-id");
  const seen = await env.DB.prepare("SELECT id FROM webhook_events WHERE id = ?").bind(eventId).first();
  if (seen) return json2({ ok: true, duplicate: true });
  await env.DB.prepare("INSERT INTO webhook_events (id, type, received_at, payload) VALUES (?, ?, ?, ?)").bind(eventId, String(event.type ?? ""), Date.now(), body.slice(0, 2e4)).run();
  const data = event.data ?? {};
  switch (event.type) {
    case "payment.succeeded": {
      if (env.DODO_PRODUCT_ID) {
        const inCart = Array.isArray(data.product_cart) && data.product_cart.some((item) => item.product_id === env.DODO_PRODUCT_ID);
        if (!inCart) return json2({ ok: true, ignored: "other_product" });
      }
      await issueLicenseForPayment(env, data);
      return json2({ ok: true });
    }
    case "refund.succeeded":
    case "dispute.won":
    case "dispute.accepted": {
      const paymentId = data.payment_id;
      if (paymentId) {
        await env.DB.prepare("UPDATE licenses SET status = 'revoked', revoked_at = ?, updated_at = ? WHERE payment_id = ?").bind(Date.now(), Date.now(), paymentId).run();
        const row = await env.DB.prepare("SELECT id, key, email, tier FROM licenses WHERE payment_id = ?").bind(paymentId).first();
        if (row) {
          await env.DB.prepare("INSERT INTO audit_log (id, at, actor, action, license_id, detail) VALUES (?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), Date.now(), "dodo-webhook", "license_updated", row.id, JSON.stringify({ status: ["active", "revoked"], reason: event.type })).run();
          await sendLicenseEmail(env, "revoked", row);
        }
      }
      return json2({ ok: true });
    }
    default:
      return json2({ ok: true, ignored: event.type });
  }
}, "dodoWebhook");
var updateCheck = /* @__PURE__ */ __name(async (request, env, ctx) => {
  const cache = caches.default;
  const cacheKey = new Request(`https://cache.shipchamber.internal/release/${env.GITHUB_REPO}`);
  let release = null;
  const cached = await cache.match(cacheKey);
  if (cached) {
    release = await cached.json();
  } else {
    const upstream = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/releases/latest`, {
      headers: { "user-agent": "shipchamber-api", accept: "application/vnd.github+json" }
    });
    if (upstream.ok) {
      release = await upstream.json();
      ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(release), {
        headers: { "content-type": "application/json", "cache-control": "public, max-age=600" }
      })));
    }
  }
  if (!release?.tag_name) return json2({ latestVersion: null, updateAvailable: false, nextSuggestedCheckInSec: 3600 });
  const body = await readJson2(request);
  const latestVersion = String(release.tag_name).replace(/^v/, "");
  const currentVersion = typeof body?.currentVersion === "string" ? body.currentVersion : null;
  return json2({
    latestVersion,
    updateAvailable: currentVersion ? compareVersions(latestVersion, currentVersion) > 0 : true,
    releaseNotes: `ShipChamber ${latestVersion} is available. See https://shipchamber.pages.dev/changelog for what changed.`,
    releaseNotesUrl: "https://shipchamber.pages.dev/changelog",
    downloadUrl: "https://shipchamber.pages.dev/download",
    nextSuggestedCheckInSec: 6 * 3600
  });
}, "updateCheck");
var compareVersions = /* @__PURE__ */ __name((a, b) => {
  const pa = a.split(/[.-]/).map((p) => Number.parseInt(p, 10) || 0);
  const pb = b.split(/[.-]/).map((p) => Number.parseInt(p, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d > 0 ? 1 : -1;
  }
  return 0;
}, "compareVersions");
var pushSend = /* @__PURE__ */ __name(async (_request, env) => {
  if (!env.APNS_KEY_ID) return fail2(501, "push_unavailable", "Push relay is not configured for this deployment.");
  return fail2(501, "push_unavailable", "Push relay is not configured for this deployment.");
}, "pushSend");
var creemWebhook = /* @__PURE__ */ __name(async (request, env) => {
  if (!env.CREEM_WEBHOOK_SECRET) return fail2(503, "not_configured", "Creem webhook is not configured.");
  const raw = await request.text();
  const signature = request.headers.get("creem-signature") || "";
  const hmacKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.CREEM_WEBHOOK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(raw));
  const expected = Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
  if (!timingSafeEqual(expected, signature)) return fail2(401, "bad_signature", "Invalid signature.");
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return fail2(400, "bad_json", "Invalid JSON.");
  }
  const type = event?.eventType;
  const obj = event?.object || {};
  if (type === "checkout.completed") {
    const order = obj.order || {};
    const product = obj.product || {};
    const customer = obj.customer || {};
    if (env.CREEM_PRODUCT_ID && product.id !== env.CREEM_PRODUCT_ID) return json2({ ok: true, ignored: "product" });
    if (order.status && order.status !== "paid") return json2({ ok: true, ignored: "status" });
    const paymentId = order.id || obj.id;
    if (!paymentId) return fail2(400, "bad_event", "Missing order id.");
    const existing = await env.DB.prepare("SELECT id FROM licenses WHERE payment_id = ? OR checkout_id = ?").bind(paymentId, obj.id || null).first();
    if (existing) return json2({ ok: true, duplicate: true, licenseId: existing.id });
    const id = crypto.randomUUID();
    const key = generateKey();
    const now = Date.now();
    const email = typeof customer.email === "string" ? customer.email.trim().toLowerCase() : null;
    const amount = Number(order.amount_paid ?? order.amount ?? 0) || null;
    const currency = order.currency || null;
    await env.DB.prepare(
      "INSERT INTO licenses (id, key, email, payment_id, checkout_id, status, tier, max_installs, expires_at, note, created_at, updated_at, amount_cents, currency) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, key, email, paymentId, obj.id || null, "active", "lifetime", null, null, "creem", now, now, amount, currency).run();
    await audit(env, "creem-webhook", "license_created", id, { email, paymentId, checkoutId: obj.id || null, amount, currency });
    const license = await getLicense(env, id);
    if (email) await sendLicenseEmail(env, "issued", license);
    return json2({ ok: true, licenseId: id });
  }
  if (type === "refund.created" || type === "dispute.created") {
    const order = obj.order || {};
    const paymentId = order.id;
    if (paymentId) {
      const row = await env.DB.prepare("SELECT id FROM licenses WHERE payment_id = ?").bind(paymentId).first();
      if (row) {
        const now = Date.now();
        await env.DB.prepare("UPDATE licenses SET status = 'revoked', revoked_at = ?, updated_at = ? WHERE id = ?").bind(now, now, row.id).run();
        await audit(env, "creem-webhook", "license_updated", row.id, { reason: type });
      }
    }
    return json2({ ok: true });
  }
  return json2({ ok: true, ignored: type || "unknown" });
}, "creemWebhook");
var index_default = {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/v1/admin")) return handleAdmin(request, env, pathname);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS2 });
    const post = request.method === "POST";
    if (pathname === "/" || pathname === "/health") return json2({ ok: true, service: "shipchamber-api" });
    if (post && pathname === "/v1/license/activate") return licenseActivate(request, env);
    if (post && pathname === "/v1/license/validate") return licenseValidate(request, env);
    if (post && pathname === "/v1/license/deactivate") return licenseDeactivate(request, env);
    if (request.method === "GET" && pathname === "/v1/license/claim") return licenseClaim(request, env);
    if (post && pathname === "/v1/webhooks/dodo") return dodoWebhook(request, env);
    if (post && pathname === "/v1/webhooks/creem") {
      const res = await creemWebhook(request, env);
      const headers = new Headers(res.headers);
      headers.set("cache-control", "no-store");
      return new Response(res.body, { status: res.status, headers });
    }
    if (post && pathname === "/v1/update/check") return updateCheck(request, env, ctx);
    if (post && pathname === "/v1/push/send") return pushSend(request, env);
    return fail2(404, "not_found", "No such endpoint.");
  }
};
export {
  index_default as default
};