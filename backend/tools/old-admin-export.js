/*
 * SAS Homecare: export everything from the OLD admin (admin.sashomecares.com) without sharing passwords.
 *
 * HOW TO USE
 * 1. Log in to https://admin.sashomecares.com/admin as usual (Super Admin).
 * 2. Press F12 (or right-click → Inspect) → "Console" tab.
 *    If Chrome asks, type:  allow pasting   and press Enter.
 * 3. Paste this whole file and press Enter. Wait for "Export finished".
 * 4. A file "sas-admin-export-YYYY-MM-DD.json" downloads. It contains patient data:
 *    store it safely, upload it only to the new server, and delete it afterwards.
 *
 * It only READS data (GET requests). Nothing is changed or deleted in the old admin.
 */
(async () => {
  const token = localStorage.getItem("accessToken");
  if (!token) { console.error("Not logged in: open the admin, log in, then run this again."); return; }

  const get = async (path) => {
    const res = await fetch(`/api/v1${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === false) throw new Error(`${path}: ${res.status} ${json.message || ""}`);
    return json;
  };
  const all = async (path) => {
    let page = 1, items = [];
    for (;;) {
      const j = await get(`${path}${path.includes("?") ? "&" : "?"}page=${page}&limit=100`);
      items = items.concat(Array.isArray(j.data) ? j.data : []);
      if (!j.meta || page >= j.meta.totalPages) break;
      page++;
    }
    return items;
  };
  const safe = async (label, fn, fallback) => {
    try { const v = await fn(); console.log(`✔ ${label}: ${Array.isArray(v) ? v.length : "ok"}`); return v; }
    catch (e) { console.warn(`✖ ${label}: ${e.message}`); return fallback; }
  };

  const out = { exportedAt: new Date().toISOString(), source: location.origin };
  out.appointments = await safe("appointments", () => all("/appointments"), []);
  out.test_bookings = await safe("test bookings", () => all("/test-bookings"), []);
  out.form_submissions = [];
  for (const type of ["contact", "bookings", "careers", "newsletter"]) {
    out.form_submissions.push(...(await safe(`forms/${type}`, () => all(`/forms/${type}`), [])));
  }
  out.testimonials = await safe("testimonials", () => all("/testimonials"), []);
  out.doctors = await safe("doctors", () => all("/doctors"), []);
  out.media = await safe("media", async () => (await get("/media")).data, []);
  out.services = await safe("services", () => all("/services"), []);
  out.packages = await safe("packages", () => all("/packages"), []);
  out.tests = await safe("tests", () => all("/tests"), []);
  out.categories = await safe("categories", () => all("/categories"), []);
  out.blogs = await safe("blogs", () => all("/blogs"), []);
  out.website = [];
  for (const section of ["homepage", "about", "contact", "faqs", "header", "footer", "seo", "social"]) {
    const s = await safe(`website/${section}`, async () => (await get(`/website/${section}`)).data, null);
    if (s) out.website.push({ id: section, section, ...s });
  }
  out.settings = await safe("settings", async () => (await get("/settings")).data, {});
  // Staff accounts are exported for the record only (no passwords). They are NOT imported.
  out.users = await safe("users (record only)", async () => (await all("/users")).map(({ name, email, role, status, createdAt }) => ({ name, email, role, status, createdAt })), []);
  out.counts = Object.fromEntries(Object.entries(out).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length]));

  const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `sas-admin-export-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.appendChild(a); a.click(); a.remove();
  console.log("Export finished", out.counts);
})();
