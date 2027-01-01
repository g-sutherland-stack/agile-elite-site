/* Rubi X privacy-conscious analytics.
   Only the event names below are ever sent, with at most a few short, non-identifying labels.
   Never sent: names, emails, organisation names, job titles, team lists, salaries, headcounts,
   percentages or any other assessment result. No cookies are set by this file.
   Events are also kept in window.__rubixEvents (this tab only) so they can be checked in testing. */
window.RubixAnalytics = (function(){
  const EVENTS = new Set(["landing_view","assessment_started","assessment_completed","assessment_abandoned",
    "report_requested","lead_captured","platform_opened","pricing_viewed","org_check_enquiry","call_request_completed",
    "interest_registered","campaign_view","assessment_mode","assessment_cross","score_started","score_completed",
    "score_report_requested","about_role","about_decision","about_concern","calc_popup_shown","calc_popup_closed","avg_salary_set"]);
  // Labels only: how people arrived and the categories they picked about themselves. Never a result.
  const PROP_KEYS = new Set(["source","mode","view","scenario","backend","campaign","featured","to","role","decision","concern","kind","set"]);
  const SAFE = /^[a-z0-9_-]{1,32}$/i;
  window.__rubixEvents = window.__rubixEvents || [];
  let loaded = false, ready = false; const queue = [];
  const page = () => location.pathname + location.hash;  // the Agile Elite site and Rubi X use #pages
  function load(){
    if(loaded) return; loaded = true;
    const a = (window.RUBIX_CONFIG || {}).ANALYTICS || {};
    try{
      if(a.provider === "plausible" && a.domain){
        window.plausible = window.plausible || function(){ (window.plausible.q = window.plausible.q || []).push(arguments); };
        const s = document.createElement("script"); s.defer = true; s.dataset.domain = a.domain;
        s.src = a.src || "https://plausible.io/js/script.manual.js"; document.head.append(s);
      } else if(a.provider === "umami" && a.src && a.websiteId){
        const s = document.createElement("script"); s.defer = true; s.src = a.src;
        s.dataset.websiteId = a.websiteId; s.dataset.autoTrack = "false";  // page views are sent below, with the #page
        s.onload = () => { ready = true; send({pv:true}); queue.splice(0).forEach(send); };
        document.head.append(s);
        addEventListener("hashchange", () => send({pv:true}));
      }
    }catch(e){}
  }
  function clean(props){
    const out = {};
    for(const [k,v] of Object.entries(props || {})){ const x = String(v).toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,32);
      if(PROP_KEYS.has(k) && SAFE.test(x)) out[k] = x; }
    return out;
  }
  function send(e){  // umami only: a page view with the #page, or an event; held until the script has loaded
    if(!ready || !window.umami) return e.pv || queue.length >= 50 ? null : queue.push(e);
    try{ e.pv ? window.umami.track(p => Object.assign({}, p, {url: page()})) : window.umami.track(e.name, e.props); }catch(x){}
  }
  function track(name, props){
    if(!EVENTS.has(name)) return false;
    const p = clean(props); load();
    window.__rubixEvents.push({name, props:p, t:Date.now()});
    const a = (window.RUBIX_CONFIG || {}).ANALYTICS || {};
    try{
      if(a.provider === "plausible" && window.plausible) window.plausible(name === "landing_view" ? "pageview" : name, {props:p});
      else if(a.provider === "umami") send({name, props:p});
    }catch(e){}
    return true;
  }
  return {track, EVENTS, start: load};
})();
