/* ============================================================
   BRAND & PSYCHE — site settings
   Everything the founder is likely to change lives here.
   Pages read these values on load, so one edit updates every page.
   Leave a value as "" if you do not have it yet: the page then shows
   a marked placeholder (or runs the form in preview mode).
   ============================================================ */
window.BRAND_PSYCHE = window.STARSTRUCK = {
  instagram: {
    handle: "@brandandpsyche",
    url: "https://www.instagram.com/brandandpsyche/"
  },

  /* Shown in the contact section and footer once filled in. */
  email: "",

  /* Service prices as displayed ("Starting at ..."). */
  prices: {
    miniAudit: "$49",
    psychologyAudit: "$149",
    consultation: "$250",
    brandBuild: "$850"
  },

  /* Mini Brand Audit landing page (brand-audit.html). */
  audit: {
    deliveryTimeframe: "",   /* e.g. "3 business days". Shown before purchase, in the FAQ and on the confirmation. */
    refundPolicy: "",        /* One or two sentences for the FAQ. */
    checkoutUrl: ""          /* Payment link from your provider. Empty = preview mode (button opens the brand brief). */
  },

  /* Consultation booking page (Cal.com, Calendly ...). Empty = button opens the contact form. */
  booking: { url: "" },

  /* Form endpoints that accept a JSON POST (Formspree, Basin, your own API ...).
     Empty = preview mode: the form validates but sends nothing, and says so. */
  forms: {
    inquiryEndpoint: "",
    briefEndpoint: ""
  }
};
