/* =====================================================================
   TOPRONIX WEBSITE: YOUR SETTINGS
   This is the only file you fill in. Write between the quotes.
   Anything left "" or [] or false is not shown on the website.
   After a change run:  node source/tools/build.mjs
   ===================================================================== */
export default {
  /* Web address, without a slash at the end, e.g. "https://www.topronix.com".
     Needed for Google (sitemap and page addresses). */
  siteUrl: "https://kareemhasna15-beep.github.io/Toptronix",

  /* Google Search Console: the code from the "HTML tag" method, only the part inside content="..." */
  googleVerification: "",

  /* Contact details: shown in the footer and on the Contact page.
     Email and WhatsApp also switch on the buttons under the forms. */
  contact: {
    email: "",
    phone: "",
    whatsapp: "",          // with country code, e.g. "+961 70 000 000"
    address: "",           // use \n for a new line
  },
  /* Optional: address of a form service (Formspree or similar). Switches on a "Send" button. */
  formEndpoint: "",

  /* Company details for the Imprint page (required by law for websites in Germany and the EU) */
  company: { name: "", register: "", vat: "", director: "" },

  social: { facebook: "", instagram: "", linkedin: "", youtube: "", tiktok: "" },

  /* News on the home page: { date: "2027-01-15", title: "...", text: "...", image: "" } */
  news: [],

  /* YouTube link for the home page. It loads only after a click. */
  video: "",

  /* Partner countries as two-letter codes: { code: "LB", name: "Lebanon", partner: "" } */
  countries: [],

  /* { name: "...", role: "...", phone: "", email: "" } */
  contactPersons: [],

  /* Set to true only when you have the proof (certificate, confirmation from the manufacturer).
     ISO 9001 / 14001 and the hologram were switched on by the owner on 28 December 2026. */
  confirmed: {
    iso9001and14001: true,
    iso17025lab: false,
    securityHologram: true,
  },

  /* Official approvals of the carmakers. Write one in only when you have the letter for the TOPRONIX product,
     e.g. "mercedes-benz": ["MB-Approval 229.5 for XTRON 5W-40"]. It then appears in gold on the home page. */
  approvals: { "mercedes-benz": [], "bmw": [], "volkswagen-audi": [], "porsche": [] },

  /* Address of the Olyslager oil finder, if you subscribe to it. It then appears on the Oil Finder page. */
  olyslagerUrl: "",

  /* Fonts. The files are in assets/fonts. */
  fontHeadings: "Barlow Condensed",
  fontText: "Barlow",
};
