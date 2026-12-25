
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const languageToggle = document.getElementById("languageToggle");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const translations = {
  EN: {
    "DOCUMENT SECURITY FOR ANDROID": "DOCUMENT SECURITY FOR ANDROID",
    "Protect your documents. Verify with confidence.": "Protect your documents. Verify with confidence.",
    "Stamp, digitally sign, encrypt and verify documents with ReceiptShield. Practical document protection, with offline cryptographic verification.":
      "Stamp, digitally sign, encrypt and verify documents with ReceiptShield. Practical document protection, with offline cryptographic verification.",
    "Download ReceiptShield": "Download ReceiptShield",
    "Explore features": "Explore features",
    "Android application · Offline verification": "Android application · Offline verification",
    "FEATURES": "FEATURES",
    "Tools for your important documents.": "Tools for your important documents.",
    "One application for essential document protection and file operations.":
      "One application for essential document protection and file operations.",
    "Document stamping": "Document stamping",
    "Add stamps and verification information to supported documents.":
      "Add stamps and verification information to supported documents.",
    "Digital signatures": "Digital signatures",
    "Apply cryptographic signatures to help establish document authenticity and integrity.":
      "Apply cryptographic signatures to help establish document authenticity and integrity.",
    "Offline verification": "Offline verification",
    "Verify supported ReceiptShield documents without requiring an internet connection.":
      "Verify supported ReceiptShield documents without requiring an internet connection.",
    "File encryption": "File encryption",
    "Encrypt and decrypt supported files to help protect their contents.":
      "Encrypt and decrypt supported files to help protect their contents.",
    "QR verification": "QR verification",
    "Use QR document information as part of the verification process.":
      "Use QR document information as part of the verification process.",
    "File management": "File management",
    "Access and manage supported files from your Android device.":
      "Access and manage supported files from your Android device.",
    "APPLICATION PREVIEW": "APPLICATION PREVIEW",
    "See the application.": "See the application.",
    "These are screenshots from the ReceiptShield Android application.":
      "These are screenshots from the ReceiptShield Android application.",
    "SECURITY": "SECURITY",
    "Document verification that works offline.": "Document verification that works offline.",
    "DOWNLOAD": "DOWNLOAD",
    "Get ReceiptShield for Android.": "Get ReceiptShield for Android.",
    "Choose where you want to get the application.": "Choose where you want to get the application."
  },
  SW: {
    "DOCUMENT SECURITY FOR ANDROID": "USALAMA WA NYARAKA KWA ANDROID",
    "Protect your documents. Verify with confidence.": "Linda nyaraka zako. Hakiki kwa uhakika.",
    "Stamp, digitally sign, encrypt and verify documents with ReceiptShield. Practical document protection, with offline cryptographic verification.":
      "Weka mihuri, saini za kidijitali, ficha na hakiki nyaraka kwa ReceiptShield. Ulinzi wa nyaraka na uhakiki wa kriptografia bila intaneti.",
    "Download ReceiptShield": "Pakua ReceiptShield",
    "Explore features": "Tazama vipengele",
    "Android application · Offline verification": "Programu ya Android · Uhakiki bila intaneti",
    "FEATURES": "VIPENGELE",
    "Tools for your important documents.": "Zana za nyaraka zako muhimu.",
    "One application for essential document protection and file operations.":
      "Programu moja kwa ulinzi wa nyaraka na usimamizi wa mafaili.",
    "Document stamping": "Kuweka mihuri kwenye nyaraka",
    "Add stamps and verification information to supported documents.":
      "Ongeza mihuri na taarifa za uhakiki kwenye nyaraka zinazotumika.",
    "Digital signatures": "Saini za kidijitali",
    "Apply cryptographic signatures to help establish document authenticity and integrity.":
      "Tumia saini za kriptografia kusaidia kuthibitisha uhalisi na uadilifu wa nyaraka.",
    "Offline verification": "Uhakiki bila intaneti",
    "Verify supported ReceiptShield documents without requiring an internet connection.":
      "Hakiki nyaraka zinazotumika za ReceiptShield bila kuhitaji intaneti.",
    "File encryption": "Usimbaji wa mafaili",
    "Encrypt and decrypt supported files to help protect their contents.":
      "Ficha na fungua mafaili yanayotumika ili kulinda yaliyomo.",
    "QR verification": "Uhakiki wa QR",
    "Use QR document information as part of the verification process.":
      "Tumia taarifa za QR kama sehemu ya mchakato wa uhakiki.",
    "File management": "Usimamizi wa mafaili",
    "Access and manage supported files from your Android device.":
      "Fikia na simamia mafaili yanayotumika kupitia simu yako ya Android.",
    "APPLICATION PREVIEW": "MUONEKANO WA PROGRAMU",
    "See the application.": "Ona muonekano wa programu.",
    "These are screenshots from the ReceiptShield Android application.":
      "Hizi ni picha za skrini kutoka kwenye programu ya ReceiptShield ya Android.",
    "SECURITY": "USALAMA",
    "Document verification that works offline.": "Uhakiki wa nyaraka unaofanya kazi bila intaneti.",
    "DOWNLOAD": "PAKUA",
    "Get ReceiptShield for Android.": "Pata ReceiptShield kwa Android.",
    "Choose where you want to get the application.": "Chagua mahali unapopenda kupata programu."
  }
};

const translatableElements = [
  ...document.querySelectorAll("h1, h2, h3, p, .eyebrow, .hero-small, .hero-buttons a")
].filter((element) => {
  return translations.EN[element.textContent.trim()] !== undefined;
});

const originalText = new Map(
  translatableElements.map((element) => [element, element.textContent.trim()])
);

function setLanguage(language) {
  translatableElements.forEach((element) => {
    const original = originalText.get(element);
    element.textContent = translations[language][original] || original;
  });

  document.documentElement.lang = language === "SW" ? "sw" : "en";
  languageToggle.textContent = language === "EN" ? "SW" : "EN";

  try {
    localStorage.setItem("receiptshield-language", language);
  } catch (_) {}
}

let language = "EN";

try {
  if (localStorage.getItem("receiptshield-language") === "SW") {
    language = "SW";
  }
} catch (_) {}

setLanguage(language);

if (languageToggle) {
  languageToggle.addEventListener("click", () => {
    language = language === "EN" ? "SW" : "EN";
    setLanguage(language);
  });
}

const year = document.getElementById("currentYear");
if (year) {
  year.textContent = new Date().getFullYear();
}
