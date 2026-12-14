/* ipad_fix.js — General iPad Safari performance, touch, viewport & Collection UI patch */
(function () {
  const isIPad =
    /iPad|Macintosh/i.test(navigator.userAgent) &&
    ("ontouchend" in document || navigator.maxTouchPoints > 1);

  // 1. Inject iPad-safe CSS: prevents rubber-band bounce, 300ms tap delay,
  //    heavy blur/shadow frame drops, and fixes the see-through/unscrollable Collection tab.
  const style = document.createElement("style");
  style.id = "ipad-safari-fixes";
  style.textContent = `
    html, body {
      overscroll-behavior: none;
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
      touch-action: manipulation;
    }

    button, .btn, .scard, .clopt, .clnext, [role="button"] {
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      cursor: pointer;
    }

    /* Prevent Safari WebKit GPU stalls during wrong-answer feedback & particle bursts */
    .jp, #juice, .shake, .err, .wrong {
      filter: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      will-change: transform, opacity;
      transform: translateZ(0);
    }

    /* Fix see-through & unscrollable Collection tab/modal on iPad Safari */
    #collection, #col, #bag, #files, #casefiles,
    [id*="collect" i], [class*="collect" i], [id*="drawer" i] {
      background-color: #0D0F14 !important;
      opacity: 1 !important;
      z-index: 9500 !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    #collection .list, #col .list, #bag .list, #files .list, #casefiles .list,
    [id*="collect" i] [class*="list" i],
    [id*="collect" i] [class*="grid" i],
    [id*="collect" i] [class*="body" i] {
      max-height: 70dvh !important;
      max-height: 70vh !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-y !important;
      overscroll-behavior: contain;
    }
  `;
  document.head.appendChild(style);

  // 2. Cap Retina Canvas devicePixelRatio to 2 on iPad so frame rate stays locked at 60fps
  //    (3x/ProMotion backing stores double pixel fill cost and cause wrong-answer stutter)
  if (isIPad && window.devicePixelRatio > 2) {
    try {
      Object.defineProperty(window, "devicePixelRatio", {
        get: function () { return 2; }
      });
    } catch (e) {}
  }

  // 3. Prevent Safari pinch-zoom / double-tap zoom accidentally freezing controls mid-room
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturechange", function (e) { e.preventDefault(); }, { passive: false });

  // 4. Lift Collection modal to top of <body> if opened so parent opacity/overflow never clips it
  function liftCollectionOverlays() {
    const candidates = document.querySelectorAll(
      '#collection, #col, #bag, #files, #casefiles, [id*="collect" i]'
    );
    candidates.forEach(function (el) {
      if (el && el.parentElement && el.parentElement !== document.body && el.offsetHeight > 120) {
        document.body.appendChild(el);
      }
    });
  }

  // 5. Unlock iPad WebAudio & speechSynthesis cleanly on the very first tap
  function unlockIPadAudio() {
    if (window.SV_CALL_VOICES && typeof window.SV_CALL_VOICES.initAudio === "function") {
      try { window.SV_CALL_VOICES.initAudio(); } catch (e) {}
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.getVoices(); } catch (e) {}
    }
    window.removeEventListener("touchstart", unlockIPadAudio);
    window.removeEventListener("pointerdown", unlockIPadAudio);
  }
  window.addEventListener("touchstart", unlockIPadAudio, { passive: true });
  window.addEventListener("pointerdown", unlockIPadAudio, { passive: true });

  window.addEventListener("DOMContentLoaded", function () {
    liftCollectionOverlays();
    window.dispatchEvent(new Event("resize"));
  });
})();