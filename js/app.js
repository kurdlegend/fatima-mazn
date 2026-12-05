/**
 * Main Application Orchestrator for Mazin & Fatima's Engagement Website
 * Coordinates Scene 1 (3-Knock Realistic Door & Volumetric Light),
 * Scene 2 (Locked Luxury Envelope), and Scene 3 (Invitation, Countdown, Map, Firebase Wishes).
 */
(function () {
  'use strict';

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function updateArchStageScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Keep the stone archway, both lanterns, and carved double doors clearly visible on all screens
    let scale;
    if (vw >= 760) {
      scale = Math.max(vw / 1376, vh / 768);
    } else {
      // On narrow mobile portrait, fit both hanging brass lanterns & pillars comfortably in view
      scale = Math.max(vw / 780, (vh / 768) * 0.56);
    }
    document.documentElement.style.setProperty('--arch-scale', scale.toFixed(4));
  }

  function init() {
    updateArchStageScale();
    window.addEventListener('resize', updateArchStageScale);

    // Elements
    const body = document.body;
    const sceneDoor = document.getElementById('sceneDoor');
    const sceneEnvelope = document.getElementById('sceneEnvelope');
    const sceneInvitation = document.getElementById('sceneInvitation');
    const radiantVeil = document.getElementById('radiantTransitionVeil');

    const doorPortal = document.getElementById('doorPortal');
    const knockRipples = document.getElementById('knockRipples');

    const luxuryEnvelope = document.getElementById('luxuryEnvelope');
    const envelopeLockBtn = document.getElementById('envelopeLockBtn');
    const envelopeInstruction = document.getElementById('envelopeInstruction');

    const btnSoundToggle = document.getElementById('btnSoundToggle');
    const soundIcon = document.getElementById('soundIcon');
    const soundLabel = document.getElementById('soundLabel');

    // Initialize Volumetric Light & Butterfly Canvases
    const lightEngine = new window.VolumetricLightEngine(
      document.getElementById('volumetricLightCanvas')
    );
    const butterflyEngine = new window.ButterflyEngine(
      document.getElementById('butterflyCanvas')
    );
    butterflyEngine.init(8, 34);

    // State
    let knockCount = 0;
    let doorBusy = false;
    let envelopeUnlocked = false;
    let countdownStarted = false;

    // ---------- Sound Toggle ----------
    let isMuted = false;
    btnSoundToggle.addEventListener('click', () => {
      isMuted = !isMuted;
      window.SoundEngine.setMuted(isMuted);
      btnSoundToggle.setAttribute('aria-pressed', String(isMuted));
      soundIcon.textContent = isMuted ? '🔇' : '🔊';
      soundLabel.textContent = isMuted ? 'بێدەنگە' : 'دەنگ کراوەیە';
    });

    // ---------- Scene 1: 3-Knock Door Choreography ----------
    function spawnRipple() {
      const ring = document.createElement('div');
      ring.className = 'knock-ripple-ring';
      knockRipples.appendChild(ring);
      setTimeout(() => ring.remove(), 1000);
    }

    function handleKnock() {
      if (doorBusy || knockCount >= 3) return;
      knockCount += 1;

      // Play pure wooden knock sound immediately
      window.SoundEngine.playDoorKnock(knockCount);

      // Smooth non-blocking animation re-trigger (no forced layout reflow)
      doorPortal.classList.remove('is-knocking');
      requestAnimationFrame(() => {
        doorPortal.classList.add('is-knocking');
      });
      spawnRipple();

      // Subtle warm crack glow on knocks 1 & 2, full open on knock 3
      if (knockCount === 1) {
        sceneDoor.classList.add('knock-1');
        lightEngine.setIntensity(0.08);
      } else if (knockCount === 2) {
        sceneDoor.classList.add('knock-2');
        lightEngine.setIntensity(0.18);
      } else if (knockCount === 3) {
        doorBusy = true;
        openGrandDoorSequence();
      }
    }

    function openGrandDoorSequence() {
      setTimeout(() => {
        sceneDoor.classList.add('is-opening');
        window.SoundEngine.playDoorOpenLight();
        lightEngine.setIntensity(0.82);
        butterflyEngine.setLightBoost(0.85);

        // Surge of luminous butterflies pouring out of the open doorway
        butterflyEngine.burstFrom(
          window.innerWidth * 0.5,
          window.innerHeight * 0.48,
          18,
          3.2
        );
      }, 280);

      // Gentle warm golden transition veil
      setTimeout(() => {
        radiantVeil.classList.add('is-flashing');
      }, 1750);

      // Reveal Scene 2 (Locked Invitation Envelope inside the radiant sanctuary)
      setTimeout(() => {
        sceneDoor.classList.remove('is-active');
        sceneDoor.classList.add('is-hidden');

        body.classList.remove('stage-door');
        body.classList.add('stage-envelope');

        sceneEnvelope.classList.remove('is-hidden');
        requestAnimationFrame(() => {
          sceneEnvelope.classList.add('is-active');
          radiantVeil.classList.remove('is-flashing');
          lightEngine.setIntensity(0.32);
          butterflyEngine.setLightBoost(0.55);
        });
      }, 2350);
    }

    doorPortal.addEventListener('click', handleKnock);
    doorPortal.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleKnock();
      }
    });

    // ---------- Scene 2: Locked Invitation Letter ----------
    function unlockEnvelope() {
      if (envelopeUnlocked) return;
      envelopeUnlocked = true;

      window.SoundEngine.playLockOpen();
      envelopeLockBtn.classList.add('is-unlocked');
      luxuryEnvelope.classList.add('is-opening');
      envelopeInstruction.textContent = 'نامەی پیرۆز دەکرێتەوە...';

      const lockRect = envelopeLockBtn.getBoundingClientRect();
      butterflyEngine.burstFrom(
        lockRect.left + lockRect.width * 0.5,
        lockRect.top + lockRect.height * 0.5,
        24,
        3.2
      );
      lightEngine.setIntensity(0.85);

      setTimeout(() => {
        radiantVeil.classList.add('is-flashing');
      }, 1350);

      setTimeout(() => {
        sceneEnvelope.classList.remove('is-active');
        sceneEnvelope.classList.add('is-hidden');

        enterInvitationStage();
        radiantVeil.classList.remove('is-flashing');
        lightEngine.setIntensity(0.08);
        butterflyEngine.setLightBoost(0.42);
      }, 1950);
    }

    envelopeLockBtn.addEventListener('click', unlockEnvelope);

    // Gentle nudge if user clicks envelope body instead of the golden lock
    luxuryEnvelope.addEventListener('click', (e) => {
      if (envelopeUnlocked || e.target.closest('#envelopeLockBtn')) return;
      envelopeLockBtn.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)' },
          { transform: 'translate(-50%, -50%) scale(1.18)' },
          { transform: 'translate(-50%, -50%) scale(1)' },
        ],
        { duration: 480, easing: 'ease-out' }
      );
      window.SoundEngine.playSparkle();
    });

    // ---------- Scene 3: Official Invitation Experience ----------
    function enterInvitationStage() {
      body.classList.remove('stage-door', 'stage-envelope');
      body.classList.add('stage-invitation');

      sceneInvitation.classList.remove('is-hidden');
      butterflyEngine.setReadingMode(true);
      window.scrollTo({ top: 0, behavior: 'instant' });

      requestAnimationFrame(() => {
        sceneInvitation.classList.add('is-active');
        observeScrollReveals();
      });

      if (!countdownStarted) {
        countdownStarted = true;
        const countdown = new window.InvitationCalendar.CountdownController({
          liveWrap: document.getElementById('countdownLiveWrap'),
          arrivedNote: document.getElementById('countdownArrivedNote'),
          days: document.getElementById('cdDays'),
          hours: document.getElementById('cdHours'),
          minutes: document.getElementById('cdMinutes'),
          seconds: document.getElementById('cdSeconds'),
          ringDays: document.getElementById('ringDays'),
          ringHours: document.getElementById('ringHours'),
          ringMinutes: document.getElementById('ringMinutes'),
          ringSeconds: document.getElementById('ringSeconds'),
        });
        countdown.start();
      }
    }

    function observeScrollReveals() {
      const items = document.querySelectorAll('.reveal-on-scroll');
      if (!('IntersectionObserver' in window)) {
        items.forEach((el) => el.classList.add('is-revealed'));
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      items.forEach((el) => io.observe(el));
    }

    // ---------- Calendar & Location Actions ----------
    document.getElementById('btnDownloadICS').addEventListener('click', () => {
      window.InvitationCalendar.downloadICS();
      showToast('بەروارەکە بۆ ڕۆژژمێر داگیرا 📅');
    });

    const gcalBtn = document.getElementById('btnGoogleCalendar');
    gcalBtn.href = window.InvitationCalendar.getGoogleCalendarUrl();

    document.getElementById('btnCopyAddress').addEventListener('click', () => {
      const addressText = 'هەولێر — هۆڵی شاهان (ئاهەنگی مارەبڕین و ختۆبەی مازن & فاتیمە، ١١/١٢/٢٠٢٦ کاتژمێر ٦:٣٠ی ئێوارە)';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addressText).then(
          () => showToast('ناونیشان کۆپی کرا 📋'),
          () => showToast('هەولێر — هۆڵی شاهان')
        );
      } else {
        showToast('ناونیشان: هەولێر — هۆڵی شاهان');
      }
    });

    const btnToggleMapMode = document.getElementById('btnToggleMapMode');
    const stylizedMapView = document.getElementById('stylizedMapView');
    const liveMapView = document.getElementById('liveMapView');
    const googleMapIframe = document.getElementById('googleMapIframe');
    const mapModeLabel = document.getElementById('mapModeLabel');
    let liveMapVisible = false;

    btnToggleMapMode.addEventListener('click', () => {
      liveMapVisible = !liveMapVisible;
      if (liveMapVisible) {
        if (!googleMapIframe.src) {
          googleMapIframe.src = googleMapIframe.dataset.src;
        }
        stylizedMapView.classList.add('is-hidden');
        liveMapView.classList.remove('is-hidden');
        mapModeLabel.textContent = 'نەخشەی هونەری';
      } else {
        liveMapView.classList.add('is-hidden');
        stylizedMapView.classList.remove('is-hidden');
        mapModeLabel.textContent = 'نەخشەی ڕاستەوخۆ';
      }
    });

    // ---------- Keepsake CD Player Controls ----------
    const keepsakeCdBtn = document.getElementById('keepsakeCdBtn');
    const cdPlayGlyph = document.getElementById('cdPlayGlyph');
    const cdStatusLabel = document.getElementById('cdStatusLabel');
    const trackPills = Array.from(document.querySelectorAll('.track-pill[data-track]'));
    const btnPickLocalSong = document.getElementById('btnPickLocalSong');
    const localSongInput = document.getElementById('localSongInput');

    if (keepsakeCdBtn) {
      window.SoundEngine.onCDStateChange((state) => {
        keepsakeCdBtn.classList.toggle('is-playing', state.playing);
        keepsakeCdBtn.setAttribute('aria-pressed', String(state.playing));
        if (cdPlayGlyph) cdPlayGlyph.textContent = state.playing ? '❚❚' : '▶';
        if (cdStatusLabel) {
          cdStatusLabel.textContent = state.playing
            ? `♫ ئێستا دەژەنرێت: ${state.title}`
            : 'کلیک لە سیدییەکە بکە بۆ گوێگرتن لە ئاوازی خۆشبەختی';
        }
        trackPills.forEach((pill) => {
          pill.classList.toggle('is-active', pill.dataset.track === state.track);
        });
      });

      keepsakeCdBtn.addEventListener('click', () => {
        const nowPlaying = window.SoundEngine.toggleCDMusic();
        if (nowPlaying && isMuted) {
          isMuted = false;
          btnSoundToggle.setAttribute('aria-pressed', 'false');
          soundIcon.textContent = '🔊';
          soundLabel.textContent = 'دەنگ کراوەیە';
        }
      });

      trackPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          if (isMuted) {
            isMuted = false;
            window.SoundEngine.setMuted(false);
            btnSoundToggle.setAttribute('aria-pressed', 'false');
            soundIcon.textContent = '🔊';
            soundLabel.textContent = 'دەنگ کراوەیە';
          }
          window.SoundEngine.selectCDTrack(pill.dataset.track);
        });
      });

      if (btnPickLocalSong && localSongInput) {
        btnPickLocalSong.addEventListener('click', () => localSongInput.click());
        localSongInput.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          if (isMuted) {
            isMuted = false;
            window.SoundEngine.setMuted(false);
            btnSoundToggle.setAttribute('aria-pressed', 'false');
            soundIcon.textContent = '🔊';
            soundLabel.textContent = 'دەنگ کراوەیە';
          }
          window.SoundEngine.loadLocalAudioFile(file);
          showToast(`گۆرانی هەڵبژێردرا: ${file.name} 🎵`);
        });
      }
    }

    // ---------- Share Invitation ----------
    document.getElementById('btnShareInvite').addEventListener('click', async () => {
      const shareData = {
        title: 'بانگێشتنامەی مازن و فاتیمە',
        text: 'بەخێربێن بۆ ئاهەنگی مارەبڕین و ختۆبەی مازن و فاتیمە — هەینی ١١ی کانوونی یەکەمی ٢٠٢٦ کاتژمێر ٦:٣٠ی ئێوارە لە هۆڵی شاهان، هەولێر.',
        url: window.location.href,
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (_) {
          // Fallback to clipboard copy
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`).then(
          () => showToast('پەیامی بانگێشت کۆپی کرا بۆ هاوبەشکردن ✨'),
          () => showToast('بانگێشتنامە ئامادەیە بۆ هاوبەشکردن ✨')
        );
      } else {
        showToast('بانگێشتنامە ئامادەیە بۆ هاوبەشکردن ✨');
      }
    });

    // ---------- Guest Wishes Wall (Firebase Realtime Database) ----------
    const wishForm = document.getElementById('wishForm');
    const wishAuthor = document.getElementById('wishAuthor');
    const wishMessage = document.getElementById('wishMessage');
    const wishList = document.getElementById('wishList');
    const wishSubmitBtn = wishForm.querySelector('.wish-submit');

    const wishesManager = new window.FirebaseWishesManager(wishList);
    wishesManager.init();

    wishForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const author = wishAuthor.value.trim();
      const message = wishMessage.value.trim();
      if (!author || !message) return;

      if (wishSubmitBtn) wishSubmitBtn.disabled = true;
      const savedOnline = await wishesManager.submitWish(author, message);
      if (wishSubmitBtn) wishSubmitBtn.disabled = false;

      wishAuthor.value = '';
      wishMessage.value = '';

      window.SoundEngine.playSparkle();
      const rect = wishForm.getBoundingClientRect();
      butterflyEngine.burstFrom(
        rect.left + rect.width * 0.5,
        Math.max(80, rect.top + 40),
        14,
        2.6
      );
      showToast(
        savedOnline
          ? 'پیرۆزباییەکەت بە خۆشەویستییەوە لە Firebase تۆمارکرا 🦋'
          : 'پیرۆزباییەکەت تۆمارکرا 🦋'
      );
    });

    // Optional direct jump to invitation if #invitation hash is explicitly passed
    if (window.location.hash === '#invitation') {
      sceneDoor.classList.remove('is-active');
      sceneDoor.classList.add('is-hidden');
      enterInvitationStage();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
