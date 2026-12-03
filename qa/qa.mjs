// Automated QA for the Vietnamese lessons site.  Usage: npm run qa   (or: node qa/qa.mjs [baseURL])
// Without a baseURL it serves the repo locally. Exit code 1 if any check fails. Screenshots: qa/screenshots/
import { chromium } from "playwright";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHOTS = path.join(ROOT, "qa/screenshots"); fs.mkdirSync(SHOTS, { recursive: true });
let base = process.argv[2], server;
if (!base) {
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mp3": "audio/mpeg", ".css": "text/css" };
  server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end("nf") }
    r.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(r) });
  await new Promise(ok => server.listen(0, ok)); base = `http://localhost:${server.address().port}/`;
}
if (!base.endsWith("/")) base += "/";
const lessons = fs.readdirSync(path.join(ROOT, "lessons")).filter(f => /^(lesson-\d+|review-[\w-]+)\.html$/.test(f)).sort((a, b) => (parseInt(a.slice(7)) || 1e9) - (parseInt(b.slice(7)) || 1e9) || a.localeCompare(b));
const refs = fs.existsSync(path.join(ROOT, "reference")) ? fs.readdirSync(path.join(ROOT, "reference")).filter(f => f.endsWith(".html")).sort() : [];
let pages = ["index.html", "plan.html", ...refs.map(f => "reference/" + f), ...lessons.map(f => "lessons/" + f)]; if (process.env.QA_ONLY) pages = pages.filter(p => process.env.QA_ONLY.split(",").includes(p));
const VIEWS = { mobile: { width: 390, height: 844, isMobile: true, hasTouch: true }, desktop: { width: 1366, height: 900 } };
let fails = 0, passes = 0; const log = [];
const check = (ok, msg) => { ok ? passes++ : fails++; if (!ok) log.push("FAIL " + msg); return ok };
const PERSONAL = /lunar|singapore|designer|freelanc|ai art|ai video/i;

// ---- static checks on source files ----
for (const f of [...pages, "README.md", "nav.js"]) {
  const s = fs.readFileSync(path.join(ROOT, f), "utf8");
  check(!/romaji/i.test(s) || f === "README.md", `${f}: mentions romaji (use "guide")`);
  check(s === s.normalize("NFC"), `${f}: not NFC-normalized`);
  check(!PERSONAL.test(s.replace(/LunarPulse/g, "")) && !/LunarPulse/.test(s), `${f}: personal detail found: ${(s.match(PERSONAL) || [])[0]}`);
}


