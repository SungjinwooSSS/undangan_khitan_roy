(() => {
  'use strict';

  // ==================== KONFIGURASI ACARA ====================
  const EVENT_DATE_ISO = '2027-01-01T13:00:00+07:00'; // Jumat, 1 Januari 2027, 13.00 WIB
  const WHATSAPP_NUMBER = '6282333894177';

  // ==================== ELEMEN DOM ====================
  const coverEl = document.getElementById('cover');
  const openBtn = document.getElementById('open-btn');
  const mainContent = document.getElementById('main-content');
  const guestNameEl = document.getElementById('guest-name');
  const guestLabelEl = document.getElementById('guest-label');
  const rsvpNameInput = document.getElementById('rsvp-name');

  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');

  // ==================== 0. PARTIKEL EMAS HALUS ====================
  const particlesContainer = document.getElementById('gold-particles');
  if (particlesContainer) {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = 'gold-dot';
      const size = (2 + (i % 3) * 1.4).toFixed(1);
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${(i * 7.3 + 4) % 94}%`;
      dot.style.animationDuration = `${7 + (i % 5) * 2.2}s`;
      dot.style.animationDelay = `${-((i * 1.7) % 9)}s`;
      particlesContainer.appendChild(dot);
    }
  }

  // ==================== 1. BACA NAMA TAMU (?to=...) ====================
  const params = new URLSearchParams(window.location.search);
  const guestParam = params.get('to');
  if (guestParam && guestParam.trim() !== '') {
    const cleanName = guestParam.trim();
    if (guestLabelEl) guestLabelEl.textContent = 'Kepada Yth. Bapak/Ibu/Saudara/i:';
    guestNameEl.textContent = cleanName;
    guestNameEl.hidden = false;
    if (rsvpNameInput) {
      rsvpNameInput.value = cleanName;
    }
  }

  // ==================== 2. KONTROL MUSIK GAMELAN ====================
  let isPlaying = false;

  function updateMusicUI(playing, unavailable = false) {
    isPlaying = playing;
    musicToggleBtn.classList.toggle('is-playing', playing);
    if (unavailable) {
      musicLabel.textContent = 'Musik N/A';
      return;
    }
    musicLabel.textContent = playing ? 'Jeda' : 'Putar';
  }

  function tryPlayMusic() {
    if (!bgMusic) return;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false));
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener('error', () => {
      updateMusicUI(false, true);
    });
  }

  musicToggleBtn.addEventListener('click', () => {
    if (!bgMusic) return;
    if (isPlaying) {
      bgMusic.pause();
      updateMusicUI(false);
    } else {
      tryPlayMusic();
    }
  });

  // ==================== 3. ANIMASI BUKA UNDANGAN ====================
  openBtn.addEventListener('click', () => {
    coverEl.classList.add('is-opening');
    mainContent.classList.remove('is-locked');
    mainContent.removeAttribute('aria-hidden');
    musicToggleBtn.hidden = false;

    tryPlayMusic();

    setTimeout(() => {
      coverEl.classList.add('is-opened');
      triggerVisibleReveals();
    }, 850);
  });

  // ==================== 4. ANIMASI FADE-IN SAAT SCROLL ====================
  const revealEls = document.querySelectorAll('.reveal');

  function triggerVisibleReveals() {
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 30) {
        el.classList.add('is-visible');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ==================== 5. HITUNG MUNDUR (COUNTDOWN) ====================
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const cdStatus = document.getElementById('cd-status');

  const targetTime = new Date(EVENT_DATE_ISO).getTime();

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = targetTime - now;

    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      cdStatus.textContent = 'Acara sedang berlangsung / telah dilaksanakan.';
      cdStatus.hidden = false;
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(minutes);
    cdSeconds.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ==================== 6. GALERI LIGHTBOX ====================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  document.querySelectorAll('.gallery-item[data-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lightboxImg.src = btn.dataset.src;
      lightboxImg.alt = btn.dataset.caption || 'Foto Roy';
      lightboxCaption.textContent = btn.dataset.caption || '';
      lightbox.hidden = false;
    });
  });

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // ==================== 7. KIRIM KONFIRMASI VIA WHATSAPP ====================
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpError = document.getElementById('rsvp-error');

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = rsvpNameInput.value.trim();
    const status = document.getElementById('rsvp-status').value;
    const count = document.getElementById('rsvp-count').value;
    const wish = document.getElementById('rsvp-wish').value.trim();

    if (!name) {
      rsvpError.hidden = false;
      rsvpNameInput.focus();
      return;
    }

    rsvpError.hidden = true;

    const lines = [
      'Assalamu’alaikum Warahmatullahi Wabarakatuh.',
      'Saya ingin konfirmasi kehadiran Tasyakuran Khitan *Raka Royhan Firdaus (Roy)*:',
      '',
      `*Nama:* ${name}`,
      `*Kehadiran:* ${status}`,
      `*Jumlah Tamu:* ${count}`,
    ];

    if (wish) {
      lines.push(`*Ucapan & Doa:* ${wish}`);
    }

    lines.push('', 'Matur nuwun.');

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
})();
