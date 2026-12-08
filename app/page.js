"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* =====================================================================
   GALLERY (safe mode)
   Photos ko /public/ folder me rakho: photo1.webp ... photo16.webp
   - Jo photos milengi wahi gallery me dikhengi
   - Ek bhi photo nahi hui to 5 "Insert your photo here" demo slides dikhengi
   ===================================================================== */
const GALLERY_MAX = 16;
const GALLERY_FOLDER = ""; // Empty means root of public folder
const GALLERY_EXT = "webp";
const PLACEHOLDER_COUNT = 5;

const GALLERY_CANDIDATES = Array.from(
  { length: GALLERY_MAX },
  (_, i) => `${GALLERY_FOLDER}/photo${i + 1}.${GALLERY_EXT}`
);

function probeImage(src) {
  return new Promise((resolve) => {
    try {
      const img = new window.Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/* =====================================================================
   CLIENT CONFIG — Hotel Patliputra Heritage (Patliputra Colony, Patna)
   Verified Address: Plot No. 286, Road No. 3E, Near Pensioner Bhawan,
                     New Patliputra Colony, Patliputra Colony, Patna, Bihar 800013
   Verified Phone: +91 82109 59366 | 4.6★ Rated | 11+ Years in Business
   Weddings (100–400) · Open Lawn & Bungalow · Banquet Hall · AC Stay & Homestay
   ===================================================================== */
const CLIENT_CONFIG = {
  clientId: "hotel_patliputra_heritage_patna_01",
  businessName: "Hotel Patliputra Heritage",
  subHeading: "Weddings & Banquet · Open Lawn · AC Stay & Homestay",
  tagline: "HERITAGE HOTEL, BANQUET HALL & OPEN LAWN VENUE IN PATNA",
  description:
    "Located at Plot No. 286, Road No. 3E, near Pensioner Bhawan in New Patliputra Colony, Patliputra Colony, Patna, Bihar 800013, Hotel Patliputra Heritage is a 4.6-star rated hotel and event venue hosting weddings and receptions (100 to 400 guests), open lawn and bungalow celebrations, Haldi, Mehndi, Sangeet, Tilak and Ring ceremonies, birthday and anniversary parties, corporate conferences, clean AC rooms and group homestay (up to 100 persons) with quality food, custom decor and polite staff.",
  city: "Patliputra Colony, Patna, Bihar",
  fullAddress:
    "Plot No. 286, Road No. 3E, Near Pensioner Bhawan, New Patliputra Colony, Patliputra Colony, Patna, Bihar 800013",
  phone: "+918210959366",
  cleanPhone: "918210959366",
  logoUrl: "/logo.png", // /public/logo.png (na ho to monogram dikhega)
  logoInitials: "PH",
  // TODO: yahan client ka asli Google write-review link replace karna hai
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJ1wB4-CpY7TkRyba-A4lR71A",
  mapsDirectionUrl:
    "https://www.google.com/maps/search/?api=1&query=Hotel+Patliputra+Heritage+J4G5+58X+New+Patliputra+Colony+Patna+Bihar+800013",
  // 8 Quick Actions (Kisi bhi link ko khali "" rakhne par uska button apne aap hide ho jayega)
  instagramUrl: "https://www.instagram.com/hotel_patliputra_heritage?bqrl=MTA0NXY1NDc4N2U0cQ==",
  facebookUrl: "https://www.facebook.com/share/1EX3M85N2n/",
  websiteUrl: "",
  googlePageUrl:
    "https://www.google.com/maps/search/?api=1&query=Hotel+Patliputra+Heritage+Patliputra+Colony+Patna",
  agencyName: "VR Max AI",
  agencyWhatsapp: "918700660097",
  agencyPhoneDisplay: "+91 87006 60097",
  customInstruction:
    "You are an authentic guest or event host in Patna, Bihar writing an unscripted Google Maps review for Hotel Patliputra Heritage in New Patliputra Colony, Patliputra Colony, Patna. Write like a real human speaking straight from the heart about their wedding and reception venue (100–400 guests), open lawn & bungalow celebrations, Haldi/Mehndi/Sangeet/Tilak/Ring ceremonies, birthday & anniversary parties, corporate events, clean AC rooms & group homestay (up to 100 persons), warm tasty food, pretty decorations and polite staff behaviour. Never use robotic or repetitive openings.",
  // NOTE: chips ke labels hotel-patliputra-heritage/app/api/reviews/route.js ke CHIPS se bilkul exact same hain
  chips: [
    {
      label: "All",
      context:
        "overall hotel stay, banquet and event experience at Hotel Patliputra Heritage",
    },
    {
      label: "Weddings & Receptions",
      context:
        "spacious wedding and reception venue for 100 to 400 guests with smooth event management",
    },
    {
      label: "Open Lawn & Bungalow",
      context:
        "charming open lawn and bungalow-style event space for outdoor and indoor celebrations",
    },
    {
      label: "Haldi, Mehndi & Sangeet",
      context:
        "vibrant arrangements for Haldi, Mehndi, Sangeet, Tilak and Ring ceremonies",
    },
    {
      label: "Hotel Stay & Homestay",
      context:
        "clean, comfortable AC rooms and group homestay accommodation for families and wedding guests",
    },
    {
      label: "Birthday & Family Parties",
      context:
        "private, welcoming party hall for birthday parties, anniversaries and family gatherings",
    },
    {
      label: "Corporate & Conferences",
      context:
        "organized hall space for corporate events, business meetings and conferences",
    },
    {
      label: "Quality Food & Catering",
      context:
        "delicious, freshly prepared food served warm with smooth catering service",
    },
    {
      label: "Decor & Lighting",
      context:
        "pretty custom decorations, warm lighting and clear sound system for celebrations",
    },
    {
      label: "Polite Staff",
      context:
        "polite, attentive staff behaviour and helpful hospitality throughout the stay or event",
    },
    {
      label: "Patliputra Colony Patna",
      context:
        "prime, easy-to-reach location in New Patliputra Colony, Patliputra Colony, Patna",
    },
  ],
};

const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(
  `${CLIENT_CONFIG.businessName}, ${CLIENT_CONFIG.fullAddress}`
)}&output=embed`;

const AGENCY_WA_LINK = `https://wa.me/${
  CLIENT_CONFIG.agencyWhatsapp
}?text=${encodeURIComponent(
  "Hi VR Max AI, I want to get a QR review system for my business."
)}`;

/* =====================================================================
   TYPEWRITER HOOK
   ===================================================================== */
function useTypewriter(fullText, totalMs = 2300) {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayText("");
      setIsTyping(false);
      return;
    }

    setDisplayText("");
    setIsTyping(true);

    const COMMA_PAUSE = 90;
    const commas = (fullText.match(/,/g) || []).length;
    const base = Math.min(
      26,
      Math.max(10, (totalMs - commas * COMMA_PAUSE) / fullText.length)
    );

    const times = [];
    let t = 0;

    for (let i = 0; i < fullText.length; i++) {
      t += base;
      times.push(t);
      if (fullText[i] === ",") t += COMMA_PAUSE;
    }

    const start = performance.now();
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      let n = 0;

      while (n < times.length && times[n] <= elapsed) n++;

      setDisplayText(fullText.slice(0, n));

      if (n >= fullText.length) {
        setIsTyping(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [fullText, totalMs]);

  return { displayText, isTyping };
}

/* =====================================================================
   CLIPBOARD HELPER
   ===================================================================== */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    ta.remove();

    return ok;
  } catch {
    return false;
  }
}

/* =====================================================================
   ROYAL HERITAGE HOSPITALITY CHIME (Web Audio API)
   Warm brass & chandelier welcome chord
   ===================================================================== */
function playHeritageWelcomeChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.44, now);
    master.connect(ctx.destination);

    [392.0, 493.88, 587.33, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + idx * 0.085;
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.16, startAt + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.5);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.54);
    });

    const played = ctx.state === "running";
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
    return played;
  } catch {
    return false;
  }
}

export default function HotelPatliputraHeritagePage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introLit, setIntroLit] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const soundPlayedRef = useRef(false);

  const [selectedLabels, setSelectedLabels] = useState(["All"]);
  const firstRunRef = useRef(true);
  const [language, setLanguage] = useState("ENGLISH");
  const [reviewDraft, setReviewDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  // Gallery state
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const galleryTouchStartXRef = useRef(0);

  const isDemoGallery = galleryPhotos.length === 0;
  const slideCount = isDemoGallery ? PLACEHOLDER_COUNT : galleryPhotos.length;

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const recentLengthsRef = useRef([]);

  const { displayText, isTyping } = useTypewriter(reviewDraft);

  useEffect(() => {
    setMounted(true);

    return () => {
      requestIdRef.current++;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Opening-only 2.1-Second Heritage Bungalow & Royal Lawn Celebration Intro
  useEffect(() => {
    if (!mounted) return;

    const triggerSoundOnce = () => {
      if (soundPlayedRef.current) return;
      const ok = playHeritageWelcomeChime();
      if (ok) soundPlayedRef.current = true;
    };

    const lightTimer = window.setTimeout(() => {
      setIntroLit(true);
      triggerSoundOnce();
    }, 250);

    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, 1780);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2180);

    const onFirstTouch = () => {
      if (!soundPlayedRef.current) {
        playHeritageWelcomeChime();
        soundPlayedRef.current = true;
      }
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch, { passive: true });

    return () => {
      window.clearTimeout(lightTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointerdown", onFirstTouch);
    };
  }, [mounted]);

  // Check which gallery photos actually exist in /public
  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    Promise.all(GALLERY_CANDIDATES.map(probeImage)).then((results) => {
      if (cancelled) return;
      setGalleryPhotos(results.filter(Boolean));
      setGalleryIndex(0);
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Gallery automatic sliding - every 3 seconds
  useEffect(() => {
    if (!mounted || slideCount < 2) return;

    const galleryTimer = window.setInterval(() => {
      setGalleryIndex((current) => (current + 1) % slideCount);
    }, 3000);

    return () => window.clearInterval(galleryTimer);
  }, [mounted, slideCount]);

  function handleGalleryTouchStart(event) {
    galleryTouchStartXRef.current = event.changedTouches[0].clientX;
  }

  function handleGalleryTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = galleryTouchStartXRef.current - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0) {
      setGalleryIndex((current) => (current + 1) % slideCount);
    } else {
      setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
    }
  }

  function handleGalleryPrevious() {
    setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function handleGalleryNext() {
    setGalleryIndex((current) => (current + 1) % slideCount);
  }

  const generateAIReview = useCallback(async (labels, lang) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setCopied(false);
    setError("");
    setNotice("");
    setReviewDraft("");

    try {
      const effectiveFocus = labels.join(" + ");

      const res = await fetch("/api/reviews", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          businessName: CLIENT_CONFIG.businessName,
          category: CLIENT_CONFIG.tagline,
          description: CLIENT_CONFIG.description,
          city: CLIENT_CONFIG.city,
          selectedService: effectiveFocus,
          selectedChips: labels,
          customInstruction: CLIENT_CONFIG.customInstruction,
          language: lang,
          nonce: Math.random().toString(36).substring(2, 12),
          timestamp: Date.now(),
          randomSeed: Math.floor(Math.random() * 100000),
          recentLengths: recentLengthsRef.current,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || `Draft generation failed (${res.status}).`
        );
      }

      if (!data.review?.trim()) {
        throw new Error("The API returned an empty draft.");
      }

      if (requestId !== requestIdRef.current) return;

      if (data.meta) {
        recentLengthsRef.current = [
          ...recentLengthsRef.current,
          data.meta,
        ].slice(-6);
      }

      setReviewDraft(data.review.trim());
    } catch (err) {
      if (err.name === "AbortError") return;

      if (requestId === requestIdRef.current) {
        setError(err.message || "Unable to generate a draft.");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const delay = firstRunRef.current ? 0 : 350;
    firstRunRef.current = false;

    const t = setTimeout(
      () => generateAIReview(selectedLabels, language),
      delay
    );

    return () => {
      clearTimeout(t);
      abortControllerRef.current?.abort();
    };
  }, [mounted, selectedLabels, language, generateAIReview]);

  function handleChipChange(chipObj) {
    if (chipObj.label === "All") {
      if (selectedLabels.length === 1 && selectedLabels[0] === "All") {
        generateAIReview(["All"], language);
      } else {
        setSelectedLabels(["All"]);
      }
      return;
    }

    let next = selectedLabels.filter((l) => l !== "All");

    if (next.includes(chipObj.label)) {
      next = next.filter((l) => l !== chipObj.label);
    } else {
      next = [...next, chipObj.label];

      if (next.length > 3) {
        next = next.slice(-3);
      }
    }

    setSelectedLabels(next.length ? next : ["All"]);
  }

  function handleLanguageChange(lang) {
    if (lang === language) {
      generateAIReview(selectedLabels, lang);
      return;
    }

    setLanguage(lang);
  }

  async function handleCopyAndRedirect() {
    if (!reviewDraft || loading || isTyping) return;

    const ok = await copyToClipboard(reviewDraft);

    if (!ok) {
      setError(
        "Could not copy the draft. Please select and copy it manually."
      );
      return;
    }

    setCopied(true);

    if (!CLIENT_CONFIG.googleReviewUrl) {
      setNotice("Review copied. Google review link is not set yet.");
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setTimeout(() => {
      window.location.href = CLIENT_CONFIG.googleReviewUrl;
    }, 550);
  }

  function handleSaveContact() {
    try {
      const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${CLIENT_CONFIG.businessName}
ORG:${CLIENT_CONFIG.businessName}
TEL;TYPE=CELL:${CLIENT_CONFIG.phone}
ADR;TYPE=WORK:;;${CLIENT_CONFIG.fullAddress};;;;
NOTE:${CLIENT_CONFIG.subHeading}
END:VCARD`;

      const blob = new Blob([vcard], {
        type: "text/vcard;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${CLIENT_CONFIG.businessName.replace(/[^A-Za-z0-9]+/g, "_")}.vcf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download contact card.");
    }
  }

  // Matches the dark heritage maroon intro backdrop before hydration so there is ZERO white flash
  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 50% 42%, #4d0c16 0%, #29050a 58%, #140204 100%)",
        }}
      />
    );
  }

  return (
    <main className="soft-luxury-viewport">
      {/* =========================================
          OPENING-ONLY 2.1-SECOND HERITAGE BUNGALOW & CELEBRATION LAWN INTRO
          Inspired by Hotel Patliputra Heritage's Royal Maroon & Gold Signboard
          ========================================= */}
      {showIntro && (
        <div
          className={`heritage-intro-overlay ${introLit ? "lit" : ""} ${
            introFading ? "fading" : ""
          }`}
          onClick={() => {
            setIntroLit(true);
            playHeritageWelcomeChime();
            soundPlayedRef.current = true;
          }}
          role="presentation"
        >
          <div className="heritage-intro-glow" aria-hidden="true"></div>

          <div className="heritage-intro-card">
            <div className="heritage-3d-stage" aria-hidden="true">
              <span className="heritage-halo ring-1"></span>
              <span className="heritage-halo ring-2"></span>

              {/* 3D Heritage Bungalow Facade + Golden Gate + Warm Lawn Lights */}
              <div className="heritage-svg-model">
                <svg viewBox="0 0 248 174" width="230" height="162" fill="none">
                  <defs>
                    <linearGradient
                      id="heritageGold3d"
                      x1="28"
                      y1="18"
                      x2="220"
                      y2="148"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff6d6" />
                      <stop offset="48%" stopColor="#e2b04f" />
                      <stop offset="100%" stopColor="#996414" />
                    </linearGradient>
                    <linearGradient
                      id="heritageMaroon3d"
                      x1="44"
                      y1="44"
                      x2="204"
                      y2="146"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#8c1d2e" />
                      <stop offset="52%" stopColor="#5e101c" />
                      <stop offset="100%" stopColor="#33060d" />
                    </linearGradient>
                  </defs>

                  {/* Soft courtyard shadow */}
                  <ellipse
                    cx="124"
                    cy="156"
                    rx="96"
                    ry="10"
                    fill="#0d0103"
                    opacity="0.64"
                  />

                  {/* Decorative Golden Celebration Fairy-Light Arc */}
                  <path
                    d="M36 46Q124 14 212 46"
                    stroke="url(#heritageGold3d)"
                    strokeWidth="1.2"
                    strokeDasharray="3 5"
                    opacity="0.72"
                  />
                  <circle className="lawn-light" cx="62" cy="36" r="2.6" fill="#fff3c4" />
                  <circle className="lawn-light l-2" cx="92" cy="29" r="2.6" fill="#fde68a" />
                  <circle className="lawn-light l-3" cx="156" cy="29" r="2.6" fill="#fde68a" />
                  <circle className="lawn-light" cx="186" cy="36" r="2.6" fill="#fff3c4" />

                  {/* Heritage Bungalow & Banquet Building */}
                  <rect
                    x="46"
                    y="52"
                    width="156"
                    height="94"
                    rx="10"
                    fill="url(#heritageMaroon3d)"
                    stroke="url(#heritageGold3d)"
                    strokeWidth="1.8"
                  />

                  {/* Royal Heritage Crown Arch Top */}
                  <path
                    d="M86 52C92 33 106 25 124 25C142 25 156 33 162 52H86Z"
                    fill="url(#heritageGold3d)"
                  />
                  <circle cx="124" cy="20" r="3.6" fill="#fff7d6" />

                  {/* Glowing Hotel & Banquet Windows */}
                  <rect
                    x="62"
                    y="66"
                    width="24"
                    height="22"
                    rx="4"
                    fill="#fffaf0"
                    opacity="0.94"
                    stroke="#e2b04f"
                    strokeWidth="1"
                  />
                  <rect
                    x="112"
                    y="66"
                    width="24"
                    height="22"
                    rx="4"
                    fill="#fffaf0"
                    opacity="0.94"
                    stroke="#e2b04f"
                    strokeWidth="1"
                  />
                  <rect
                    x="162"
                    y="66"
                    width="24"
                    height="22"
                    rx="4"
                    fill="#fffaf0"
                    opacity="0.94"
                    stroke="#e2b04f"
                    strokeWidth="1"
                  />

                  {/* Lower Illuminated Lawn Veranda Arches */}
                  <path
                    d="M62 146V110C62 103 67 99 74 99C81 99 86 103 86 110V146H62Z"
                    fill="#f8e3be"
                    opacity="0.82"
                    stroke="#e2b04f"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M162 146V110C162 103 167 99 174 99C181 99 186 103 186 110V146H162Z"
                    fill="#f8e3be"
                    opacity="0.82"
                    stroke="#e2b04f"
                    strokeWidth="1.1"
                  />

                  {/* Grand Golden Heritage Entrance Gate */}
                  <path
                    d="M104 146V108C104 97 113 91 124 91C135 91 144 97 144 108V146H104Z"
                    fill="#fffaf2"
                    stroke="url(#heritageGold3d)"
                    strokeWidth="2.2"
                  />
                  <line
                    x1="124"
                    y1="91"
                    x2="124"
                    y2="146"
                    stroke="#996414"
                    strokeWidth="1.3"
                  />

                  {/* Grand Entrance Plinth */}
                  <rect
                    x="84"
                    y="142"
                    width="80"
                    height="6"
                    rx="3"
                    fill="url(#heritageGold3d)"
                  />
                </svg>
              </div>
            </div>

            <div className="heritage-intro-meta">
              <p className="heritage-intro-brand">
                {CLIENT_CONFIG.businessName}
              </p>
              <div className="heritage-intro-pill">
                <span className="heritage-pill-dot"></span>
                <span>WEDDINGS • BANQUET • STAY • PATNA</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          WARM HERITAGE IVORY & ROYAL MAROON-GOLD BACKGROUND
          ========================================= */}
      <div className="fixed-bg" aria-hidden="true">
        <span className="bg-silk-wave"></span>
        <span className="bg-orb bg-orb-one"></span>
        <span className="bg-orb bg-orb-two"></span>

        {/* Top-left Heritage Architectural Ring */}
        <svg className="bg-rosette bg-rosette-top" viewBox="0 0 200 200" fill="none">
          <circle
            cx="100"
            cy="100"
            r="84"
            stroke="#6e1422"
            strokeWidth="1.2"
            strokeDasharray="10 10"
          />
          <circle cx="100" cy="100" r="58" stroke="#c58e2b" strokeWidth="1.15" />
          <circle
            cx="100"
            cy="100"
            r="32"
            stroke="#6e1422"
            strokeWidth="1.1"
            strokeDasharray="4 8"
          />
        </svg>

        {/* Bottom-right Heritage Architectural Ring */}
        <svg
          className="bg-rosette bg-rosette-bottom"
          viewBox="0 0 220 220"
          fill="none"
        >
          <circle
            cx="110"
            cy="110"
            r="92"
            stroke="#c58e2b"
            strokeWidth="1.2"
            strokeDasharray="12 12"
          />
          <circle cx="110" cy="110" r="64" stroke="#6e1422" strokeWidth="1" />
        </svg>

        {/* Graceful Heritage Filigree Waves */}
        <svg
          className="bg-waves-svg"
          viewBox="0 0 420 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <g stroke="#ead8c6" strokeWidth="1.15" opacity="0.78">
            <path d="M-20 180Q110 140 220 180T440 180" />
            <path d="M-20 510Q110 470 220 510T440 510" />
            <path d="M-20 800Q110 760 220 800T440 800" />
          </g>
          <g
            stroke="#6e1422"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.6"
          >
            <path
              className="bg-wave-beam"
              d="M-20 180Q110 140 220 180T440 180"
            />
            <path
              className="bg-wave-beam wave-slow"
              d="M-20 800Q110 760 220 800T440 800"
            />
          </g>
          <g
            stroke="#c58e2b"
            strokeWidth="1.85"
            strokeLinecap="round"
            opacity="0.76"
          >
            <path
              className="bg-wave-beam wave-alt"
              d="M-20 510Q110 470 220 510T440 510"
            />
          </g>
        </svg>
      </div>

      <div className="main-content-flow">
        {/* Logo */}
        <div className="brand-medallion-badge">
          <div
            className="logo-circle-container"
            role="img"
            aria-label={`${CLIENT_CONFIG.businessName} logo`}
          >
            {!logoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={CLIENT_CONFIG.logoUrl}
                alt=""
                className="logo-img"
                onError={() => setLogoFailed(true)}
                draggable={false}
              />
            ) : (
              <span className="logo-monogram">
                {CLIENT_CONFIG.logoInitials}
              </span>
            )}
          </div>

          <h1 className="brand-main-title">{CLIENT_CONFIG.businessName}</h1>
        </div>

        <p className="brand-serif-subtitle">{CLIENT_CONFIG.subHeading}</p>

        {/* Heritage Arch Crest Divider */}
        <div className="royal-shahi-divider">
          <span className="divider-line"></span>
          <span className="divider-crest" aria-hidden="true">
            <svg
              viewBox="0 0 24 20"
              width="18"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 16h18M5 16V8l7-5 7 5v8" />
              <path d="M10 16v-4h4v4" />
            </svg>
          </span>
          <span className="divider-line"></span>
        </div>

        <div className="stars-cluster" aria-hidden="true">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        <p className="experience-tracker-title">SHARE YOUR EXPERIENCE</p>

        {/* Filter Chips */}
        <div className="floating-pills-cloud">
          {CLIENT_CONFIG.chips.map((chip) => {
            const active = selectedLabels.includes(chip.label);

            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipChange(chip)}
                aria-pressed={active}
                className={`embossed-pill ${active ? "active" : ""}`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <p className="chip-hint">Tap up to 3 keywords for your review</p>

        {/* Language Selector */}
        <div className="capsule-lang-dock">
          {["ENGLISH", "HINGLISH"].map((lang) => {
            const active = language === lang;

            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                aria-pressed={active}
                className={`capsule-lang-btn ${active ? "active" : ""}`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Review Box with Animated Waiting Loader */}
        <div className="signature-review-box">
          <div className="box-top-ribbon">
            <div className="label-badge">
              <span className="dot-ping"></span>
              YOUR REVIEW
            </div>

            <button
              type="button"
              disabled={loading || isTyping}
              onClick={() => generateAIReview(selectedLabels, language)}
              className="top-rewrite-btn"
            >
              <span>Rewrite</span>
            </button>
          </div>

          <div className="review-display-zone">
            {loading ? (
              <div className="ai-loader-stage" role="status" aria-live="polite">
                <div className="ai-loader-lines" aria-hidden="true">
                  <span className="ai-skel-line line-1"></span>
                  <span className="ai-skel-line line-2"></span>
                  <span className="ai-skel-line line-3"></span>
                  <span className="ai-writing-nib">
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle
                        cx="11"
                        cy="11"
                        r="1.5"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                </div>
                <div className="ai-loader-status">
                  <span className="ai-spark-pulse" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="currentColor"
                    >
                      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                    </svg>
                  </span>
                  <span className="ai-status-text">Writing your review</span>
                  <span className="ai-typing-dots" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            ) : error ? (
              <p className="review-error">{error}</p>
            ) : reviewDraft ? (
              <p className="review-body-text">
                {displayText}
                {isTyping && <span className="typewriter-cursor"></span>}
              </p>
            ) : (
              <p className="review-placeholder">
                Your review draft will appear here.
              </p>
            )}
          </div>

          <div className="card-ornament-center">
            <span>◆</span>
          </div>

          <button
            type="button"
            disabled={loading || isTyping || !reviewDraft}
            onClick={handleCopyAndRedirect}
            className={`full-luxury-copy-btn ${copied ? "copied" : ""}`}
          >
            <span>
              {copied
                ? CLIENT_CONFIG.googleReviewUrl
                  ? "Copied! Opening Google..."
                  : "Copied!"
                : "Copy & Paste on Google"}
            </span>
          </button>

          <p className="card-disclaimer-note">
            {notice || "Please review the wording before posting."}
          </p>
        </div>

        {/* =========================================
            QUICK ACTIONS (SCULPTED 3D HERITAGE GOLD & MAROON BUTTONS)
            ========================================= */}
        <div className="quick-actions-card">
          <div className="soft-action-grid">
            <div className="action-row-upper">
              {CLIENT_CONFIG.phone?.trim() && (
                <a
                  href={`tel:${CLIENT_CONFIG.phone.trim()}`}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Call</span>
                </a>
              )}

              {CLIENT_CONFIG.cleanPhone?.trim() && (
                <a
                  href={`https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
                      <g transform="translate(12 11.7) scale(0.46) translate(-12 -12)">
                        <path
                          fill="currentColor"
                          style={{ stroke: "none" }}
                          d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="icon-tag">WhatsApp</span>
                </a>
              )}

              {CLIENT_CONFIG.phone?.trim() && (
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9.5" cy="7.5" r="3.8" />
                      <path d="M2.8 20.2v-1.4a4.8 4.8 0 0 1 4.8-4.8h3.8a4.8 4.8 0 0 1 4.8 4.8v1.4" />
                      <path d="M19.5 7.5v5.4M16.8 10.2h5.4" />
                    </svg>
                  </div>
                  <span className="icon-tag">Save Contact</span>
                </button>
              )}

              {CLIENT_CONFIG.mapsDirectionUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.mapsDirectionUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6.8-5.6-6.8-11.2a6.8 6.8 0 1 1 13.6 0C18.8 15.4 12 21 12 21z" />
                      <circle cx="12" cy="9.8" r="2.6" />
                    </svg>
                  </div>
                  <span className="icon-tag">Directions</span>
                </a>
              )}
            </div>

            <div className="action-row-lower">
              {CLIENT_CONFIG.instagramUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.instagramUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.4"
                        cy="6.6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </div>
                  <span className="icon-tag">Instagram</span>
                </a>
              )}

              {CLIENT_CONFIG.facebookUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.facebookUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.6h3V21h3.7v-6.9h3l.8-3.6h-3.8V7.8c0-.7.5-1.2 1.2-1.2h2.6V3z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Facebook</span>
                </a>
              )}

              {CLIENT_CONFIG.websiteUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.websiteUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19" />
                      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Website</span>
                </a>
              )}

              {CLIENT_CONFIG.googlePageUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.googlePageUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392A5.5 5.5 0 1 0 17.125 14H13v-3h7.945z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Google Page</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* =========================================
            PHOTO GALLERY
            ========================================= */}
        <section
          className="cafe-gallery-section"
          aria-label="Hotel Patliputra Heritage venue and rooms gallery"
        >
          <div className="gallery-heading">
            <span className="gallery-eyebrow">
              HOTEL PATLIPUTRA HERITAGE • PATNA
            </span>

            <h2 className="gallery-title">Explore Our Venue & Rooms</h2>

            <p className="gallery-subtitle">
              Open lawn, banquet hall, wedding decor & comfortable AC rooms
            </p>
          </div>

          <div
            className="gallery-slider"
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
            onTouchCancel={() => {
              galleryTouchStartXRef.current = 0;
            }}
          >
            <div
              className="gallery-track"
              style={{
                transform: `translate3d(-${galleryIndex * 100}%, 0, 0)`,
              }}
            >
              {isDemoGallery
                ? Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-placeholder-${index + 1}`}
                    >
                      <div className="gallery-image-frame gallery-placeholder-frame">
                        <div className="gallery-placeholder-inner">
                          <div className="gallery-placeholder-icon">
                            <svg
                              viewBox="0 0 24 24"
                              width="26"
                              height="26"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                          <p className="gallery-placeholder-title">
                            Insert your photo here
                          </p>
                          <p className="gallery-placeholder-hint">
                            Photo {index + 1} • add photo{index + 1}.
                            {GALLERY_EXT} in public folder
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                : galleryPhotos.map((src, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-photo-${index + 1}`}
                    >
                      <div className="gallery-image-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${CLIENT_CONFIG.businessName} gallery photo ${index + 1}`}
                          className="gallery-real-img"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
            </div>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={handleGalleryPrevious}
              aria-label="Previous gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={handleGalleryNext}
              aria-label="Next gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="gallery-bottom-controls">
            <div className="gallery-dots" aria-label="Gallery slides">
              {Array.from({ length: slideCount }).map((_, index) => (
                <button
                  key={`gallery-dot-${index + 1}`}
                  type="button"
                  className={`gallery-dot ${
                    galleryIndex === index ? "active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={galleryIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="gallery-counter">
              {String(galleryIndex + 1).padStart(2, "0")}
              <span className="gallery-counter-divider"> / </span>
              {String(slideCount).padStart(2, "0")}
            </span>
          </div>
        </section>

        {/* Map Card */}
        <div className="embedded-map-card">
          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-card-header-link"
          >
            <div className="address-highlight-box">
              <p className="agency-clean-address">
                <strong>Address:</strong> {CLIENT_CONFIG.fullAddress}
              </p>
            </div>

            <div className="map-card-header">
              <span>Visit Us • New Patliputra Colony, Patna (Bihar)</span>
            </div>
          </a>

          <div className="map-iframe-container">
            <iframe
              title={`${CLIENT_CONFIG.businessName} Location`}
              src={MAP_EMBED_URL}
              width="100%"
              height="170"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-directions-link"
          >
            Get Directions on Google Maps &rarr;
          </a>
        </div>

        {/* Mini Footer */}
        <footer className="mini-footer">
          <span className="mini-footer-pill">
            Powered by <strong>{CLIENT_CONFIG.agencyName}</strong>
            <span className="mini-footer-dot">•</span>
            Get QR:
            <a href={AGENCY_WA_LINK} target="_blank" rel="noreferrer">
              {CLIENT_CONFIG.agencyPhoneDisplay}
            </a>
          </span>
        </footer>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

        /* =========================================
           HOTEL PATLIPUTRA HERITAGE — PATLIPUTRA COLONY, PATNA
           WARM HERITAGE IVORY (#fcf8f1) + ROYAL HERITAGE MAROON (#6e1422) + ANTIQUE GOLD (#c58e2b)
           ========================================= */

        :root {
          --brand: #6e1422;
          --brand-dark: #380710;
          --brand-light: #fcf2f3;
          --gold: #c58e2b;
          --gold-soft: #e3ba68;
          --ink: #2b1518;
          --muted: #785d60;
          --border: rgba(110, 20, 34, 0.15);
          --line: #ebd8ca;
          --surface: rgba(255, 253, 250, 0.97);
          --shadow: 0 12px 34px rgba(56, 7, 16, 0.08);
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #fcf8f1 !important;
          min-height: 100% !important;
          overflow-x: hidden !important;
          -webkit-font-smoothing: antialiased;
        }

        /* =========================================
           FIXED BACKGROUND (GPU-Isolated Warm Heritage Ivory & Gold Mist)
           ========================================= */

        .fixed-bg {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          height: 100lvh;
          overflow: hidden;

          background:
            radial-gradient(ellipse at 12% 8%, #f6e4c8 0%, transparent 48%),
            radial-gradient(ellipse at 92% 46%, #f5dde1 0%, transparent 46%),
            linear-gradient(160deg, #fdfaf4, #ffffff 52%, #f6ede4);

          z-index: 0;
          pointer-events: none;

          transform: translate3d(0, 0, 0);
          -webkit-transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          contain: strict;
        }

        .fixed-bg::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(197, 142, 43, 0.11) 1px,
            transparent 1px
          );
          background-size: 26px 26px;
        }

        .bg-silk-wave {
          position: absolute;
          top: -30%;
          left: -40%;
          width: 180%;
          height: 160%;
          background: linear-gradient(
            115deg,
            transparent 35%,
            rgba(255, 250, 238, 0.82) 48%,
            rgba(232, 196, 128, 0.26) 52%,
            transparent 65%
          );
          will-change: transform;
          animation: silkWave 13s ease-in-out infinite alternate;
        }

        @keyframes silkWave {
          0% {
            transform: translate3d(-12%, -4%, 0) rotate(-3deg);
          }
          100% {
            transform: translate3d(12%, 4%, 0) rotate(3deg);
          }
        }

        .bg-orb {
          position: absolute;
          width: 390px;
          height: 390px;
          border-radius: 50%;
          opacity: 0.5;
          will-change: transform;
          animation: orbFloat 9.5s ease-in-out infinite alternate;
        }

        .bg-orb-one {
          top: -150px;
          right: -140px;
          background: radial-gradient(
            circle,
            rgba(236, 194, 114, 0.58) 0%,
            rgba(236, 194, 114, 0.16) 48%,
            transparent 72%
          );
        }

        .bg-orb-two {
          bottom: 4%;
          left: -195px;
          background: radial-gradient(
            circle,
            rgba(216, 146, 160, 0.42) 0%,
            rgba(216, 146, 160, 0.12) 48%,
            transparent 72%
          );
          animation-delay: -4.5s;
        }

        .bg-rosette {
          position: absolute;
          opacity: 0.2;
          will-change: transform;
        }

        .bg-rosette-top {
          width: 190px;
          height: 190px;
          top: 48px;
          left: -76px;
          animation: rosetteSpin 34s linear infinite;
        }

        .bg-rosette-bottom {
          width: 220px;
          height: 220px;
          bottom: 64px;
          right: -86px;
          animation: rosetteSpinReverse 40s linear infinite;
        }

        .bg-waves-svg {
          position: absolute;
          width: 100%;
          height: 100%;
          opacity: 0.46;
          transform: translate3d(0, 0, 0);
        }

        .bg-wave-beam {
          stroke-dasharray: 46 380;
          animation: waveGlide 5.2s linear infinite;
        }

        .wave-alt {
          animation-duration: 6.4s;
          animation-direction: reverse;
        }

        .wave-slow {
          animation-duration: 7.6s;
        }

        @keyframes waveGlide {
          to {
            stroke-dashoffset: -426;
          }
        }

        @keyframes rosetteSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rosetteSpinReverse {
          to {
            transform: rotate(-360deg);
          }
        }

        @keyframes orbFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(18px, 24px, 0) scale(1.08);
          }
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           2.1-SECOND HERITAGE BUNGALOW INTRO OVERLAY
           ========================================= */

        .heritage-intro-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(
            circle at 50% 42%,
            #4d0c16 0%,
            #29050a 58%,
            #140204 100%
          );
          opacity: 1;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .heritage-intro-overlay::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(255, 240, 194, 0.1) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          pointer-events: none;
        }

        .heritage-intro-overlay.fading {
          opacity: 0;
          transform: scale(1.04);
          pointer-events: none;
        }

        .heritage-intro-glow {
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(226, 176, 79, 0.36) 0%,
            rgba(140, 29, 46, 0.2) 50%,
            transparent 72%
          );
          transform: scale(0.88);
          transition: transform 0.7s ease;
        }

        .heritage-intro-overlay.lit .heritage-intro-glow {
          transform: scale(1.38);
        }

        .heritage-intro-card {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 20px 16px;
        }

        .heritage-3d-stage {
          position: relative;
          width: 244px;
          height: 176px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }

        .heritage-halo {
          position: absolute;
          left: 50%;
          top: 52%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.4);
          opacity: 0;
          pointer-events: none;
        }

        .ring-1 {
          width: 86px;
          height: 86px;
          border: 2px solid rgba(255, 240, 194, 0.82);
        }

        .ring-2 {
          width: 66px;
          height: 66px;
          border: 1.5px solid rgba(226, 176, 79, 0.74);
        }

        .heritage-intro-overlay.lit .ring-1 {
          animation: heritageHaloPulse 1.05s ease-out forwards;
        }

        .heritage-intro-overlay.lit .ring-2 {
          animation: heritageHaloPulse 0.9s ease-out 0.14s forwards;
        }

        @keyframes heritageHaloPulse {
          0% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(2.85);
          }
        }

        .heritage-svg-model {
          position: relative;
          z-index: 2;
          transform: translateY(18px) scale(0.88);
          opacity: 0;
          filter: drop-shadow(0 16px 24px rgba(0, 0, 0, 0.58));
          transition:
            transform 0.6s cubic-bezier(0.22, 1.24, 0.36, 1),
            opacity 0.45s ease;
        }

        .heritage-intro-overlay.lit .heritage-svg-model {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .lawn-light {
          opacity: 0.4;
        }

        .heritage-intro-overlay.lit .lawn-light {
          animation: fairyBlink 1.1s ease-in-out infinite alternate;
        }

        .heritage-intro-overlay.lit .l-2 {
          animation-delay: 0.25s;
        }

        .heritage-intro-overlay.lit .l-3 {
          animation-delay: 0.45s;
        }

        @keyframes fairyBlink {
          0% {
            opacity: 0.35;
          }
          100% {
            opacity: 1;
          }
        }

        .heritage-intro-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .heritage-intro-brand {
          font-family: "Outfit", sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #fffdf8;
          margin: 0;
          letter-spacing: -0.2px;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.48);
        }

        .heritage-intro-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(253, 230, 138, 0.44);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.4px;
          color: #fde68a;
        }

        .heritage-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #e2b04f;
          box-shadow: 0 0 10px #e2b04f;
        }

        /* =========================================
           MAIN LAYOUT
           ========================================= */

        .soft-luxury-viewport {
          position: relative;
          isolation: isolate;
          z-index: 1;
          min-height: 100vh;
          min-height: 100dvh;
          background: transparent;
          padding: 10px 16px 24px;
          box-sizing: border-box;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-content-flow {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .brand-medallion-badge {
          margin-top: 2px;
          margin-bottom: 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-circle-container {
          position: relative;
          width: 94px;
          height: 94px;
          border-radius: 50%;
          background: linear-gradient(145deg, #961d2f, #6e1422 55%, #380710);
          overflow: visible;
          display: grid;
          place-items: center;
          margin: 8px 0 18px;
          will-change: transform;
          animation: floatLogo 3.5s ease-in-out infinite;
          border: 1.5px solid #f0ce84;
          box-shadow:
            0 0 0 5px #ffffff,
            0 0 0 6.5px #c58e2b,
            0 12px 26px rgba(110, 20, 34, 0.24),
            inset 0 2px 4px rgba(255, 248, 224, 0.38);
          transition: transform 0.2s ease;
        }

        .logo-circle-container::after {
          content: "";
          position: absolute;
          inset: -12px;
          border: 1px dashed rgba(197, 142, 43, 0.46);
          border-radius: 50%;
          pointer-events: none;
        }

        .logo-circle-container:active {
          transform: scale(0.96);
        }

        .logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .logo-monogram {
          font-family: "Outfit", sans-serif;
          font-size: 31px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #fff3c4;
        }

        @keyframes floatLogo {
          0%,
          100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -6px, 0);
          }
        }

        .brand-main-title {
          font-family: "Outfit", sans-serif;
          font-size: 23px;
          line-height: 1.15;
          font-weight: 800;
          color: var(--brand-dark);
          margin: 0 0 3px;
          letter-spacing: -0.4px;
        }

        .brand-serif-subtitle {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: #a8751d;
          margin: 0 0 2px;
        }

        .royal-shahi-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76%;
          margin: 0 auto 2px;
          gap: 10px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #e3ba68, transparent);
        }

        .divider-crest {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--brand);
          animation: crestPulse 3s ease-in-out infinite;
        }

        @keyframes crestPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.85;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
        }

        .stars-cluster {
          display: flex;
          gap: 4px;
          color: #cf9122;
          font-size: 13px;
          line-height: 1;
          margin: 0 0 2px;
          filter: drop-shadow(0 2px 3px rgba(197, 142, 43, 0.28));
        }

        .chip-hint {
          text-align: center;
          font-size: 9px;
          color: var(--muted);
          margin: 0 0 4px;
        }

        .experience-tracker-title {
          display: inline-block;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1.8px;
          color: var(--brand);
          text-transform: uppercase;
          margin: 0 auto 5px;
          padding: 0 10px 3px;
          border-bottom: 1px solid rgba(197, 142, 43, 0.42);
        }

        .floating-pills-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 5px 6px;
          margin: 0 auto 4px;
          padding: 0 2px;
          box-sizing: border-box;
          width: 100%;
        }

        /* =========================================
           FILTER CHIPS (Heritage Ivory & Antique Gold Active 3D)
           ========================================= */

        .embossed-pill {
          position: relative;
          overflow: hidden;
          border-radius: 999px;
          padding: 4px 9.5px;
          font-family: inherit;
          font-size: 9.8px;
          font-weight: 500;
          line-height: 1.2;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fdf8f2 58%,
            #f5e8da 100%
          );
          color: #4a121b;
          border: 1px solid #e5cfb7;

          cursor: pointer;

          box-shadow:
            0 4px 7px rgba(56, 7, 16, 0.06),
            0 1.5px 2.5px rgba(56, 7, 16, 0.04),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.99),
            inset 0 -1.5px 2px rgba(197, 142, 43, 0.13);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.18s ease,
            color 0.18s ease,
            border-color 0.18s ease;
        }

        .embossed-pill:nth-child(3n + 1) {
          transform: translateY(-1px);
          padding-left: 11px;
          padding-right: 11px;
        }

        .embossed-pill:nth-child(3n + 2) {
          transform: translateY(1px);
          padding-left: 8.5px;
          padding-right: 8.5px;
        }

        .embossed-pill::after {
          content: "";
          position: absolute;
          top: 1px;
          left: 8px;
          right: 8px;
          height: 44%;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.85),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .embossed-pill:hover {
          transform: translateY(-2px);
          border-color: #d4a654;
          box-shadow:
            0 6px 10px rgba(56, 7, 16, 0.1),
            0 2px 3px rgba(56, 7, 16, 0.05),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98),
            inset 0 -1.5px 2px rgba(197, 142, 43, 0.16);
        }

        .embossed-pill:active {
          transform: translateY(1.5px) scale(0.97);
          box-shadow:
            0 1px 3px rgba(56, 7, 16, 0.08),
            inset 0 2px 4px rgba(56, 7, 16, 0.1);
        }

        .embossed-pill.active {
          background: linear-gradient(
            180deg,
            #fef4d8 0%,
            #f5da96 55%,
            #e3b758 100%
          );
          color: #420912;
          font-weight: 600;
          border: 1px solid #c58e2b;
          box-shadow:
            0 4px 9px rgba(197, 142, 43, 0.24),
            0 1.5px 3px rgba(56, 7, 16, 0.08),
            inset 0 1.5px 1.5px rgba(255, 252, 240, 0.95),
            inset 0 -2px 2.5px rgba(153, 100, 20, 0.22);
        }

        .embossed-pill.active::before {
          content: "✓ ";
          font-weight: 700;
        }

        .embossed-pill.active:active {
          transform: translateY(1.5px) scale(0.97);
          box-shadow:
            0 1px 3px rgba(197, 142, 43, 0.18),
            inset 0 2px 4px rgba(153, 100, 20, 0.22);
        }

        /* =========================================
           LANGUAGE SELECTOR (Royal Heritage Maroon 3D)
           ========================================= */

        .capsule-lang-dock {
          display: inline-flex;
          background: linear-gradient(180deg, #ffffff 0%, #f5e8da 100%);
          border-radius: 999px;
          padding: 3px;
          gap: 3px;
          margin: 0 auto 7px;
          border: 1px solid #e5cfb7;
          box-shadow:
            0 5px 12px rgba(56, 7, 16, 0.07),
            0 1.5px 3px rgba(56, 7, 16, 0.04),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.96),
            inset 0 -1px 2px rgba(56, 7, 16, 0.06);
        }

        .capsule-lang-btn {
          position: relative;
          overflow: hidden;
          padding: 5.5px 15px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 600;
          letter-spacing: 0.6px;
          color: var(--muted);
          cursor: pointer;

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.2s ease,
            color 0.2s ease;
        }

        .capsule-lang-btn.active {
          background: linear-gradient(
            180deg,
            #961d2f 0%,
            #6e1422 52%,
            #4a0b15 100%
          );
          color: #fffdf8;
          border-color: #3d0811;
          box-shadow:
            0 4px 10px rgba(110, 20, 34, 0.3),
            0 1.5px 3px rgba(56, 7, 16, 0.16),
            inset 0 1.5px 1.5px rgba(255, 245, 232, 0.34),
            inset 0 -2px 2.5px rgba(30, 3, 8, 0.36);
        }

        .capsule-lang-btn.active::after {
          content: "";
          position: absolute;
          top: 1px;
          left: 8px;
          right: 8px;
          height: 44%;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.26),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .capsule-lang-btn:active {
          transform: translateY(1.5px) scale(0.97);
        }

        /* =========================================
           SECTION BOXES (Luminous Heritage Ivory Cards with Gold Trim)
           ========================================= */

        .signature-review-box,
        .quick-actions-card,
        .cafe-gallery-section,
        .embedded-map-card {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: var(--shadow), inset 0 1px 0 #ffffff;
          animation: cardAppear 0.65s ease both;
        }

        .signature-review-box::before,
        .quick-actions-card::before,
        .cafe-gallery-section::before,
        .embedded-map-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 18%;
          width: 64%;
          height: 2.5px;
          background: linear-gradient(
            90deg,
            transparent,
            #c58e2b,
            #f3d488,
            #c58e2b,
            transparent
          );
        }

        /* =========================================
           REVIEW CARD + WAITING LOADER
           ========================================= */

        .signature-review-box {
          width: 100%;
          border-radius: 23px;
          padding: 15px 16px;
          box-sizing: border-box;
          margin-bottom: 16px;
          text-align: left;
          color: var(--ink);
          overflow: hidden;
        }

        .box-top-ribbon {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .label-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--brand-dark);
          text-transform: uppercase;
        }

        .dot-ping {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          box-shadow: 0 0 0 3px #faedd0;
        }

        .top-rewrite-btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;

          padding: 6px 12px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fdf5e9 58%,
            #f3e0c2 100%
          );
          border: 1px solid #e2c28b;
          color: var(--brand);

          font-family: inherit;
          font-size: 10.5px;
          font-weight: 600;

          cursor: pointer;

          box-shadow:
            0 4px 8px rgba(56, 7, 16, 0.08),
            0 1px 2px rgba(56, 7, 16, 0.04),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98),
            inset 0 -1.5px 2px rgba(197, 142, 43, 0.14);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .top-rewrite-btn::after {
          content: "";
          position: absolute;
          top: 1px;
          left: 7px;
          right: 7px;
          height: 44%;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.8),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .top-rewrite-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 6px 11px rgba(56, 7, 16, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98),
            inset 0 -1.5px 2px rgba(197, 142, 43, 0.16);
        }

        .top-rewrite-btn:active:not(:disabled) {
          transform: translateY(1.5px) scale(0.97);
          box-shadow:
            0 1px 3px rgba(56, 7, 16, 0.11),
            inset 0 2px 3px rgba(197, 142, 43, 0.18);
        }

        .top-rewrite-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .review-display-zone {
          min-height: 118px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 11px 14px;
          background: #ffffff;
          border: 1px solid #eddccb;
          border-radius: 14px;
        }

        .ai-loader-stage {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 6px 2px;
        }

        .ai-loader-lines {
          position: relative;
          width: 100%;
          max-width: 290px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ai-skel-line {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            rgba(110, 20, 34, 0.08) 0%,
            rgba(197, 142, 43, 0.36) 48%,
            rgba(110, 20, 34, 0.08) 100%
          );
          background-size: 220% 100%;
          animation: aiLineSweep 1.5s ease-in-out infinite;
        }

        .ai-skel-line.line-1 {
          width: 96%;
          animation-delay: 0s;
        }
        .ai-skel-line.line-2 {
          width: 84%;
          animation-delay: 0.18s;
        }
        .ai-skel-line.line-3 {
          width: 62%;
          animation-delay: 0.36s;
        }

        .ai-writing-nib {
          position: absolute;
          top: -6px;
          left: 0;
          color: var(--brand);
          filter: drop-shadow(0 3px 6px rgba(110, 20, 34, 0.25));
          animation: aiNibWrite 2.2s ease-in-out infinite;
          pointer-events: none;
        }

        .ai-loader-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--brand-light);
          border: 1px solid var(--border);
        }

        .ai-spark-pulse {
          display: inline-flex;
          color: var(--gold);
          animation: aiSparkSpin 1.8s ease-in-out infinite;
        }

        .ai-status-text {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 500;
          color: var(--brand);
          letter-spacing: 0.2px;
        }

        .ai-typing-dots {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          margin-left: 1px;
        }

        .ai-typing-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold);
          animation: aiDotBounce 1.1s ease-in-out infinite;
        }

        .ai-typing-dots span:nth-child(2) {
          animation-delay: 0.18s;
        }
        .ai-typing-dots span:nth-child(3) {
          animation-delay: 0.36s;
        }

        @keyframes aiLineSweep {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -120% 0;
          }
        }

        @keyframes aiNibWrite {
          0% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
          32% {
            transform: translate3d(210px, 2px, 0) rotate(6deg);
            opacity: 1;
          }
          38% {
            transform: translate3d(28px, 16px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          68% {
            transform: translate3d(195px, 18px, 0) rotate(5deg);
            opacity: 1;
          }
          74% {
            transform: translate3d(34px, 32px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          95% {
            transform: translate3d(150px, 33px, 0) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
        }

        @keyframes aiSparkSpin {
          0%,
          100% {
            transform: scale(0.88) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.16) rotate(45deg);
            opacity: 1;
          }
        }

        @keyframes aiDotBounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3.5px);
            opacity: 1;
          }
        }

        .review-body-text {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.65;
          color: var(--ink);
          margin: 0;
          width: 100%;
          white-space: pre-wrap;
        }

        .review-placeholder {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-style: italic;
          color: #9c8285;
          margin: 0;
        }

        .review-error {
          font-size: 12px;
          color: #a61c2c;
          margin: 0;
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: var(--brand);
          margin-left: 3px;
          vertical-align: middle;
          animation: blink 0.7s infinite;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        .card-ornament-center {
          text-align: center;
          color: var(--gold);
          font-size: 7px;
          margin: 6px 0 8px;
        }

        /* =========================================
           MAIN COPY BUTTON (Royal Heritage Maroon Glossy 3D)
           ========================================= */

        .full-luxury-copy-btn {
          position: relative;
          overflow: hidden;

          width: 100%;
          min-height: 50px;
          border-radius: 15px;

          background: linear-gradient(
            180deg,
            #961d2f 0%,
            #6e1422 52%,
            #4a0b15 100%
          );
          border: 1px solid #3d0811;
          color: #fffdf8;
          text-shadow: 0 1px 2px rgba(36, 4, 9, 0.42);

          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25px;
          cursor: pointer;

          box-shadow:
            0 9px 18px rgba(110, 20, 34, 0.3),
            0 3px 6px rgba(56, 7, 16, 0.16),
            inset 0 1.5px 1.5px rgba(255, 245, 224, 0.4),
            inset 0 -2.5px 4px rgba(30, 3, 8, 0.36);

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.16s ease,
            opacity 0.18s ease;
        }

        .full-luxury-copy-btn::before {
          content: "";
          position: absolute;
          top: 1px;
          left: 10px;
          right: 10px;
          height: 45%;
          border-radius: 14px 14px 40% 40%;
          background: linear-gradient(
            180deg,
            rgba(255, 248, 232, 0.28),
            rgba(255, 248, 232, 0)
          );
          pointer-events: none;
        }

        .full-luxury-copy-btn::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 238, 190, 0.32),
            transparent
          );
          will-change: transform;
          animation: btnShine 3.6s infinite;
        }

        @keyframes btnShine {
          0%,
          55% {
            transform: translate3d(-150%, 0, 0) skewX(-20deg);
          }
          100% {
            transform: translate3d(350%, 0, 0) skewX(-20deg);
          }
        }

        .full-luxury-copy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 12px 22px rgba(110, 20, 34, 0.36),
            0 4px 8px rgba(56, 7, 16, 0.18),
            inset 0 1.5px 1.5px rgba(255, 248, 232, 0.46),
            inset 0 -2.5px 4px rgba(30, 3, 8, 0.36);
        }

        .full-luxury-copy-btn:active:not(:disabled) {
          transform: translateY(2px) scale(0.99);
          box-shadow:
            0 2px 5px rgba(110, 20, 34, 0.26),
            inset 0 3px 6px rgba(30, 3, 8, 0.32);
        }

        .full-luxury-copy-btn.copied {
          background: linear-gradient(
            180deg,
            #e2b04f 0%,
            #c58e2b 52%,
            #966614 100%
          );
          border-color: #855910;
        }

        .full-luxury-copy-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
        }

        .full-luxury-copy-btn:disabled::after {
          display: none;
        }

        .card-disclaimer-note {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.5;
          text-align: center;
          margin: 7px 0 0;
        }

        /* =========================================
           QUICK ACTIONS CARD (SCULPTED 3D HERITAGE BUTTONS)
           ========================================= */

        .quick-actions-card {
          width: 100%;
          border-radius: 23px;
          padding: 18px 10px;
          box-sizing: border-box;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .soft-action-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          width: 100%;
        }

        .action-row-upper,
        .action-row-lower {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          align-items: flex-start;
          gap: 6px;
          width: 100%;
        }

        .action-row-lower:empty {
          display: none;
        }

        .soft-circle-action {
          flex: 1 1 0;
          max-width: 88px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: 7px;

          text-decoration: none !important;
          color: #4a121b;

          background: transparent;
          border: none;
          font-family: inherit;

          cursor: pointer;
          padding: 2px 2px 4px;

          -webkit-tap-highlight-color: transparent;

          transition: transform 0.18s ease, color 0.18s ease;
        }

        .soft-circle-action:hover {
          transform: translateY(-3px);
        }

        .soft-circle-action:active {
          transform: translateY(2px) scale(0.96);
        }

        .soft-circle-action:focus-visible {
          outline: 3px solid #e3ba68;
          outline-offset: 3px;
          border-radius: 14px;
        }

        .icon-disc {
          position: relative;
          overflow: hidden;

          width: 52px;
          height: 52px;
          border-radius: 50%;

          background: linear-gradient(
            145deg,
            #ffffff 0%,
            #fdf5e9 52%,
            #f2ddc0 100%
          );
          color: #6e1422;

          display: grid;
          place-items: center;

          border: 1px solid #e2c188;

          box-shadow:
            0 8px 15px rgba(56, 7, 16, 0.14),
            0 2.5px 5px rgba(56, 7, 16, 0.08),
            inset 0 2px 3px rgba(255, 255, 255, 0.99),
            inset 0 -3px 4px rgba(197, 142, 43, 0.22);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .icon-disc::before {
          content: "";
          position: absolute;
          top: 3px;
          left: 8px;
          right: 8px;
          height: 36%;
          border-radius: 50%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.94),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .icon-disc::after {
          content: "";
          position: absolute;
          inset: 3px;
          border-radius: 50%;
          border: 1px solid rgba(255, 250, 236, 0.72);
          pointer-events: none;
        }

        .icon-disc svg {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          stroke: currentColor;
          stroke-width: 1.85;
          filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.85));
          transition: transform 0.18s ease, filter 0.18s ease;
        }

        .soft-circle-action:hover .icon-disc {
          transform: translateY(-2px);
          background: linear-gradient(
            145deg,
            #961d2f 0%,
            #6e1422 55%,
            #4a0b15 100%
          );
          border-color: #3d0811;
          color: #fff3c4;
          box-shadow:
            0 11px 20px rgba(110, 20, 34, 0.28),
            0 4px 7px rgba(56, 7, 16, 0.14),
            inset 0 2px 3px rgba(255, 245, 224, 0.36),
            inset 0 -3px 4px rgba(30, 3, 8, 0.36);
        }

        .soft-circle-action:hover .icon-disc::before {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.28),
            rgba(255, 255, 255, 0)
          );
        }

        .soft-circle-action:hover .icon-disc svg {
          transform: scale(1.06);
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.28));
        }

        .soft-circle-action:active .icon-disc {
          transform: translateY(2.5px) scale(0.96);
          box-shadow:
            0 2px 4px rgba(56, 7, 16, 0.16),
            inset 0 3px 6px rgba(56, 7, 16, 0.22);
        }

        .icon-tag {
          font-size: 9.5px;
          font-weight: 500;
          color: #4a121b;
          line-height: 1.3;
          white-space: nowrap;
        }

        /* =========================================
           GALLERY
           ========================================= */

        .cafe-gallery-section {
          width: 100%;
          box-sizing: border-box;
          padding: 18px 14px 14px;
          margin: 0 0 16px;
          border-radius: 23px;
          overflow: hidden;
        }

        .gallery-heading {
          text-align: center;
          margin: 0 0 13px;
        }

        .gallery-eyebrow {
          display: inline-block;
          color: var(--gold);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .gallery-title {
          font-family: "Outfit", sans-serif;
          color: var(--brand-dark);
          font-size: 21px;
          font-weight: 700;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .gallery-subtitle {
          color: var(--muted);
          font-size: 11px;
          line-height: 1.5;
          margin: 0;
        }

        .gallery-slider {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 16px;
          background: #f8efe6;

          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .gallery-track {
          display: flex;
          width: 100%;

          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);

          will-change: transform;
        }

        .gallery-slide {
          flex: 0 0 100%;
          width: 100%;
          min-width: 100%;
          box-sizing: border-box;
        }

        .gallery-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          min-height: 210px;
          max-height: 290px;

          overflow: hidden;
          border-radius: 16px;

          background: linear-gradient(145deg, #fbf3e8, #ffffff);

          border: 1px solid var(--border);
        }

        .gallery-real-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 7px;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-drag: none;
        }

        .gallery-placeholder-frame {
          display: grid;
          place-items: center;
        }

        .gallery-placeholder-inner {
          width: calc(100% - 28px);
          height: calc(100% - 28px);
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border: 2px dashed #e0bc80;
          border-radius: 13px;
          padding: 12px;
          text-align: center;
        }

        .gallery-placeholder-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: grid;
          place-items: center;

          color: var(--brand);
          background: #ffffff;
          border: 1px solid #ebd8c8;

          box-shadow: 0 6px 11px rgba(56, 7, 16, 0.08);

          animation: placeholderPulse 2.4s ease-in-out infinite;
        }

        @keyframes placeholderPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }

        .gallery-placeholder-title {
          font-family: "Outfit", sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: var(--brand-dark);
          margin: 0;
        }

        .gallery-placeholder-hint {
          font-size: 10px;
          color: #8f7477;
          margin: 0;
          line-height: 1.45;
        }

        .gallery-arrow {
          position: absolute;
          z-index: 2;
          top: 50%;
          transform: translateY(-50%);

          width: 34px;
          height: 34px;
          border-radius: 50%;

          display: grid;
          place-items: center;

          background: linear-gradient(180deg, #ffffff 0%, #faf1e6 100%);
          color: var(--brand-dark);
          border: 1px solid rgba(255, 255, 255, 0.94);

          box-shadow:
            0 5px 12px rgba(56, 7, 16, 0.14),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.98),
            inset 0 -1.5px 2px rgba(56, 7, 16, 0.08);

          cursor: pointer;

          transition:
            background 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;

          -webkit-tap-highlight-color: transparent;
        }

        .gallery-arrow-left {
          left: 9px;
        }

        .gallery-arrow-right {
          right: 9px;
        }

        .gallery-arrow:hover {
          background: #ffffff;
          box-shadow:
            0 7px 15px rgba(56, 7, 16, 0.18),
            inset 0 1.5px 2px rgba(255, 255, 255, 1);
        }

        .gallery-arrow:active {
          transform: translateY(-50%) scale(0.91);
        }

        .gallery-bottom-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          min-height: 12px;
        }

        .gallery-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gallery-dot {
          appearance: none;
          -webkit-appearance: none;

          width: 7px;
          height: 7px;
          min-width: 7px;

          padding: 0;
          border: 0;
          border-radius: 20px;

          background: #e3ccb8;
          cursor: pointer;

          transition:
            width 350ms ease,
            background 250ms ease;
        }

        .gallery-dot.active {
          width: 22px;
          background: var(--brand);
        }

        .gallery-counter {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .gallery-counter-divider {
          color: #cfb7a6;
          padding: 0 2px;
        }

        /* =========================================
           MAP CARD
           ========================================= */

        .embedded-map-card {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 14px;
          text-align: left;
          overflow: hidden;
        }

        .map-card-header-link {
          text-decoration: none;
        }

        .map-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          font-family: "Outfit", sans-serif;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--brand-dark);

          margin-bottom: 10px;
        }

        .map-iframe-container {
          width: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--border);
          margin-bottom: 10px;
        }

        .map-directions-link {
          position: relative;
          overflow: hidden;
          font-size: 11px;
          font-weight: 700;
          color: var(--brand);
          background: linear-gradient(180deg, #ffffff 0%, #faf1e6 100%);
          border: 1px solid #e2c28b;
          border-radius: 12px;
          padding: 11px;
          text-decoration: none;
          display: block;
          text-align: center;
          box-shadow:
            0 5px 10px rgba(56, 7, 16, 0.08),
            0 1.5px 3px rgba(56, 7, 16, 0.05),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98),
            inset 0 -1.5px 2px rgba(197, 142, 43, 0.14);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .map-directions-link:hover {
          transform: translateY(-1.5px);
          box-shadow:
            0 7px 14px rgba(56, 7, 16, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
        }

        .map-directions-link:active {
          transform: translateY(1.5px);
          box-shadow:
            0 2px 4px rgba(56, 7, 16, 0.1),
            inset 0 2px 4px rgba(197, 142, 43, 0.16);
        }

        .address-highlight-box {
          background: #fbf3eb;
          border-radius: 13px;
          padding: 12px;
          margin-bottom: 10px;
        }

        .agency-clean-address {
          font-size: 11px;
          color: var(--ink);
          margin: 0;
          line-height: 1.6;
          text-align: center;
        }

        /* =========================================
           MINI FOOTER
           ========================================= */

        .mini-footer {
          width: 100%;
          display: flex;
          justify-content: center;
          margin-top: 2px;
        }

        .mini-footer-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;

          padding: 6px 12px;

          border: 1px solid var(--border);
          border-radius: 999px;
          background: rgba(255, 253, 250, 0.94);

          font-size: 9px;
          color: var(--muted);
          line-height: 1.4;
        }

        .mini-footer-pill strong {
          color: var(--brand-dark);
          font-weight: 800;
        }

        .mini-footer-dot {
          color: var(--gold);
        }

        .mini-footer-pill a {
          color: var(--brand);
          font-weight: 800;
          text-decoration: none;
        }

        /* =========================================
           RESPONSIVE + ACCESSIBILITY
           ========================================= */

        @media (max-width: 360px) {
          .soft-luxury-viewport {
            padding: 10px 11px 24px;
          }

          .cafe-gallery-section {
            padding: 14px 10px 12px;
          }

          .gallery-title {
            font-size: 19px;
          }

          .gallery-image-frame {
            min-height: 190px;
          }

          .gallery-arrow {
            width: 30px;
            height: 30px;
          }

          .icon-disc {
            width: 44px;
            height: 44px;
          }

          .icon-tag {
            font-size: 9px;
          }

          .action-row-upper,
          .action-row-lower {
            gap: 4px;
          }
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 3px solid #e3ba68;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
