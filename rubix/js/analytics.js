/* Rubi X privacy-conscious analytics.
   Only the event names below are ever sent, with at most a few short, non-identifying labels.
   Never sent: names, emails, organisation names, job titles, team lists, salaries, headcounts,
   percentages or any other assessment result. No cookies are set by this file.
   Events are also kept in window.__rubixEvents (this tab only) so they can be checked in testing. */
window.RubixAnalytics = (function(){
  const EVENTS = new Set(["landing_view","assessment_started","assessment_completed","assessment_abandoned",
    "report_requested","lead_captured","platform_opened","pricing_viewed","org_check_enquiry","call_request_completed"]);
  const PROP_KEYS = new Set(["source","mode","view","scenario","backend"]);
  const SAFE = /^[a-z0-9_-]{1,32}$/i;
  window.__rubixEvents = window.__rubixEvents || [];
  let loaded = false;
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
        s.dataset.websiteId = a.websiteId; s.dataset.autoTrack = "false"; document.head.append(s);
      }
    }catch(e){}
  }
  function clean(props){
    const out = {};
    for(const [k,v] of Object.entries(props || {})) if(PROP_KEYS.has(k) && SAFE.test(String(v))) out[k] = String(v);
    return out;
  }
  function track(name, props){
    if(!EVENTS.has(name)) return false;
    const p = clean(props); load();
    window.__rubixEvents.push({name, props:p, t:Date.now()});
    const a = (window.RUBIX_CONFIG || {}).ANALYTICS || {};
    try{
      if(a.provider === "plausible" && window.plausible) window.plausible(name === "landing_view" ? "pageview" : name, {props:p});
      else if(a.provider === "umami" && window.umami) window.umami.track(name, p);
    }catch(e){}
    return true;
  }
  return {track, EVENTS};
})();
