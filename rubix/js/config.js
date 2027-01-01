/* Rubi X site configuration: the ONE place to set before deploying.
   Nothing here is secret: it is shipped to every visitor's browser.
   Leave an endpoint empty and the forms run in "preview mode": they validate and explain,
   but never claim that anything was sent. */
window.RUBIX_CONFIG = Object.assign({
  // Where "Request a call" / "Request a tailored proposal" submissions are POSTed (JSON).
  // Example once you have one: "https://formspree.io/f/abcdwxyz". Not set yet.
  FORM_ENDPOINT: "",
  // Where report requests (email for the downloadable executive summary) are POSTed.
  // May be the same address as FORM_ENDPOINT. Not set yet.
  LEAD_ENDPOINT: "",
  // Privacy-conscious analytics. provider: "none" | "plausible" | "umami".
  // plausible: set domain (and src if self-hosted). umami: set src and websiteId.
  // Umami Cloud (free, no cookies): paste the Website ID from cloud.umami.is to switch tracking on.
  // It covers the Agile Elite home page too (index.html at the site root loads this file).
  ANALYTICS: { provider: "umami", domain: "", src: "https://cloud.umami.is/script.js", websiteId: "" },
  // Shown in preview mode and on errors so people can still reach you. Not set yet.
  CONTACT_EMAIL: "admin@agileelite.org",
  // Public address of the hosted site, e.g. "https://rubix.example". Used for share links.
  SITE_URL: "https://agile-elite.org",
  // Link to your privacy notice. Not set yet.
  PRIVACY_URL: ""
}, window.RUBIX_CONFIG || {});
