/* Rubi X lead submission, shared by the landing page and the assessment.
   Returns {ok, mode, message}. ok is true ONLY when a backend confirmed receipt:
   - endpoint: HTTP 2xx from FORM_ENDPOINT / LEAD_ENDPOINT
   - claude:   the page's own claude.ai storage accepted the write (owner-readable)
   - preview:  nothing configured -> ok:false, mode:"preview" (never shown as success) */
window.RubixLeads = (function(){
  const C = () => window.RUBIX_CONFIG || {};
  let claudeP = null;
  function claudeDb(){
    if(!claudeP) claudeP = (async () => {
      try{
        if(!window.claude?.use) return null;
        const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
        const uid = user ? await user.id() : null;
        return db && uid ? {db, uid} : null;
      }catch(e){ return null; }
    })();
    return claudeP;
  }
  const FREE = /@(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|aol|proton|protonmail|gmx|mail)\./i;
  function checkEmail(v){
    v = String(v||"").trim();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) return {valid:false, msg:"Enter a valid email address."};
    return {valid:true, personal: FREE.test(v)};
  }
  async function backend(kind){
    const c = C(), url = kind === "lead" ? (c.LEAD_ENDPOINT || c.FORM_ENDPOINT) : c.FORM_ENDPOINT;
    if(url) return {mode:"endpoint", url};
    const cl = await claudeDb();
    if(cl) return {mode:"claude", cl};
    return {mode:"preview"};
  }
  async function submit(kind, collection, payload, {timeoutMs = 15000} = {}){
    const b = await backend(kind);
    if(b.mode === "preview") return {ok:false, mode:"preview", message:"Preview mode: no form service is connected yet, so nothing was sent."};
    if(typeof navigator !== "undefined" && navigator.onLine === false) return {ok:false, mode:b.mode, retry:true, message:"You appear to be offline. Nothing was sent. Check your connection and try again."};
    try{
      if(b.mode === "endpoint"){
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeoutMs);
        let r;
        try{ r = await fetch(b.url, {method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"}, body:JSON.stringify({kind, ...payload}), signal:ctl.signal}); }
        finally{ clearTimeout(t); }
        if(r.ok) return {ok:true, mode:"endpoint"};
        return {ok:false, mode:"endpoint", retry:true, message:`The form service didn't accept it (error ${r.status}). Nothing was saved. Please try again.`};
      }
      await b.cl.db.doc(collection + "/" + b.cl.uid).set(payload);
      return {ok:true, mode:"claude"};
    }catch(e){
      return {ok:false, mode:b.mode, retry:true, message: e && e.name === "AbortError" ? "The form service took too long to reply. Nothing was confirmed. Please try again." : "We couldn't reach the form service. Nothing was confirmed. Please try again."};
    }
  }
  async function mode(kind){ return (await backend(kind)).mode; }
  return {submit, mode, checkEmail};
})();
