/* Rubi X report campaigns: one entry per consulting report you post about.
   To launch a new report, copy an entry, give it a new key (lower case, letters, numbers and hyphens),
   fill in the fields and push. Links then work straight away:
     https://agile-elite.org/r/<key>         the Rubi X page, framed by the report
     https://agile-elite.org/r/<key>/score   straight into the 27 questions
   The 27 questions never change. "map" says which of the report's themes each Rubi X area relates to,
   by area number (0 Leadership and strategy, 1 Workforce insight, 2 Organisation design,
   3 Skills and capability, 4 AI tools and spend, 5 AI projects and delivery, 6 Data and technology,
   7 Governance and responsible use, 8 People, change and culture). The mapping is Rubi X's, not the publisher's.
   Always present the report as independent public research: never imply endorsement or partnership. */
/* The report shown on the normal Rubi X page when someone arrives without a report link.
   Set to "" to show none. Its "Take the score" button opens the score framed by that report;
   the normal assessment stays unchanged for everyone else. */
window.RUBIX_FEATURED = "mckinsey-2026";
window.RUBIX_CAMPAIGNS = {
  "mckinsey-2026": {
    report: "The State of Organizations 2026",
    publisher: "McKinsey & Company",
    published: "February 2026",
    url: "https://www.mckinsey.com/capabilities/people-and-organizational-performance/our-insights/the-state-of-organizations",
    // Check figures against the report before running ads.
    headline: "72% of leaders say their organisations aren't fully ready for what's coming. Is yours?",
    sub: "McKinsey's State of Organizations 2026 draws on more than 10,000 organisational leaders and sets out nine shifts reshaping organisations. Take the 27-question Rubi X score to see where you're on track and where you might be falling behind.",
    themeWord: "shift",
    map: {
      0: ["Unlocking the AI-enabled organization", "Focusing on the core"],
      1: ["Humans and AI agents: Building a new world of collaboration"],
      2: ["From structure to flow: Reaching the next productivity frontier"],
      3: ["Humans and AI agents: Building a new world of collaboration"],
      4: ["Focusing on the core: Doing the right thing with more intensity"],
      5: ["Unlocking the AI-enabled organization", "Leveraging AI to rewrite the future of shared services"],
      6: ["Unlocking the AI-enabled organization"],
      7: ["Finding value in a new geopolitical context"],
      8: ["Aiming higher with a new performance edge", "Reinventing leadership: Leading from the inside out"]
    }
  }
};
/* Which campaign this visit belongs to: ?campaign=<key> (or utm_campaign=<key>) on the address, kept for the visit. */
window.RubixCampaign = (function(){
  const ok = k => typeof k === "string" && /^[a-z0-9-]{1,40}$/.test(k) && Object.prototype.hasOwnProperty.call(window.RUBIX_CAMPAIGNS, k);
  let key = null;
  try{ const q = new URLSearchParams(location.search); key = [q.get("campaign"), q.get("utm_campaign")].find(ok) || null; }catch(e){}
  try{ if(key) sessionStorage.setItem("rubix-campaign", key); else { const s = sessionStorage.getItem("rubix-campaign"); if(ok(s)) key = s; } }catch(e){}
  return key ? Object.assign({key}, window.RUBIX_CAMPAIGNS[key]) : null;
})();