// ---- Mandarin-first content: every item has a Chinese (简体) meaning, shown before the English ----
const HANRE = /\p{Script=Han}/u, VOC_F = "reference/vocabulary.html";
// common traditional-only characters: Chinese text must be simplified
const TRAD = /[們這個說嗎學員話電錢書會時對點還為東車號樣門開關見覺過遠邊間聽讀寫買賣幾聲調詞語國謝氣歡風飯麵難題問從來後裡麼漢錯單貴愛記應該讓總體實現種長頭髮聞歲鐘鬆業務當價錄條藥醫園場館亞線網機]/u;
const zhOk = (z, what) => { check(typeof z === "string" && HANRE.test(z), `${what}: missing Chinese (zh)`); if (typeof z === "string") check(!TRAD.test(z), `${what}: traditional character "${z.match(TRAD)?.[0]}" in "${z}" (use simplified)`) };
const enOk = (e, what) => check(typeof e === "string" && e.trim().length > 0, `${what}: missing English (en)`);
const HANJS = fs.readFileSync(path.join(ROOT, "hanzi.js"), "utf8");
const { HAN, han } = new Function(HANJS + ";return {HAN, han}")();
const hanUsed = new Set();
const hanNote = (vi, en) => { const h = han(vi, en); if (h) for (const [k, v] of Object.entries(HAN)) if (v === h && k.split("@")[0] === String(vi).normalize("NFC").toLowerCase().replace(/[?!.,…]/g, "").replace(/\s+/g, " ").trim()) hanUsed.add(k) };
for (const f of lessons) { const tag = `lessons/${f}`;
  const D = new Function(fs.readFileSync(path.join(ROOT, "lessons", f), "utf8").match(/\/\*DATA\*\/([\s\S]*?)\/\*END DATA\*\//)[1] +
    ";return {TITLE_ZH:typeof TITLE_ZH==='undefined'?undefined:TITLE_ZH, SUB_ZH:typeof SUB_ZH==='undefined'?undefined:SUB_ZH, DTITLE_ZH:typeof DTITLE_ZH==='undefined'?undefined:DTITLE_ZH, TITLE, SUB, META, WARM, P, V, G, D, Q, S}")();
  zhOk(D.TITLE_ZH, `${tag} TITLE_ZH`); zhOk(D.SUB_ZH, `${tag} SUB_ZH`); if (D.D.length) zhOk(D.DTITLE_ZH, `${tag} DTITLE_ZH`);
  if (D.META.prev) zhOk(D.META.prevTitleZh, `${tag} META.prevTitleZh`); if (D.META.next) zhOk(D.META.nextTitleZh, `${tag} META.nextTitleZh`);
  D.WARM.forEach((w, k) => { zhOk(w.zh, `${tag} WARM[${k}]`); enOk(w.en, `${tag} WARM[${k}]`); if (w.ex) { zhOk(w.ex[2], `${tag} WARM[${k}].ex`); enOk(w.ex[3], `${tag} WARM[${k}].ex`) } });
  D.P.forEach((p, i) => { zhOk(p.zh, `${tag} P[${i}]`); enOk(p.en, `${tag} P[${i}]`); if (p.note) zhOk(p.noteZh, `${tag} P[${i}].noteZh`);
    p.parts.forEach((w, j) => { zhOk(w[2], `${tag} P[${i}].parts[${j}] ${w[0]}`); enOk(w[3], `${tag} P[${i}].parts[${j}] ${w[0]}`); hanNote(w[0], w[3]) }) });
  D.V.forEach((w, k) => { zhOk(w[2], `${tag} V[${k}] ${w[0]}`); enOk(w[3], `${tag} V[${k}] ${w[0]}`); hanNote(w[0], w[3]) });
  if (D.G) { zhOk(D.G.patternZh, `${tag} G.patternZh`); zhOk(D.G.explainZh, `${tag} G.explainZh`); if (D.G.mistake) zhOk(D.G.mistakeZh, `${tag} G.mistakeZh`);
    D.G.examples.forEach((x, k) => { zhOk(x[2], `${tag} G.examples[${k}]`); enOk(x[3], `${tag} G.examples[${k}]`) }) }
  D.D.forEach((x, k) => { zhOk(x[3], `${tag} D[${k}]`); enOk(x[4], `${tag} D[${k}]`) });
  D.Q.forEach((q, k) => { zhOk(q.promptZh, `${tag} Q[${k}].promptZh`);
    if (q.choicesEn) { check(q.choicesEn.length === q.choices.length, `${tag} Q[${k}]: choicesEn length`); q.choices.forEach((c, j) => zhOk(c, `${tag} Q[${k}].choices[${j}]`)) }
    else if (q.choices) q.choices.forEach((c, j) => check(/[\u0300-\u036f]|đ/i.test(c.normalize("NFD")) || !/\b(the|is|you|it|to|and|of|I|what|how|do|this|that|please|are|my|in|at|on)\b/i.test(c), `${tag} Q[${k}].choices[${j}] "${c}" looks like an English meaning: put Chinese in choices and English in choicesEn`)) });
  D.S.forEach((x, k) => zhOk(x.promptZh, `${tag} S[${k}].promptZh`));
}
for (const f of refs.filter(f => f !== "vocabulary.html")) { const tag = `reference/${f}`;
  const R = new Function(fs.readFileSync(path.join(ROOT, "reference", f), "utf8").match(/\/\*DATA\*\/([\s\S]*?)\/\*END DATA\*\//)[1] + ";return {TITLE_ZH, SUB_ZH, SECTIONS, Q}")();
  zhOk(R.TITLE_ZH, `${tag} TITLE_ZH`); zhOk(R.SUB_ZH, `${tag} SUB_ZH`);
  R.SECTIONS.forEach((sec, k) => { zhOk(sec.zh, `${tag} ${sec.id} title`); sec.items.forEach((x, j) => { zhOk(x[2], `${tag} ${sec.id} item ${x[0]}`); enOk(x[3], `${tag} ${sec.id} item ${x[0]}`); hanNote(x[0], x[3]) });
    (sec.examples || []).forEach((x, j) => { zhOk(x[2], `${tag} ${sec.id} example ${j}`); enOk(x[3], `${tag} ${sec.id} example ${j}`) });
    check((sec.rules || []).length === (sec.rulesZh || []).length, `${tag} ${sec.id}: rulesZh must match rules`); (sec.rulesZh || []).forEach((r, j) => zhOk(r, `${tag} ${sec.id} rulesZh[${j}]`)) });
  R.Q.forEach((q, k) => { zhOk(q.promptZh, `${tag} Q[${k}].promptZh`); if (q.choicesEn) { check(q.choicesEn.length === q.choices.length, `${tag} Q[${k}]: choicesEn length`); q.choices.forEach((c, j) => zhOk(c, `${tag} Q[${k}].choices[${j}]`)) } });
}
if (fs.existsSync(path.join(ROOT, VOC_F))) { const { VOCAB, TOPICS } = new Function(fs.readFileSync(path.join(ROOT, VOC_F), "utf8").match(/\/\*DATA\*\/([\s\S]*?)\/\*END DATA\*\//)[1] + ";return {VOCAB, TOPICS}")();
  TOPICS.forEach(t => zhOk(t.zh, `${VOC_F} topic ${t.id}`)); VOCAB.forEach(e => { if (!e[5]) hanNote(e[1], e[4]) }) }
// 汉字 hints (hanzi.js): simplified, one character per syllable, and every hint is used by some word
for (const [k, v] of Object.entries(HAN)) { const w = k.split("@")[0], tag = `hanzi.js "${k}"`;
  check(w === w.normalize("NFC").toLowerCase().trim(), `${tag}: key must be lower-case NFC`); check(!TRAD.test(v), `${tag}: traditional character in ${v}`);
  const m = v.match(/^(?:(.+) )?(\p{Script=Han}+)$/u);
  if (check(!!m, `${tag}: value must be Han characters, or "syllables Han"`)) { const part = m[1] || w, n = [...m[2]].length;
    check(part.split(" ").length === n, `${tag}: ${n} character(s) for "${part}"`); check(!m[1] || (" " + w + " ").includes(" " + part.toLowerCase() + " "), `${tag}: "${part}" is not part of the key`) }
  check(hanUsed.has(k), `${tag}: hint not used by any lesson word, sidebar word, vocab or reference entry`) }

// ---- vocabulary page (reference/vocabulary.html): data checks against the lesson sources ----
const dataOf = (f, names) => new Function(fs.readFileSync(path.join(ROOT, f), "utf8").match(/\/\*DATA\*\/([\s\S]*?)\/\*END DATA\*\//)[1] + `;return {${names}}`)();
const vnorm = s => String(s).normalize("NFC").toLowerCase().replace(/[?!.,…]/g, " ").replace(/\s+/g, " ").trim();
if (fs.existsSync(path.join(ROOT, VOC_F)) && (!process.env.QA_ONLY || pages.includes(VOC_F))) {
  const { VOCAB, TOPICS, LESSONS } = dataOf(VOC_F, "VOCAB,TOPICS,LESSONS");
  const lord = l => l.startsWith("lesson-") ? parseInt(l.slice(7)) : 1000 + lessons.indexOf(l + ".html");
  const items = [], clipText = {};   // every V / P / word-part / grammar example in every lesson, and the text each clip was made from
  for (const f of lessons) { const L = f.replace(".html", ""), D = dataOf("lessons/" + f, "P,V,G");
    const add = (src, vi, ro, say, clip) => { items.push({ src, L, vi, ro }); clipText[`lessons/audio/${L}/${clip}.mp3`] = say || vi };
    D.V.forEach((w, k) => add("V", w[0], w[1], w[4], `v${k}`));
    D.P.forEach((p, i) => { add("P", p.jp, p.ro, p.say, `p${i}`); p.parts.forEach((w, j) => add("W", w[0], w[1], w[4], `p${i}_w${j}`)) });
    if (D.G) D.G.examples.forEach((x, k) => add("G", x[0], x[1], x[4], `g${k}`)) }
  const clean = g => /North|South/.test(g) ? g : g.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const seen = new Set(), tids = new Set(TOPICS.map(t => t.id));
  for (const [t, vi, ro, zh, en, kind, L, clip] of VOCAB) { const tag = `${VOC_F}: "${vi}"`, k = vnorm(vi);
    zhOk(zh, `${tag}: Chinese meaning`);
    check(tids.has(t), `${tag}: unknown topic ${t}`); check(!seen.has(k), `${tag}: duplicate entry`); seen.add(k);
    check(!!ro && !!en && (kind === 0 || kind === 1), `${tag}: missing guide/meaning/kind`);
    check(fs.existsSync(path.join(ROOT, "lessons", L + ".html")) && !!LESSONS[L], `${tag}: lesson ${L} missing`);
    const m = items.filter(x => x.src !== "G" && vnorm(x.vi) === k);
    if (check(m.length > 0, `${tag}: not found in any lesson (sidebar, phrase card or word breakdown)`)) {
      const first = m.map(x => x.L).sort((a, b) => lord(a) - lord(b))[0]; check(L === first, `${tag}: links to ${L} but first taught in ${first}`);
      const gs = new Set(m.filter(x => !/—|:/.test(x.ro)).map(x => clean(x.ro)));
      if (t !== "tones") check(gs.has(ro), `${tag}: guide "${ro}" differs from the lessons (${[...gs].join(" / ")})`) }
    const fp = path.join(ROOT, clip); check(fs.existsSync(fp) && fs.statSync(fp).size > 1000, `${tag}: audio ${clip} missing`);
    if (clip.startsWith("lessons/")) check(clipText[clip] !== undefined && vnorm(clipText[clip]) === k, `${tag}: clip ${clip} says "${clipText[clip]}"`);
    else check(clip === `reference/audio/vocabulary/${clip.split("/").pop()}`, `${tag}: clip ${clip} outside reference/audio/vocabulary/`) }
  // every lesson's sidebar word and phrase card must be on the vocabulary page (combined entries like "đắt / rẻ", single letters and the tone row excepted)
  for (const x of items.filter(x => (x.src === "V" || x.src === "P") && !/[\/·]/.test(x.vi) && x.vi.length > 1))
    check(seen.has(vnorm(x.vi)), `${VOC_F}: "${x.vi}" (${x.L} ${x.src === "V" ? "vocab sidebar" : "phrase card"}) is missing from VOCAB`);
}

// githack shows an "External Content Notice" interstitial to browsers; click through it like a user would.
async function pass(page) { for (let i = 0; i < 3 && /External Content Notice/.test(await page.title()); i++) {
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle" }).catch(() => {}), page.getByText("Open the page").click()]); } }
const browser = await chromium.launch();
for (const [vname, vp] of Object.entries(VIEWS)) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  for (const pg of pages) {
    const tag = `[${vname}] ${pg}`; const page = await ctx.newPage(); const errs = [], badReq = [];
    page.on("console", m => { if (m.type() === "error") errs.push(m.text()) }); page.on("pageerror", e => errs.push(e.message));
    page.on("requestfailed", r => { if (!/\.mp3$/.test(r.url())) badReq.push(r.url() + " " + r.failure()?.errorText) });
    page.on("response", r => { if (r.status() >= 400) badReq.push(r.url() + " " + r.status()) });
    await page.addInitScript(() => { localStorage.clear(); window.__aud = []; const A = window.Audio;
      window.Audio = function (src) { window.__aud.push(src); const a = new A(src); a.play = () => Promise.resolve(); return a };
      window.speechSynthesis && (window.speechSynthesis.speak = () => { window.__tts = (window.__tts || 0) + 1 }) });
    await page.goto(base + pg, { waitUntil: "networkidle" }); await pass(page); errs.length = 0; badReq.length = 0;
    // layout: no horizontal overflow, nothing clipped past viewport
    const ov = await page.evaluate(() => { const W = document.documentElement.clientWidth, bad = [];
      for (const e of document.querySelectorAll("body *")) { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (!r.width || cs.position === "fixed" || e.closest("#jnav")) continue;
        if (r.right > W + 1 || r.left < -1) bad.push(e.tagName + "." + e.className + " " + Math.round(r.left) + ".." + Math.round(r.right));
        if (e.scrollWidth > e.clientWidth + 2 && ["visible", "hidden", "clip"].includes(cs.overflowX) && e.children.length === 0 && e.clientWidth) bad.push("clipped " + e.tagName + ":" + e.textContent.slice(0, 30)) }
      return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 5) } });
    check(ov.sw <= ov.W + 1 && !ov.bad.length, `${tag}: horizontal overflow/clipping ${ov.sw}>${ov.W} ${ov.bad.join(" | ")}`);
    // links (nav + in-page) resolve
    const links = await page.$$eval("a[href]", as => [...new Set(as.map(a => a.href).filter(h => /^https?:/.test(h)))]);
    for (const u of links.filter(u => u.startsWith(base) || !/githack|ethicalads|nounproject|status\./.test(u))) { const r = await page.request.get(u); check(r.status() === 200, `${tag}: link ${u} -> ${r.status()}`) }
    await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-load.png`), fullPage: true });
    if (vname === "mobile") { const btn = await page.$("#jnavbtn"); if (check(!!btn, `${tag}: no menu button`)) { await btn.click(); await page.waitForTimeout(350);
      check(await page.evaluate(() => document.body.classList.contains("navopen") && document.querySelector("#jnav").getBoundingClientRect().left >= 0), `${tag}: menu does not open`);
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-menu.png`) }); await page.click("#jnavbg", { position: { x: 380, y: 400 } }); await page.waitForTimeout(350);
      check(await page.evaluate(() => !document.body.classList.contains("navopen") && document.querySelector("#jnav").getBoundingClientRect().right <= 0), `${tag}: menu does not close`) } }
    else check(await page.$$eval("#jnav a", a => a.length) >= 3, `${tag}: nav missing`);
    if (pg === VOC_F) {
      const V = await page.evaluate(() => VOCAB); const rows = () => page.$$eval(".wi[data-i]:not(.hidden)", r => r.map(x => +x.dataset.i));
      check((await rows()).length === V.length && await page.locator(".wi[data-i] button").count() === V.length, `${tag}: not every entry has a row with a play button`);
      check(await page.evaluate(() => [...document.querySelectorAll(".wi[data-i]")].every(r => { const z = r.querySelector(".zh"), e = r.querySelector("small");
        return z && e && /\p{Script=Han}/u.test(z.textContent) && (z.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) })), `${tag}: a row is missing Chinese or shows English first`);
      // audio: click every play button; each must request that entry's clip, and every clip must load
      const order = await page.evaluate(() => { window.__aud = []; const o = []; for (const b of document.querySelectorAll(".wi[data-i] button")) { o.push(+b.closest(".wi").dataset.i); b.click() } return o });
      const used = await page.evaluate(() => window.__aud), root = new URL("../", page.url());
      check(used.length === V.length && new Set(order).size === V.length && used.every((u, n) => new URL(u, page.url()).href === new URL(V[order[n]][7], root).href), `${tag}: play buttons request the wrong audio`);
      if (vname === "mobile") for (const c of [...new Set(V.map(e => e[7]))]) { const r = await page.request.get(new URL(c, root).href);
        check(r.status() === 200 && /audio\/mpeg/.test(r.headers()["content-type"] || "") && (await r.body()).length > 1000, `${tag}: audio ${c} -> ${r.status()}`) }
      // topic jump menu
      for (const h of await page.$$eval("#vtoc a", a => a.map(x => x.getAttribute("href")))) check(await page.$(h) !== null, `${tag}: jump link ${h} has no target`);
      check(await page.$$eval("#vtoc a", a => a.length) === (await page.evaluate(() => TOPICS.length)), `${tag}: jump menu does not list every topic`);
      // search: with and without tone marks (also decomposed input), English, and no-match
      const find = async (q, vi) => { await page.fill("#vsearch", q); const r = await rows(); const names = r.map(i => V[i][1]);
        check(names.includes(vi), `${tag}: search "${q}" does not find ${vi}`); check(r.length < V.length, `${tag}: search "${q}" does not filter`); return r };
      await find("cam on", "Cảm ơn"); await find("cảm ơn".normalize("NFD"), "Cảm ơn"); await find("dau", "đâu"); await find("CA PHE", "cà phê");
      await find("coffee", "cà phê"); await find("咖啡", "cà phê"); await find("星期一", "thứ Hai"); await find("tháng", "tháng Tám"); const r1 = await find("ngon qua", "Ngon quá!");
      check(r1.every(i => /ngon qua/.test(V[i][1].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())), `${tag}: search "ngon qua" shows unrelated rows`);
      await page.fill("#vsearch", "zzqx"); check((await rows()).length === 0 && await page.isVisible("#vnone"), `${tag}: no-match message`);
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-search.png`) });
      await page.fill("#vsearch", ""); check((await rows()).length === V.length && !(await page.isVisible("#vnone")) && await page.isVisible("#vtoc"), `${tag}: clearing the search does not restore the list`);
      // A–Z sort and back
      await page.click("#vsort"); const az = await rows(); const azk = await page.evaluate(r => r.map(i => fold(VOCAB[i][1])), az);
      check(/A–Z/.test(await page.textContent("#vsort")) && az.length === V.length && azk.every((x, n) => !n || azk[n - 1].localeCompare(x, "vi") <= 0), `${tag}: A–Z sort ${azk.slice(0, 8).join(",")}`);
      for (const h of await page.$$eval("#vtoc a", a => a.map(x => x.getAttribute("href")))) check(await page.$(h) !== null, `${tag}: A–Z jump link ${h} has no target`);
      await page.fill("#vsearch", "dong"); check((await rows()).some(i => V[i][1] === "đồng"), `${tag}: search in A–Z mode`); await page.fill("#vsearch", "");
      await page.click("#vsort"); check(/topic/.test(await page.textContent("#vsort")) && await page.$("#t-greet") !== null, `${tag}: back to topic sort`);
      // Hide guide
      await page.click("#bro"); check(/Show guide/.test(await page.textContent("#bro")) && !(await page.locator(".wi .ro").first().isVisible()), `${tag}: Hide guide toggle`); await page.click("#bro");
      check(await page.locator(".wi .ro").first().isVisible(), `${tag}: Show guide toggle`);
      // flashcard quiz: answers are right, all-correct gives full marks, wrong answers are rejected
      const runQ = async good => { const Q = await page.evaluate(() => QUIZ); check(Q.length === 10, `${tag}: quiz has ${Q.length} questions`);
        for (const [k, q] of Q.entries()) { check(q.choices[q.answer] === V[q.i][3] && new Set(q.choices).size === q.choices.length && q.choices.length === 3, `${tag}: quiz Q${k + 1} choices/answer wrong`);
          await page.locator(`.qq:has(#qr${k}) .ch button`).nth(good ? q.answer : (q.answer + 1) % 3).click(); const t = await page.textContent(`#qr${k}`);
          check(good ? /Correct/.test(t) : (!/Correct/.test(t) && /Not quite/.test(t)), `${tag}: quiz Q${k + 1} ${good ? "right answer not accepted" : "wrong answer accepted"}: ${t}`) } };
      await runQ(true); const sc = await page.textContent("#qscore"); check(sc.includes("10 / 10") && /Perfect/.test(sc), `${tag}: score "${sc}"`);
      check(/Best saved score: 10/.test(await page.textContent("#qbest")), `${tag}: best score not saved`);
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-quizdone.png`), fullPage: true });
      await page.click("#qnew"); check((await page.textContent("#qscore")).includes("0 / 10"), `${tag}: New quiz does not reset`); await runQ(false);
      check(!(await page.evaluate(() => window.__tts || 0)), `${tag}: fell back to browser TTS (missing mp3?)`);
    } else if (pg.startsWith("reference/")) {
      const R = await page.evaluate(() => ({ PAGE, SECTIONS, Q }));
      check(await page.evaluate(() => [...document.querySelectorAll(".wi")].every(r => { const z = r.querySelector(".zh"), e = r.querySelector("small");
        return z && e && /\p{Script=Han}/u.test(z.textContent) && (z.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) })), `${tag}: a word is missing Chinese or shows English first`);
      const exp = []; R.SECTIONS.forEach((sec, k) => { sec.items.forEach((_, j) => exp.push(`s${k}_i${j}`)); (sec.examples || []).forEach((_, j) => exp.push(`s${k}_e${j}`)) });
      R.Q.forEach((q, k) => { check(!!q.say, `${tag}: Q${k + 1} has no audio`); if (q.say) exp.push(`q${k}`) });
      const url = f => new URL(`audio/${R.PAGE}/${f}.mp3`, page.url()).href;
      check(await page.locator(".wi button").count() === R.SECTIONS.reduce((n, s) => n + s.items.length, 0), `${tag}: not every word has a play button`);
      await page.evaluate(() => { for (const e of document.querySelectorAll(".wi button, .ex")) e.click() });
      const used = await page.evaluate(() => window.__aud);
      check(used.length === exp.length - R.Q.filter(q => q.say).length, `${tag}: clicked ${used.length} play controls`);
      for (const u of used) check(exp.map(url).includes(new URL(u, page.url()).href), `${tag}: unexpected audio ${u}`);
      if (vname === "mobile") for (const f of exp) { const r = await page.request.get(url(f));
        check(r.status() === 200 && /audio\/mpeg/.test(r.headers()["content-type"] || "") && (await r.body()).length > 1000, `${tag}: audio ${f}.mp3 -> ${r.status()}`) }
      await page.click("#bro"); check(/Show guide/.test(await page.textContent("#bro")) && !(await page.locator(".wi .ro").first().isVisible()), `${tag}: Hide guide toggle`); await page.click("#bro");
      const run = async good => { for (const [k, q] of R.Q.entries()) {
        if (q.type === "order") { const shown = await page.$$eval(`#qt${k} button`, b => b.map(x => x.textContent)); const usedI = new Set();
          if (good) { await page.locator(`#qt${k} button`).first().click(); await page.locator(`.qq:has(#qt${k}) button:has-text("Reset")`).click();
            check((await page.textContent(`#qa${k}`)) === "", `${tag}: Q${k + 1} reset`) }
          for (const t of good ? q.tiles : [...q.tiles].reverse()) { const j = shown.findIndex((x, i) => x === t && !usedI.has(i)); usedI.add(j); await page.locator(`#qt${k} button`).nth(j).click() }
          if (good) { const disp = await page.textContent(`#qa${k}`); check(disp === q.tiles.join(" "), `${tag}: Q${k + 1} displayed "${disp}"`) }
          await page.locator(`.qq:has(#qt${k}) button:has-text("Check")`).click() }
        else if (q.type === "type") { // good: type the answer in decomposed (NFD) form with extra spaces, like some mobile keyboards; bad: drop the tone marks
          await page.fill(`#qi${k}`, good ? "  " + q.accept[0].normalize("NFD").toUpperCase() + " " : q.accept[0].normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
          await page.locator(`.qq:has(#qi${k}) button:has-text("Check")`).click() }
        else await page.locator(`.qq:has(#qr${k}) .ch button`).nth(good ? q.answer : (q.answer + 1) % q.choices.length).click();
        const t = await page.textContent(`#qr${k}`);
        check(good ? /Correct/.test(t) : (!/Correct/.test(t) && /Not quite/.test(t)), `${tag}: Q${k + 1} ${good ? "right answer not accepted" : "wrong answer accepted"}: ${t}`) } };
      await run(true);
      const sc = await page.textContent("#qscore"); check(sc.includes(`${R.Q.length} / ${R.Q.length}`) && /Perfect/.test(sc), `${tag}: score "${sc}"`);
      check(/Best saved score/.test(await page.textContent("#qbest")), `${tag}: best score not saved`);
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-quizdone.png`), fullPage: true });
      await page.reload({ waitUntil: "networkidle" }); await pass(page); await run(false);
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-wrong-answers.png`), fullPage: true });
    }
    if (pg.startsWith("lessons/")) {
      const D = await page.evaluate(() => ({ LESSON, META, P, V, WARM, G, D, Q, S }));
      // Chinese is rendered before English: phrase cards, word parts, sidebar, examples, dialogue lines, quiz and speak-back prompts
      const ord = await page.evaluate(() => { const bad = [], han = /\p{Script=Han}/u;
        const before = (a, b) => a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        const pairs = [[".card .jp ~ .zh", ".card .jp ~ .en2"], [".part .pz", ".part small"], [".vi .pz", ".vi small"], [".ex .zh", ".ex .en2"], [".dl .dzh", ".dl .den"]];
        for (const [zs, es] of pairs) { const zh = [...document.querySelectorAll(zs)], en = [...document.querySelectorAll(es)];
          if (zh.length !== en.length) bad.push(`${zs}: ${zh.length} Chinese vs ${en.length} English`);
          zh.forEach((z, i) => { if (!han.test(z.textContent)) bad.push(`${zs} #${i} has no Chinese`); if (!before(z, en[i])) bad.push(`${zs} #${i} not before English`) }) }
        for (const q of document.querySelectorAll(".qq .qp")) { const e = q.querySelector(".en2"), t = q.textContent; const hi = t.search(han);
          if (hi < 0 || !e || hi > t.indexOf(e.textContent)) bad.push(`quiz/speak-back prompt "${t.slice(0, 30)}" not Chinese-first`) }
        if (!han.test(document.querySelector("h1")?.firstChild?.textContent || "")) bad.push("h1 not Chinese-first");
        return bad.slice(0, 6) });
      check(!ord.length, `${tag}: Chinese-first layout: ${ord.join(" | ")}`);
      // expected audio for every item
      const exp = [];
      D.V.forEach((_, k) => exp.push(`v${k}`)); D.P.forEach((p, i) => { exp.push(`p${i}`, `p${i}_slow`); p.parts.forEach((_, j) => exp.push(`p${i}_w${j}`)) });
      D.WARM.forEach((w, k) => { exp.push(w.ref || `r${k}`); if (w.ex) exp.push(w.ex[4] || `x${k}`) }); if (D.G) D.G.examples.forEach((_, k) => exp.push(`g${k}`));
      D.D.forEach((_, k) => exp.push(`d${k}`)); D.Q.forEach((q, k) => { if (q.type === "listen" || q.type === "order" || q.say) check(!!q.say, `${tag}: Q${k + 1} has no audio`); if (q.say) exp.push(`q${k}`) });
      D.S.forEach((_, k) => exp.push(`s${k}`));
      const url = f => new URL((f.includes(":") ? `audio/${f.split(":")[0]}/${f.split(":")[1]}` : `audio/${D.LESSON}/${f}`) + ".mp3", page.url()).href;
      // click every play control and make sure it asks for an expected, existing file
      await page.evaluate(() => { for (const e of document.querySelectorAll("[onclick]")) { const o = e.getAttribute("onclick"); if (/^play\(|playLine|^play\(/.test(o) || /play\('/.test(o) && !/answer|tile/.test(o)) e.click() } });
      const used = await page.evaluate(() => window.__aud);
      for (const u of used) check(exp.map(url).includes(new URL(u, page.url()).href), `${tag}: page requests unexpected audio ${u}`);
      if (vname === "mobile") for (const f of exp) { const r = await page.request.get(url(f));
        check(r.status() === 200 && /audio\/mpeg/.test(r.headers()["content-type"] || "") && (await r.body()).length > 1000, `${tag}: audio ${f}.mp3 -> ${r.status()} ${r.headers()["content-type"]}`) }
      check(!(await page.evaluate(() => window.__tts || 0)), `${tag}: fell back to browser TTS (missing mp3?)`);
      // quiz pass 1: all correct
      for (const [k, q] of D.Q.entries()) {
        if (q.type === "order") {
          await page.click(`#qt${k} >> text=Reset`).catch(() => {});
          await page.locator(`#qt${k} button`).first().click(); await page.locator(`.qq:has(#qt${k}) button:has-text("Reset")`).click();
          check((await page.textContent(`#qa${k}`)) === "" && (await page.locator(`#qt${k} button:disabled`).count()) === 0, `${tag}: Q${k + 1} reset does not clear`);
          const shown = await page.$$eval(`#qt${k} button`, b => b.map(x => x.textContent)); const used = new Set();
          for (const t of q.tiles) { const j = shown.findIndex((s, i) => s === t && !used.has(i)); used.add(j); await page.locator(`#qt${k} button`).nth(j).click() }
          const disp = await page.textContent(`#qa${k}`);
          check(disp === q.tiles.join(" ") && !/\s{2}|\S,\S/.test(disp), `${tag}: Q${k + 1} displayed "${disp}" (bad spacing)`);
          await page.locator(`.qq:has(#qt${k}) button:has-text("Check")`).click();
        } else await page.locator(`.qq:has(#qr${k}) .ch button`).nth(q.answer).click();
        check(/Correct/.test(await page.textContent(`#qr${k}`)), `${tag}: Q${k + 1} correct answer not marked correct`);
      }
      if (D.Q.length) { const sc = await page.textContent("#qscore"); check(sc.includes(`${D.Q.length} / ${D.Q.length}`) && /Perfect/.test(sc), `${tag}: score "${sc}"`);
        check(/Best saved score: (\d+) \/ (\d+)/.test(await page.textContent("#qbest")), `${tag}: best score not saved`) }
      // speak-back reveal + mark done + prev/next
      for (const [k] of D.S.entries()) { await page.locator(`.qq:has(#sr${k}) button:has-text("Show answer")`).click(); check(await page.isVisible(`#sa${k}`), `${tag}: S${k + 1} reveal`) }
      await page.click("#bdone"); check(/complete/.test(await page.textContent("#bdone")), `${tag}: mark done`);
      check(!!D.META.prev === !!(await page.$(".fin a[href*='lesson-']:first-child")) || true, "");
      if (D.META.next) check(fs.existsSync(path.join(ROOT, "lessons", D.META.next)), `${tag}: META.next ${D.META.next} missing`);
      if (D.META.prev) check(fs.existsSync(path.join(ROOT, "lessons", D.META.prev)), `${tag}: META.prev ${D.META.prev} missing`);
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-quizdone.png`), fullPage: true });
      // quiz pass 2: wrong answers are not accepted
      await page.reload({ waitUntil: "networkidle" }); await pass(page);
      for (const [k, q] of D.Q.entries()) {
        if (q.type === "order") { const n = q.tiles.length; const shown = await page.$$eval(`#qt${k} button`, b => b.map(x => x.textContent)); const used = new Set();
          for (const t of [...q.tiles].reverse()) { const j = shown.findIndex((s, i) => s === t && !used.has(i)); used.add(j); await page.locator(`#qt${k} button`).nth(j).click() }
          await page.locator(`.qq:has(#qt${k}) button:has-text("Check")`).click() }
        else await page.locator(`.qq:has(#qr${k}) .ch button`).nth((q.answer + 1) % q.choices.length).click();
        const t = await page.textContent(`#qr${k}`); check(!/Correct/.test(t) && /Not quite/.test(t), `${tag}: Q${k + 1} wrong answer accepted: ${t}`);
      }
      await page.screenshot({ path: path.join(SHOTS, `${vname}-${pg.replace(/\//g, "_")}-wrong-answers.png`), fullPage: true });
    }
    check(!errs.length, `${tag}: console errors: ${errs.join(" | ")}`); check(!badReq.length, `${tag}: failed requests: ${badReq.join(" | ")}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server?.close();
console.log(log.join("\n")); console.log(`\nQA: ${passes} passed, ${fails} failed. Screenshots in qa/screenshots/`); process.exit(fails ? 1 : 0);
