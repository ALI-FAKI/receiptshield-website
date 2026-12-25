
document.addEventListener("DOMContentLoaded", () => {
    const menuBtn = document.getElementById("menuBtn");
    const navigation = document.getElementById("navigation");
    const languageBtn = document.getElementById("languageBtn");
    const versionInfo = document.getElementById("versionInfo");

    // Mobile navigation
    menuBtn.addEventListener("click", () => {
        navigation.classList.toggle("active");
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("active");
        });
    });

    // Language support
    let currentLanguage = localStorage.getItem("receiptshield-language") || "en";

    function updateLanguage(language) {
        currentLanguage = language;

        document.documentElement.lang = language;
        languageBtn.textContent = language === "en" ? "SW" : "EN";

        document.querySelectorAll("[data-en][data-sw]").forEach(element => {
            element.textContent = element.dataset[language];
        });

        localStorage.setItem("receiptshield-language", language);
    }

    languageBtn.addEventListener("click", () => {
        updateLanguage(currentLanguage === "en" ? "sw" : "en");
    });

    updateLanguage(currentLanguage);

    // Current release information
    async function loadReleaseInformation() {
        try {
            const response = await fetch(
                "https://multback.vercel.app/api/apps/receiptshield/latest",
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error("Release information unavailable");
            }

            const release = await response.json();

            const version = release.versionName || release.version || "Latest";
            const size = release.size || release.fileSize || "";

            versionInfo.textContent = size
                ? `Version ${version} · ${size}`
                : `Version ${version}`;

        } catch (error) {
            versionInfo.textContent = "Official Android release";
            console.warn("Could not load release information:", error);
        }
    }

    loadReleaseInformation();

    // Footer year
    document.getElementById("year").textContent =
        new Date().getFullYear();
});
