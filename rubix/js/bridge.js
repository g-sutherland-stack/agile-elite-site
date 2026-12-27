/* Rubi X bridge for the assessment and the platform.
   Embedded in the Rubi X site (an iframe), it talks to the parent page with a small,
   allow-listed set of messages; the parent checks that each message comes from its own frame.
   Opened on its own, the same calls fall back to ordinary links. */
window.RubixBridge = (function(){
  const embedded = window.parent && window.parent !== window;
  const target = (location.origin && location.origin !== "null") ? location.origin : "*";
  const DESTS = new Set(["home","call","proposal","pricing","assessment","platform","aispend"]);
  const PAGES = {home:"index.html", call:"index.html#start", proposal:"index.html#start", pricing:"index.html#pricing", assessment:"assessment.html", platform:"platform.html", aispend:"platform.html#aispend"};
  let shareBase = null;
  function post(type, data){ if(embedded) try{ window.parent.postMessage(Object.assign({type}, data || {}), target); }catch(e){} }
  function nav(dest, extra){
    if(!DESTS.has(dest)) return;
    if(embedded) return post("rubix:nav", Object.assign({dest}, extra || {}));
    location.href = PAGES[dest];
  }
  function track(name, props){
    if(embedded) post("rubix:track", {name, props});
    else if(window.RubixAnalytics) window.RubixAnalytics.track(name, props);
  }
  function route(path){ post("rubix:route", {path: String(path || "").slice(0, 80)}); }
  // Link to reopen the current state; null when this copy has no shareable address (a local file).
  function shareUrl(fragment){
    fragment = String(fragment || "");
    if(embedded) return shareBase ? shareBase + (fragment ? "/" + fragment : "") : null;
    if(/^https?:$/.test(location.protocol)) return location.href.split("#")[0] + (fragment ? "#" + fragment : "");
    return null;
  }
  const modalOpen = () => [...document.querySelectorAll('[aria-modal="true"]')].some(el => el.isConnected && el.offsetParent !== null);
  if(embedded){
    // Escape closes this document's own dialog first; only with no dialog open does it close the whole view.
    window.addEventListener("keydown", e => { if(e.key === "Escape" && !e.defaultPrevented && !modalOpen()) post("rubix:escape"); }, true);
    window.addEventListener("message", e => {
      if(e.source !== window.parent || !e.data || e.data.type !== "rubix:init") return;
      if(typeof e.data.shareBase === "string" && /^https?:\/\//.test(e.data.shareBase)) shareBase = e.data.shareBase;
    });
    // Ordinary in-document links marked data-nav go through the bridge.
    document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-nav]"); if(!a) return; e.preventDefault(); nav(a.dataset.nav); });
    const ready = () => post("rubix:ready");
    if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
  } else {
    document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-nav]"); if(!a || a.getAttribute("href")) return; e.preventDefault(); nav(a.dataset.nav); });
  }
  return {embedded, nav, track, route, shareUrl, post};
})();
