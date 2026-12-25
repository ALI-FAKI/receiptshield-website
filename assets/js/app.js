(() => {
  'use strict';

  /* =========================================================
     0. CONFIG
     ========================================================= */
  const RECEIPTSHIELD_API =
    'https://multback.vercel.app/api/apps/receiptshield/latest';
  const FALLBACK_DOWNLOAD =
    'https://multback.vercel.app/api/apps/receiptshield/download';

  /* =========================================================
     1. CURRENT YEAR
     ========================================================= */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =========================================================
     2. MOBILE MENU
     ========================================================= */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  const closeMenu = () => {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
  };

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mainNav.classList.toggle('is-open', !isOpen);
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!mainNav.classList.contains('is-open')) return;
      if (!mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* =========================================================
     3. HEADER SCROLL STATE
     ========================================================= */
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* =========================================================
     4. RELEASE INFO (fetched from API)
     - Shows version + file size + release date as pills
     - No persistent "checking" text; silently hides on failure
     - Updates the download button href to the official URL
     ========================================================= */
  const releaseMeta = document.getElementById('releaseMeta');
  const downloadButton = document.getElementById('downloadButton');

  const formatFileSize = (bytes) => {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size <= 0) return '';
    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(size / 1024)} KB`;
  };

  const formatReleaseDate = (date) => {
    if (!date) return '';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderReleaseMeta = (release) => {
    if (!releaseMeta || !release || !release.version_name) return;

    const pills = [];

    const versionPill = document.createElement('span');
    versionPill.className = 'release-pill';
    versionPill.textContent = `v${String(release.version_name).slice(0, 20)}`;
    pills.push(versionPill);

    const sizeLabel = formatFileSize(release.file_size_bytes);
    if (sizeLabel) {
      const sizePill = document.createElement('span');
      sizePill.className = 'release-pill';
      sizePill.textContent = sizeLabel;
      pills.push(sizePill);
    }

    const dateLabel = formatReleaseDate(release.created_at);
    if (dateLabel) {
      const datePill = document.createElement('span');
      datePill.className = 'release-pill';
      datePill.textContent = dateLabel;
      pills.push(datePill);
    }

    releaseMeta.innerHTML = '';
    pills.forEach((pill) => releaseMeta.appendChild(pill));
    releaseMeta.hidden = false;

    if (downloadButton && release.download_url) {
      downloadButton.href = release.download_url;
    }
  };

  const fetchReleaseInfo = async () => {
    if (!releaseMeta || !downloadButton) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(RECEIPTSHIELD_API, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (response.status === 404) {
        // No release yet — keep the button pointing at the fallback,
        // and leave the meta block hidden. No user-facing error.
        if (downloadButton) downloadButton.href = FALLBACK_DOWNLOAD;
        return;
      }

      if (!response.ok) throw new Error('Bad response');

      const data = await response.json();
      const release = data && data.success ? data.release : null;

      if (release && release.version_name) {
        renderReleaseMeta(release);
      } else {
        // Graceful fallback
        if (downloadButton) downloadButton.href = FALLBACK_DOWNLOAD;
      }
    } catch (err) {
      // Silently hide — never show "checking…" persistently.
      if (downloadButton) downloadButton.href = FALLBACK_DOWNLOAD;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  fetchReleaseInfo();

  /* =========================================================
     5. SCREENSHOT LIGHTBOX
     ========================================================= */
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');
  const screenshotList = document.getElementById('screenshotList');

  const openLightbox = (img) => {
    if (!lightbox || !lightboxImage || !img) return;
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxImage) return;
    lightbox.hidden = true;
    lightboxImage.src = '';
    lightboxImage.alt = '';
    document.body.style.overflow = '';
  };

  if (screenshotList) {
    screenshotList.querySelectorAll('figure').forEach((fig) => {
      const img = fig.querySelector('img');
      if (!img) return;

      fig.addEventListener('click', () => openLightbox(img));

      // Keyboard support (Enter / Space)
      fig.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(img);
        }
      });
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  /* =========================================================
     6. LANGUAGE TOGGLE (EN ↔ SW)
     ========================================================= */
  const translations = {
    en: {
      'nav.features': 'Features',
      'nav.screenshots': 'Screenshots',
      'nav.security': 'Security',
      'nav.download': 'Download',

      'hero.eyebrow': 'DOCUMENT SECURITY FOR ANDROID',
      'hero.title': 'Protect your documents. Verify with confidence.',
      'hero.intro':
        'Stamp, digitally sign, encrypt and verify documents with ReceiptShield. Practical document protection, with offline cryptographic verification.',
      'hero.ctaPrimary': 'Download ReceiptShield',
      'hero.ctaSecondary': 'Explore features',
      'hero.small': 'Android application · Offline verification',

      'features.eyebrow': 'FEATURES',
      'features.title': 'Tools for your important documents.',
      'features.subtitle':
        'One application for essential document protection and file operations.',
      'features.f1.title': 'Document stamping',
      'features.f1.desc':
        'Add stamps and verification information to supported documents.',
      'features.f2.title': 'Digital signatures',
      'features.f2.desc':
        'Apply cryptographic signatures to help establish document authenticity and integrity.',
      'features.f3.title': 'Offline verification',
      'features.f3.desc':
        'Verify supported ReceiptShield documents without requiring an internet connection.',
      'features.f4.title': 'File encryption',
      'features.f4.desc':
        'Encrypt and decrypt supported files to help protect their contents.',
      'features.f5.title': 'QR verification',
      'features.f5.desc':
        'Use QR document information as part of the verification process.',
      'features.f6.title': 'File management',
      'features.f6.desc':
        'Access and manage supported files from your Android device.',

      'screenshots.eyebrow': 'APPLICATION PREVIEW',
      'screenshots.title': 'See the application.',
      'screenshots.subtitle':
        'These are screenshots from the ReceiptShield Android application. Tap any image to enlarge.',

      'security.eyebrow': 'SECURITY',
      'security.title': 'Document verification that works offline.',
      'security.body':
        'ReceiptShield uses cryptographic methods to protect and verify supported documents. Its core offline verification process does not require an internet connection.',
      'security.link': 'Read the privacy policy',

      'download.eyebrow': 'DOWNLOAD',
      'download.title': 'Get ReceiptShield for Android.',
      'download.subtitle': 'Choose where you want to get the application.',
      'download.opt1.title': 'Direct download',
      'download.opt1.desc': 'Download the official ReceiptShield APK directly.',
      'download.opt1.button': 'Download APK',
      'download.opt1.small': 'Android APK · Official release',
      'download.opt2.title': 'FakiStore',
      'download.opt2.desc':
        'Visit FakiStore for ReceiptShield and other applications.',
      'download.opt2.button': 'Visit FakiStore',
      'download.opt2.small': 'Published and distributed by FakiStore',

      'footer.tagline': 'Document protection for Android.',
      'footer.supportLabel': 'Need help?',
      'footer.privacy': 'Privacy Policy',
      'footer.copyrightSuffix': 'Published by FakiStore.'
    },

    sw: {
      'nav.features': 'Vipengele',
      'nav.screenshots': 'Picha',
      'nav.security': 'Usalama',
      'nav.download': 'Pakua',

      'hero.eyebrow': 'USALAMA WA NYARAKA KWA ANDROID',
      'hero.title': 'Linda nyaraka zako. Thibitisha kwa uhakika.',
      'hero.intro':
        'Gonga muhuri, tia saini kidijitali, simba na thibitisha nyaraka kwa ReceiptShield. Ulinzi wa nyaraka wa vitendo, na uthibitishaji wa kriptografia bila mtandao.',
      'hero.ctaPrimary': 'Pakua ReceiptShield',
      'hero.ctaSecondary': 'Angalia vipengele',
      'hero.small': 'Programu ya Android · Uthibitishaji bila mtandao',

      'features.eyebrow': 'VIPENGELE',
      'features.title': 'Zana kwa nyaraka zako muhimu.',
      'features.subtitle':
        'Programu moja kwa ulinzi muhimu wa nyaraka na shughuli za faili.',
      'features.f1.title': 'Kugonga muhuri nyaraka',
      'features.f1.desc':
        'Ongeza mihuri na taarifa za uthibitishaji kwenye nyaraka zinazoungwa mkono.',
      'features.f2.title': 'Saini kidijitali',
      'features.f2.desc':
        'Tumia saini za kriptografia kusaidia kuthibitisha uhalali na uadilifu wa nyaraka.',
      'features.f3.title': 'Uthibitishaji bila mtandao',
      'features.f3.desc':
        'Thibitisha nyaraka za ReceiptShield zinazoungwa mkono bila kuhitaji muunganisho wa intaneti.',
      'features.f4.title': 'Usimbaji wa faili',
      'features.f4.desc':
        'Simba na simbua faili zinazoungwa mkono kusaidia kulinda yaliyomo.',
      'features.f5.title': 'Uthibitishaji wa QR',
      'features.f5.desc':
        'Tumia taarifa za QR za nyaraka kama sehemu ya mchakato wa uthibitishaji.',
      'features.f6.title': 'Usimamizi wa faili',
      'features.f6.desc':
        'Fikia na simamia faili zinazoungwa mkono kutoka kifaa chako cha Android.',

      'screenshots.eyebrow': 'MUONEKANO WA PROGRAMU',
      'screenshots.title': 'Tazama programu.',
      'screenshots.subtitle':
        'Hizi ni picha za skrini kutoka programu ya ReceiptShield ya Android. Gusa picha yoyote kuikuza.',

      'security.eyebrow': 'USALAMA',
      'security.title': 'Uthibitishaji wa nyaraka unaofanya kazi bila mtandao.',
      'security.body':
        'ReceiptShield hutumia mbinu za kriptografia kulinda na kuthibitisha nyaraka zinazoungwa mkono. Mchakato wake mkuu wa uthibitishaji bila mtandao hauhitaji muunganisho wa intaneti.',
      'security.link': 'Soma sera ya faragha',

      'download.eyebrow': 'PAKUA',
      'download.title': 'Pata ReceiptShield kwa Android.',
      'download.subtitle': 'Chagua mahali unapotaka kupata programu.',
      'download.opt1.title': 'Upakuaji wa moja kwa moja',
      'download.opt1.desc': 'Pakua APK rasmi ya ReceiptShield moja kwa moja.',
      'download.opt1.button': 'Pakua APK',
      'download.opt1.small': 'APK ya Android · Toleo rasmi',
      'download.opt2.title': 'FakiStore',
      'download.opt2.desc':
        'Tembelea FakiStore kwa ReceiptShield na programu zingine.',
      'download.opt2.button': 'Tembelea FakiStore',
      'download.opt2.small': 'Imechapishwa na kusambazwa na FakiStore',

      'footer.tagline': 'Ulinzi wa nyaraka kwa Android.',
      'footer.supportLabel': 'Unahitaji msaada?',
      'footer.privacy': 'Sera ya Faragha',
      'footer.copyrightSuffix': 'Imechapishwa na FakiStore.'
    }
  };

  const languageToggle = document.getElementById('languageToggle');
  let currentLang = 'en';

  const applyLanguage = (lang) => {
    const dict = translations[lang] || translations.en;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    document.documentElement.lang = lang;

    if (languageToggle) {
      languageToggle.textContent = lang === 'en' ? 'SW' : 'EN';
      languageToggle.setAttribute(
        'aria-label',
        lang === 'en' ? 'Switch to Swahili' : 'Switch to English'
      );
    }

    try {
      localStorage.setItem('receiptshield.lang', lang);
    } catch (_) { /* ignore */ }
  };

  if (languageToggle) {
    let stored = null;
    try { stored = localStorage.getItem('receiptshield.lang'); } catch (_) {}

    currentLang = stored === 'sw' ? 'sw' : 'en';
    applyLanguage(currentLang);

    languageToggle.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'sw' : 'en';
      applyLanguage(currentLang);
    });
  }

  /* =========================================================
     7. SMOOTH ANCHOR SCROLL
     ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const y =
        target.getBoundingClientRect().top + window.scrollY - headerHeight - 8;

      window.scrollTo({ top: y, behavior: 'smooth' });
      closeMenu();
    });
  });

  /* =========================================================
     8. REVEAL-ON-SCROLL
     ========================================================= */
  if ('IntersectionObserver' in window) {
    const revealables = document.querySelectorAll(
      '.section-heading, .feature, .screenshot-list figure, .download-option'
    );

    revealables.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
      el.style.transition =
        'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealables.forEach((el) => observer.observe(el));
  }
})();
