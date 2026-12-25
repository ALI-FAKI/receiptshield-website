const API_URL = "https://multback.vercel.app/api/apps/receiptshield/latest";
const DOWNLOAD_URL = "https://multback.vercel.app/api/apps/receiptshield/download";

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const languageToggle = document.getElementById("languageToggle");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function applyLanguage(language) {
  document.documentElement.lang = language.toLowerCase();

  document.querySelectorAll("[data-en][data-sw]").forEach((element) => {
    element.textContent = element.dataset[language];
  });

  if (languageToggle) {
    languageToggle.textContent = language === "EN" ? "SW" : "EN";
    languageToggle.setAttribute(
      "aria-label",
      language === "EN" ? "Switch to Swahili" : "Switch to English"
    );
  }

  try {
    localStorage.setItem("receiptshield-language", language);
  } catch (_) {
    // Language switching still works when browser storage is unavailable.
  }
}

let currentLanguage = "EN";

try {
  const savedLanguage = localStorage.getItem("receiptshield-language");
  if (savedLanguage === "SW" || savedLanguage === "EN") {
    currentLanguage = savedLanguage;
  }
} catch (_) {
  // Use English when browser storage is unavailable.
}

applyLanguage(currentLanguage);

if (languageToggle) {
  languageToggle.addEventListener("click", () => {
    currentLanguage = currentLanguage === "EN" ? "SW" : "EN";
    applyLanguage(currentLanguage);
  });
}

function findReleaseObject(data) {
  if (!data || typeof data !== "object") return {};

  if (data.release && typeof data.release === "object") return data.release;
  if (data.data && typeof data.data === "object") {
    if (data.data.release && typeof data.data.release === "object") {
      return data.data.release;
    }
    return data.data;
  }

  return data;
}

function formatFileSize(value) {
  if (value === undefined || value === null || value === "") return "";

  if (typeof value === "string" && /mb|kb|gb/i.test(value)) {
    return value;
  }

  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "";

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function loadReleaseInformation() {
  const versionElement = document.getElementById("releaseVersion");
  const metaElement = document.getElementById("releaseMeta");
  const downloadButton = document.getElementById("directDownload");

  if (downloadButton) {
    downloadButton.href = DOWNLOAD_URL;
  }

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Release service returned ${response.status}`);
    }

    const data = await response.json();
    const release = findReleaseObject(data);

    const version =
      release.versionName ||
      release.version_name ||
      release.version ||
      release.latest_version ||
      "1.4";

    const size = formatFileSize(
      release.fileSize ||
      release.file_size ||
      release.size ||
      release.apk_size
    );

    const versionCode =
      release.versionCode ||
      release.version_code ||
      "";

    if (versionElement) {
      versionElement.textContent = `Version ${String(version).replace(/^v/i, "")}`;
    }

    if (metaElement) {
      const details = [];
      if (versionCode) details.push(`Build ${versionCode}`);
      if (size) details.push(size);

      metaElement.textContent = details.length
        ? details.join(" · ")
        : "Official ReceiptShield release";
    }
  } catch (error) {
    if (versionElement) versionElement.textContent = "Version 1.4";
    if (metaElement) {
      metaElement.textContent = "Official release · Check FakiStore for updates";
    }
  }
}

const yearElement = document.getElementById("currentYear");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

loadReleaseInformation();
