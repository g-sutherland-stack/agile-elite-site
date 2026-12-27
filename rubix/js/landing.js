/* Rubi X landing page: hero forecast, executive decisions, contact form and the router that opens
   the free AI assessment and the platform demonstration in place (#assessment, #platform). */
"use strict";
(function(){
const $ = id => document.getElementById(id);
const CFG = window.RUBIX_CONFIG || {};
const FACTS = typeof SAMPLE_FACTS !== "undefined" ? SAMPLE_FACTS : null;   // generated from the platform model
const track = (n, p) => window.RubixAnalytics && window.RubixAnalytics.track(n, p);
const one = v => (Math.round(v * 10) / 10).toFixed(1);
const r0 = v => Math.round(v);

/* ======================= hero forecast (sample data) ======================= */
const ROLES = FACTS.tiles.map(t => [t.name, t.share, t.people]);
const FTE = FACTS.fte;                         // [{potential, realisable}] for today, 1 year, 3 years
/* Each gap: name, then [kind, badge, how pressing 0-100, note] for Today, 1 year, 3 years.
   Kinds: none = missing ownership, thin = stretched, risk = knowledge concentration, free = capacity to redirect. */
const MARK = {none:"○", thin:"◐", risk:"⚠", free:"◆"};
const KIND = {none:"Missing ownership", thin:"Stretched", risk:"Knowledge concentration risk", free:"Potentially available capacity"};
const freeTile = FTE.map((f, i) => ["free", one(f.realisable) + " FTE", [45, 50, 75][i],
  `About ${one(f.realisable)} FTE of time could realistically be redirected ${["today","within a year","within three years"][i]} (${one(f.potential)} FTE of potential time saving at ${r0(FACTS.realisation * 100)}% realisation). That is time spread across many roles, not a count of people or redundant roles.`]);
const GAPS = [
  ["AI operations",[["thin","Side job",35,"The office manager looks after AI tool logins on the side. That works while only a few people use AI."],["none","No owner?",65,"AI tools are spreading across teams, and nobody appears to own their cost or the rules for using them."],["none","No owner?",90,"Nobody appears to own the AI tools, their cost or the rules for using them, while a growing share of the work could run through AI."]]],
  ["Data & analytics",[["thin","1 person",40,"One data engineer covers all reporting. Manageable today."],["thin","1 person",60,"AI tools start to depend on clean data, and one data engineer may not keep up with both."],["thin","1 person",85,"One data engineer and no analyst, while every forecast and AI tool depends on good data."]]],
  ["Security",[["thin","Side job",35,"An engineer covers security alongside the day job."],["none","No owner?",60,"Customer data starts moving into AI tools, and nobody appears responsible for keeping it safe."],["none","No owner?",85,"No one appears responsible for security, while customer data moves into more AI tools."]]],
  ["Customer success",[["thin","1 person",40,"One person looks after every existing customer."],["thin","1 person",55,"Time could start to free up in sales. Some of it could support existing customers."],["thin","1 person",75,"One person looks after every existing customer. Time released in sales could grow this team."]]],
  ["Capacity to redirect", freeTile],
  ["Revenue operations",[["thin","Side job",30,"The finance manager looks at pricing and pipeline when there's time."],["none","No owner?",50,"As sales speeds up with AI, nobody appears to own pricing and pipeline analysis."],["none","No owner?",70,"Pricing and pipeline analysis sit with the finance manager on top of the day job."]]],
  ["Learning & skills",[["thin","Ad hoc",30,"People pick up AI tools on their own, with no plan."],["none","No owner?",60,"Roles start to change, and nobody appears to plan how people learn to work with AI."],["none","No owner?",85,"No one appears to plan how people learn to work with AI. Every changing role needs this."]]],
  ["Product management",[["thin","1 for 7",45,"One product manager for seven engineers. Stretched, but working."],["thin","1 for 7",60,"AI could speed up building, so the product manager becomes the bottleneck."],["thin","1 for 7",80,"One product manager for seven engineers. As AI speeds up building, deciding what to build becomes the bottleneck."]]],
  ["Know-how",[["risk",`${FACTS.singlePoints} areas`,60,`${FACTS.singlePoints} critical areas depend on one person each, with no backup.`],["risk",`${FACTS.singlePoints} areas`,65,"As roles change, know-how held by one person can walk out of the door."],["risk",`${FACTS.singlePoints} areas`,80,`${FACTS.singlePoints} critical areas depend on one person each, with no backup.`]]]
];
const WHEN = ["today","within a year","within three years"], WHEN_CAP = ["Today","Within a year","Within three years"];
const GAPCOL = {none:"rgba(229,96,75,.22)", thin:"rgba(224,164,88,.28)", risk:"rgba(139,111,224,.24)", free:"rgba(224,164,88,.55)"};
const tilesShift = $("tiles"), tilesGap = $("gtiles"), detail = $("detail");
let view = "shift", hz = 2, sel = null;
/* Both grids are built once; afterwards only values change, so switching never reloads anything. */
function makeTile(name, i, isGap){
  const t = document.createElement("button"); t.type = "button"; t.className = "t" + (isGap ? " gap" : "") + (i === 4 ? " all" : "");
  t.setAttribute("aria-pressed", "false");
  const f = document.createElement("div"); f.className = "fill"; f.style.height = "0%"; f.setAttribute("aria-hidden", "true"); t.append(f);
  const r = document.createElement("span"); r.className = "role"; r.textContent = name; t.append(r);
  const v = document.createElement("span"); v.className = isGap ? "badge" : "v"; t.append(v);
  t.addEventListener("click", () => { sel = (sel === i ? null : i); update(); });
  return t;
}
const shiftEls = ROLES.map((r, i) => { const t = makeTile(r[0], i, false); tilesShift.append(t); return t; });
const gapEls = GAPS.map((g, i) => { const t = makeTile(g[0], i, true); tilesGap.append(t); return t; });
/* The explanation under the grid, for any view, horizon and selected tile. */
function detailFor(v, h, sl){
  if(v === "shift") return sl == null
      ? "Select a team to see what changes. AI tends to support routine work first: drafting, research, reporting and first-line requests."
      : `${ROLES[sl][0]}: AI could save about ${r0(ROLES[sl][1][h])}% of working time ${WHEN[h]} (potential, before realisation). That time could move to the capability gaps this organisation has, rather than out of it.`;
  const now = GAPS.map(g => g[1][h][0]), none = now.filter(k => k === "none").length, thin = now.filter(k => k === "thin").length;
  return sl == null
      ? `${WHEN_CAP[h]}, market data suggests organisations like this need these. Here, ${none ? none + " probably have no clear owner and " : ""}${thin} may rely on one person or a side job. Select one to see why.`
      : `${GAPS[sl][0]}, ${WHEN[h]} (${KIND[GAPS[sl][1][h][0]].toLowerCase()}, likely): ${GAPS[sl][1][h][3]}`;
}
/* Reserve room for the longest explanation at the current width, so the card never changes height when you switch. */
function reserveDetail(){
  const w = detail.clientWidth; if(!w) return;
  const probe = document.createElement("p"); probe.className = "detail"; probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:${w}px;left:-9999px;top:0`;
  document.body.append(probe);
  let max = 0;
  for(const v of ["shift", "gap"]) for(const h of [0, 1, 2]) for(let i = -1; i < (v === "shift" ? ROLES : GAPS).length; i++){
    probe.textContent = detailFor(v, h, i < 0 ? null : i); max = Math.max(max, probe.offsetHeight);
  }
  probe.remove(); detail.style.minHeight = max + "px";
}
function update(){
  const isShift = view === "shift";
  $("pShift").hidden = !isShift; $("pGap").hidden = isShift;
  shiftEls.forEach((t, i) => { const p = ROLES[i][1][hz];
    t.querySelector(".fill").style.height = p + "%"; t.querySelector(".v").textContent = r0(p) + "%";
    t.setAttribute("aria-label", `${ROLES[i][0]}: potential time saving ${r0(p)}% ${WHEN[hz]}`);
    t.setAttribute("aria-pressed", String(isShift && sel === i)); t.classList.toggle("sel", isShift && sel === i); });
  gapEls.forEach((t, i) => {
    const [kind, badge, press] = GAPS[i][1][hz];
    t.className = "t gap " + kind + (i === 4 ? " all" : "") + (!isShift && sel === i ? " sel" : "");
    const f = t.querySelector(".fill"); f.style.height = press + "%"; f.style.background = GAPCOL[kind];
    const b = t.querySelector(".badge"); b.className = "badge b-" + kind; b.textContent = MARK[kind] + " " + badge;
    t.setAttribute("aria-label", `${GAPS[i][0]}: ${KIND[kind]}, ${badge}, ${WHEN[hz]}`);
    t.setAttribute("aria-pressed", String(!isShift && sel === i));
  });
  detail.textContent = detailFor(view, hz, sel);
  $("legendKey").innerHTML = isShift ? "<i></i>Share of each team's working time AI could save" : "Taller shading = probably more pressing";
  const f = FTE[hz];
  $("centreNoteShift").innerHTML = `<b>Centre tile:</b> the whole organisation. AI could save about ${r0(ROLES[4][1][hz])}% of working time ${WHEN[hz]}, about ${one(f.potential)} FTE of time, of which about ${one(f.realisable)} FTE is realistically redeployable. Select a team to see what changes there.`;
  $("centreNote").innerHTML = `<b>Centre tile:</b> potential capacity across the organisation, about ${one(f.realisable)} FTE of time ${WHEN[hz]}, that could be redirected towards the capability gaps around it. Full-time equivalent time is not the same as redundant employees: it is part of many people's weeks.`;
  document.querySelectorAll("#hzSeg button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.h === hz)));
  $("demoTitle").textContent = isShift ? "Potential time saving, by team" : "Capabilities you'll probably need";
  [["vShift", isShift], ["vGap", !isShift]].forEach(([id, on]) => { const b = $(id); b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
}
document.querySelectorAll("#hzSeg button").forEach(b => b.addEventListener("click", () => { hz = +b.dataset.h; update(); }));
function setView(v, focus){ if(view !== v){ view = v; sel = null; update(); } if(focus) $(v === "shift" ? "vShift" : "vGap").focus(); }
$("vShift").addEventListener("click", () => setView("shift"));
$("vGap").addEventListener("click", () => setView("gap"));
/* Tabs: arrow keys, Home and End move between them (automatic activation). */
function tabKeys(list, onMove){
  list.addEventListener("keydown", e => {
    const tabs = [...list.querySelectorAll('[role="tab"]')], i = tabs.indexOf(document.activeElement);
    if(i < 0) return;
    let j = null;
    if(e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % tabs.length;
    else if(e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
    else if(e.key === "Home") j = 0; else if(e.key === "End") j = tabs.length - 1;
    if(j == null) return;
    e.preventDefault(); onMove(j, tabs[j]);
  });
}
tabKeys(document.querySelector(".views"), j => setView(j === 0 ? "shift" : "gap", true));
update(); reserveDetail();
if(window.ResizeObserver) new ResizeObserver(() => reserveDetail()).observe(document.querySelector(".demo")); else addEventListener("resize", reserveDetail);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(reserveDetail);
requestAnimationFrame(() => requestAnimationFrame(update));

/* "How it works" mini bars */
$("howBars").innerHTML = ["Customer support", "Sales", "Leadership"].map(n => { const t = FACTS.tiles.find(x => x.name === n), v = r0(t.share[2]);
  return `<div class="r"><span>${n === "Customer support" ? "Support" : n}</span><span class="mono">${v}%</span></div><div class="bar2"><i style="width:${v}%"></i></div>`; }).join("");

/* ======================= continuous workforce intelligence ======================= */
const CAPS = [
  ["Continuously refreshed workforce forecasts", "man", "Re-run the free assessment whenever your structure changes. Automatic refresh from HR data is planned."],
  ["Changing AI capabilities", "man", "Research datasets are updated by hand as new releases are published. Automatic updates are planned."],
  ["AI spend and adoption", "man", "Enter licences, active users and cost per tool in the assessment for a quick spend check. The platform demonstration compares each tool's cost with the value of the time it saves. Automated billing and usage feeds are planned."],
  ["Emerging organisational capability gaps", "av", "The assessment flags capabilities you probably need, as rules of thumb for your size, today and over three years."],
  ["Workforce investment planning", "av", "The platform demonstration costs each change and ranks where potential time saving is worth most."],
  ["Recruitment decision support", "pl", "Comparing recruiting against reskilling, redeploying, contractors, AI or outsourcing for each gap is on the roadmap."],
  ["Actual versus forecast productivity", "pl", "Tracking realised time savings against the forecast, team by team, is planned. The AI project review will give it a starting point: the results each project can show today."],
  ["Organisational scenario comparisons", "av", "The platform demonstration compares Augment, Redesign & redeploy and Restructure designs side by side."],
  ["Quarterly executive reporting", "man", "A board summary exists in the platform demonstration; quarterly updates are prepared by us today. Automated reports are planned."]
];
const ST = {av:["st-av","Available"], man:["st-man","Manual today"], pl:["st-pl","Planned"]};
$("caps").innerHTML = CAPS.map(([h, s, p]) => `<div class="cap"><span class="st ${ST[s][0]}">${ST[s][1]}</span><h3>${h}</h3><p>${p}</p></div>`).join("");

/* ======================= one organisation, different decisions ======================= */
const T3 = FACTS.tiles.filter(t => t.name !== "Whole organisation").sort((a, b) => b.share[2] - a.share[2]);
const W = FACTS.tiles.find(t => t.name === "Whole organisation"), F3 = FTE[2];
const DEC = [
  ["CEO", "What should our organisation look like in three years?", [
    [r0(W.share[2]) + "%", `of working time AI could save in three years, up from ${r0(W.share[0])}% today (expected scenario)`],
    [String(FACTS.rolesEvolving), "roles that evolve with new skills, plus one new capability (AI operations) filled from within"],
    ["7", "capability areas likely to be under-invested"]], "platform", "redesign", "See the proposed design"],
  ["CFO", "Where should we redirect workforce investment?", [
    [one(F3.realisable), `FTE of time realistically redeployable in three years (${one(F3.potential)} FTE potential at ${r0(FACTS.realisation * 100)}% realisation)`],
    ["£ / $", "teams ranked by the value of potential time saving, at fully loaded pay cost, never shown as a cash saving"],
    ["3", "adoption scenarios to stress-test the plan: conservative, expected, accelerated"]], "platform", "ai", "See the forecast"],
  ["COO", "Where can we release operational capacity?", T3.slice(0, 3).map(t => [r0(t.share[2]) + "%", `${t.name}: potential time saving in three years (${t.people} ${t.people === 1 ? "person" : "people"})`]), "platform", "ai", "See team by team"],
  ["CHRO", "Which capabilities should we develop internally?", [
    [String(FACTS.rolesEvolving), "roles with a redesigned role description and a skills plan"],
    ["2", "people capabilities with no clear owner: learning & skills, and AI operations"],
    [String(FACTS.singlePoints), "critical areas of know-how held by one person, to protect before anyone moves"]], "platform", "knowledge", "See knowledge risks"],
  ["CIO", "Where should we prioritise AI investment?", [
    [r0(T3[0].share[2]) + "%", `${T3[0].name}, ${T3[1].name} and ${T3[2].name} have the highest potential time saving`],
    ["Keep / cut", "a recommendation per AI tool, from its cost against the value of the time it saves, and where to fund next"],
    ["3", "possible recommendations for each current AI project in the AI Org Check: keep, fix or stop"],
    ["0", "owners of AI operations today: governance before scale"]], "platform", "aispend", "See AI spend & return"],
  ["Transformation Director", "How do we implement the transition?", [
    ["3", "horizons to phase the change: today, one year, three years"],
    ["1", "plan per change, with its steps, costs and the know-how to protect"],
    ["3", "redesign strategies to compare before you commit"]], "platform", "scenarios", "Compare scenarios"]
];
let role = 0;
function drawRole(focus){
  $("roleTabs").innerHTML = DEC.map((d, i) => `<button type="button" role="tab" id="rt${i}" aria-controls="rolePanel" aria-selected="${i === role}" tabindex="${i === role ? 0 : -1}">${d[0]}</button>`).join("");
  const d = DEC[role];
  $("rolePanel").setAttribute("aria-labelledby", "rt" + role);
  $("rolePanel").innerHTML = `<div><span class="kicker">${d[0]}</span><p class="qq mt-10">${d[1]}</p><p class="note">Rubi X brings together the forecast, the capability gaps and the redesign options for this question.</p>
    <a class="btn line mt-20" href="#${d[3]}${d[4] ? "/" + d[4] : ""}" data-open="${d[3]}" data-route="${d[4]}">${d[5]}</a></div>
    <ul>${d[2].map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join("")}</ul>`;
  $("roleTabs").querySelectorAll('[role="tab"]').forEach((b, i) => b.addEventListener("click", () => { role = i; drawRole(true); }));
  if(focus) $("rt" + role).focus();
}
drawRole(false);
tabKeys($("roleTabs"), j => { role = j; drawRole(true); });

/* ======================= example stats ======================= */
$("exIntro").textContent = `A sample company across ${FACTS.countries} countries, forecast three years out (expected scenario).`;
$("exStats").innerHTML = [
  [r0(W.share[2]) + "%", "of working time AI could save in three years"],
  [one(F3.realisable), `FTE of time realistically redeployable (${one(F3.potential)} FTE potential). Time, not people`],
  [String(FACTS.rolesEvolving), "roles that evolve with new skills"],
  ["7", "areas likely to be under-invested"]
].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");

/* ======================= contact form ======================= */
if(CFG.PRIVACY_URL){ const a = document.createElement("a"); a.href = CFG.PRIVACY_URL; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Privacy notice"; $("privacyLink").append(" ", a, "."); }
if(CFG.CONTACT_EMAIL){ const a = document.createElement("a"); a.href = "mailto:" + CFG.CONTACT_EMAIL; a.textContent = CFG.CONTACT_EMAIL; $("footContact").append(" · ", a); }
let db = null, user = null, dl = null, uid = null, inflight = false;
const formErr = $("formErr");
function showErr(t){ formErr.hidden = false; formErr.textContent = t; }
function showJoined(d){ $("lead").hidden = true; const j = $("joined"); j.hidden = false; const first = String(d.name || "").trim().split(" ")[0];
  $("joinedText").textContent = (first ? "Thanks, " + first + ". " : "") + "We'll email " + (d.email || "you") + " to find a time to talk about " + (d.company || "your organisation") + "."; j.focus(); }
RubixLeads.mode("call").then(m => { if(m === "preview"){ const p = $("formPreview"); p.hidden = false;
  p.textContent = "Preview mode: this copy isn't connected to a form service yet, so requests can't be sent from here." + (CFG.CONTACT_EMAIL ? " Email " + CFG.CONTACT_EMAIL + " instead." : ""); } });
$("fEmail").addEventListener("blur", () => { const c = RubixLeads.checkEmail($("fEmail").value); $("fEmailHint").textContent = c.valid && c.personal ? "That looks like a personal address. A work email helps us prepare, but it's your choice." : ""; });
async function boot(){
  if(!window.claude?.use) return;
  try{ [db, user, dl] = await Promise.all([claude.use("db"), claude.use("user"), claude.use("downloads")]); }catch(e){ return; }
  uid = user ? await user.id() : null;
  if(db && uid){ try{ const snap = await db.doc("waitlist/" + uid).get(); if(snap.exists) showJoined(snap.data()); }catch(e){} }
  if(user && db && await user.isOwner()) ownerPanel();
}
let rows = [];
function ownerPanel(){
  $("admin").hidden = false;
  const timer = setTimeout(() => { $("adminCount").textContent = "The list can't be reached right now. It will appear when the connection returns."; }, 10000);
  db.collection("waitlist").orderBy("joinedAt", "desc").onSnapshot(snap => {
    if(!snap.metadata.fromCache) clearTimeout(timer);
    rows = snap.docs.map(d => d.data());
    $("adminCount").textContent = rows.length ? rows.length + (rows.length === 1 ? " request" : " requests") : "No requests yet. They'll appear here as people ask for a call.";
    const tb = $("adminRows"); tb.textContent = "";
    rows.forEach(r => { const tr = document.createElement("tr");
      [String(r.joinedAt || "").slice(0, 10), r.type, r.name, r.email, r.company, r.size, r.role, r.quarterlyUpdates ? "Yes" : "No", r.marketing ? "Yes" : "No", r.message]
        .forEach(v => { const td = document.createElement("td"); td.textContent = v || "—"; tr.append(td); }); tb.append(tr); });
  }, e => { clearTimeout(timer); $("adminCount").textContent = "The list couldn't be loaded (" + e.code + ")."; });
}
$("exportBtn").addEventListener("click", async () => {
  if(!rows.length){ $("adminCount").textContent = "Nothing to export yet."; return; }
  const q = v => { const t = String(v ?? ""); return /^[=+\-@]/.test(t) ? "'" + t : /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const csv = [["requested","interest","name","email","organisation","size","role","quarterly_updates","marketing","message"], ...rows.map(r => [r.joinedAt, r.type, r.name, r.email, r.company, r.size, r.role, r.quarterlyUpdates ? "yes" : "no", r.marketing ? "yes" : "no", r.message])].map(r => r.map(q).join(",")).join("\n");
  if(!dl){ $("adminCount").textContent = "Saving files isn't available in this view."; return; }
  try{ await dl.save({filename:"rubix-call-requests.csv", data:csv}); }catch(e){ if(e?.code !== "declined") $("adminCount").textContent = "The file couldn't be saved. Try again."; }
});
$("lead").addEventListener("submit", async e => {
  e.preventDefault(); if(inflight) return;
  formErr.hidden = true;
  const d = {type:$("fType").value, name:$("fName").value.trim(), email:$("fEmail").value.trim(), company:$("fCompany").value.trim(), size:$("fSize").value, role:$("fRole").value,
    message:$("fMsg").value.trim().slice(0, 1000), quarterlyUpdates:$("fUpdates").checked, marketing:$("fMarketing").checked, source:"landing", joinedAt:new Date().toISOString()};
  const em = RubixLeads.checkEmail(d.email);
  if(!d.name){ showErr("Add your name so we know who to reply to."); $("fName").focus(); return; }
  if(!em.valid){ showErr(em.msg); $("fEmail").focus(); return; }
  const btn = $("joinBtn"); inflight = true; btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = "Sending…";
  const res = await RubixLeads.submit("call", "waitlist", d);
  inflight = false; btn.disabled = false; btn.removeAttribute("aria-busy");
  if(res.ok){ showJoined(d); track("call_request_completed", {source:"landing", backend:res.mode}); if(d.type === "org-check") track("org_check_enquiry", {source:"landing"}); return; }
  btn.textContent = res.mode === "preview" ? "Request a call" : "Try again";
  showErr(res.message + (res.mode === "preview" && CFG.CONTACT_EMAIL ? " Email " + CFG.CONTACT_EMAIL + " instead." : ""));
});
boot();

/* ======================= views: #assessment and #platform ======================= */
const MODE = window.RUBIX_EMBED_MODE || "site";        // "inline": documents embedded in this file; "site": separate pages
const VIEWS = {assessment:{file:"assessment.html", doc:"doc-assessment", title:"Free AI assessment"}, platform:{file:"platform.html", doc:"doc-platform", title:"Rubi X platform"}};
const state = {open:null, returnFocus:null, scrollY:0, frames:{}, routes:{}, started:false, completed:false, blobs:{}};
const shareBase = name => /^https?:$/.test(location.protocol) ? (CFG.SITE_URL ? CFG.SITE_URL.replace(/\/$/, "") + "/" : location.href.split("#")[0]) + "#" + name : null;
function srcFor(name, route){
  const v = VIEWS[name], frag = route ? "#" + route : "";
  if(MODE === "inline"){
    if(!state.blobs[name]){
      const el = $(v.doc); if(!el) throw new Error("missing document");
      const html = el.textContent.split("@@RX_SC@@").join("<" + "/script").split("@@RX_CM@@").join("<!--");
      state.blobs[name] = URL.createObjectURL(new Blob([html], {type:"text/html"}));
    }
    return state.blobs[name] + frag;
  }
  return v.file + frag;
}
function setState(name, kind, msg){
  const body = $("xv-" + name).querySelector(".xbody");
  let st = body.querySelector(".xstate");
  if(!st){ st = document.createElement("div"); st.className = "xstate"; st.setAttribute("role", "status"); body.append(st); }
  if(kind === "ok"){ st.hidden = true; return; }
  st.hidden = false;
  st.innerHTML = kind === "loading"
    ? `<div><div class="spin" aria-hidden="true"></div><p>Loading the ${VIEWS[name].title.toLowerCase()}…</p></div>`
    : `<div><p><b>The ${VIEWS[name].title.toLowerCase()} didn't load.</b></p><p class="note">${msg || "Check your connection and try again."}</p><button type="button" class="btn amber mt-10" data-retry>Try again</button></div>`;
  const r = st.querySelector("[data-retry]"); if(r) r.addEventListener("click", () => mount(name, state.routes[name] || "", true));
}
function mount(name, route, force){
  const body = $("xv-" + name).querySelector(".xbody");
  let f = state.frames[name];
  if(f && !force && (route == null || route === state.routes[name])) return;   // keep progress
  if(f) f.remove();
  setState(name, "loading");
  f = document.createElement("iframe");
  f.title = VIEWS[name].title; f.setAttribute("allow", "clipboard-write");
  state.frames[name] = f; state.routes[name] = route || ""; f._ready = false;
  try{ f.src = srcFor(name, route); }catch(e){ setState(name, "error", "This copy of the page is missing the " + VIEWS[name].title.toLowerCase() + "."); return; }
  body.prepend(f);
  f.addEventListener("load", () => setTimeout(() => { if(state.frames[name] === f && !f._ready) ready(name, f); }, 1500));
  setTimeout(() => { if(state.frames[name] === f && !f._ready) setState(name, "error", "It's taking longer than expected."); }, 20000);
}
function ready(name, f){
  f._ready = true; setState(name, "ok");
  try{ f.contentWindow.postMessage({type:"rubix:init", shareBase:shareBase(name)}, "*"); }catch(e){}
}
function inertPage(on){ ["siteHeader", "top"].forEach(id => { const el = $(id); if(on) el.setAttribute("inert", ""); else el.removeAttribute("inert"); });
  const ft = document.querySelector("footer"); if(on) ft.setAttribute("inert", ""); else ft.removeAttribute("inert"); }
function openView(name, route, fromHash){
  if(!VIEWS[name]) return;
  if(state.open && state.open !== name){ $("xv-" + state.open).hidden = true; if(state.open === "assessment") abandonCheck(); }
  if(!state.open){ state.returnFocus = document.activeElement; state.scrollY = window.scrollY; }
  const wasOpen = state.open === name;
  state.open = name;
  const v = $("xv-" + name); v.hidden = false; document.body.classList.add("xopen"); inertPage(true);
  mount(name, route == null ? null : route);
  if(!wasOpen){
    v.querySelector("[data-close]").focus();
    if(name === "platform") track("platform_opened", {source: fromHash ? "link" : "page"});
  }
  document.title = VIEWS[name].title + " · Rubi X";
}
function closeView(opts){
  const name = state.open; if(!name) return;
  $("xv-" + name).hidden = true; state.open = null;
  document.body.classList.remove("xopen"); inertPage(false); document.title = "Rubi X";
  if(name === "assessment") abandonCheck();
  if(opts && opts.scrollTo){ const t = $(opts.scrollTo); if(t){ t.scrollIntoView({block:"start"}); const f = t.querySelector("input,select,button"); if(f) f.focus({preventScroll:true}); } }
  else { window.scrollTo(0, state.scrollY); const rf = state.returnFocus; if(rf && rf.isConnected && rf.focus) rf.focus({preventScroll:true}); }
}
function abandonCheck(){ if(state.started && !state.completed){ track("assessment_abandoned", {source:"close"}); state.started = false; } }
/* Router: the URL hash is the source of truth, so back/forward, reloads and shared links all work. */
function parseHash(){ const m = /^#(assessment|platform)(?:\/([\w-]{0,60}))?$/.exec(location.hash); return m ? {name:m[1], route:m[2] || ""} : null; }
function route(){
  const h = parseHash();
  if(h){ openView(h.name, h.route || (state.frames[h.name] ? null : ""), true); return; }
  if(state.open) closeView();
}
function go(name, routePart){
  const hash = "#" + name + (routePart ? "/" + routePart : "");
  if(location.hash === hash){ route(); return; }
  history.pushState({rubix:name}, "", hash); openView(name, routePart || null, false);
}
/* Closing replaces the view's history entry rather than going back, because the embedded documents
   can add their own entries (the platform's sections); Back from the page itself also closes the view. */
function leave(opts){
  if(!state.open) return;
  try{ history.replaceState(null, "", location.href.split("#")[0] + (opts && opts.scrollTo ? "#" + opts.scrollTo : "")); }catch(e){}
  closeView(opts);
}
window.addEventListener("popstate", route);
window.addEventListener("hashchange", route);
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]");
  if(o){ e.preventDefault(); go(o.dataset.open, o.dataset.route || ""); return; }
  const q = e.target.closest("[data-enquiry]");
  if(q){ e.preventDefault(); $("fType").value = q.dataset.enquiry; if(state.open) leave({scrollTo:"start"}); else { $("start").scrollIntoView({block:"start"}); $("fName").focus({preventScroll:true}); } return; }
  if(e.target.closest("[data-close]")){ e.preventDefault(); leave(); }
});
document.addEventListener("keydown", e => { if(e.key === "Escape" && state.open){ e.preventDefault(); leave(); } });
/* Messages from the embedded documents: only from our own frames, only known types and destinations. */
const NAV = {home:() => leave(), call:() => { $("fType").value = "results"; leave({scrollTo:"start"}); }, proposal:() => { $("fType").value = "org-check"; leave({scrollTo:"start"}); },
  pricing:() => leave({scrollTo:"pricing"}), assessment:() => go("assessment"), platform:() => go("platform"), aispend:() => go("platform", "aispend")};
window.addEventListener("message", e => {
  const name = Object.keys(state.frames).find(k => state.frames[k] && e.source === state.frames[k].contentWindow);
  if(!name || !e.data || typeof e.data.type !== "string") return;
  const d = e.data;
  switch(d.type){
    case "rubix:ready": ready(name, state.frames[name]); break;
    case "rubix:nav": if(Object.prototype.hasOwnProperty.call(NAV, d.dest)) NAV[d.dest](); break;
    case "rubix:escape": if(state.open === name) leave(); break;
    case "rubix:route": { const p = String(d.path || ""); if(!/^[\w-]{0,60}$/.test(p)) break; state.routes[name] = p;
      if(state.open === name) history.replaceState(history.state, "", "#" + name + (p ? "/" + p : "")); break; }
    case "rubix:track": {
      if(d.name === "assessment_started") state.started = true;
      if(d.name === "assessment_completed") state.completed = true;
      if(d.name !== "assessment_abandoned") track(d.name, d.props); break; }
  }
});
window.addEventListener("pagehide", () => { if(state.started && !state.completed) track("assessment_abandoned", {source:"pagehide"}); });

/* ======================= analytics ======================= */
track("landing_view", {});
if("IntersectionObserver" in window){
  const io = new IntersectionObserver(es => { if(es.some(x => x.isIntersecting)){ track("pricing_viewed", {}); io.disconnect(); } }, {threshold:.35});
  io.observe($("pricing"));
}
route();
})();
