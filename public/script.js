/* ════════════════════════════════════════════════════
   WEDDING INVITATION — JavaScript
   ════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    // ─── Element References ───
    const introScreen  = document.getElementById('intro-screen');
    const enterBtn     = document.getElementById('enter-btn');
    const invitation   = document.getElementById('invitation');
    const bgMusic      = document.getElementById('bg-music');
    const musicToggle  = document.getElementById('music-toggle');
    const musicIcon    = document.getElementById('music-icon');
    const rsvpForm     = document.getElementById('rsvp-form');
    const rsvpStatus   = document.getElementById('rsvp-status');
    const rsvpSubmit   = document.getElementById('rsvp-submit');
    const lightbox     = document.getElementById('lightbox');
    const lightboxImg  = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');

    // ═══════════════════════════════════════════════════
    // INTRO — Particles
    // ═══════════════════════════════════════════════════
    function createIntroParticles() {
        const container = document.getElementById('intro-particles');
        if (!container) return;
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'intro-particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.top  = (40 + Math.random() * 60) + '%';
            p.style.animationDelay = (Math.random() * 6) + 's';
            p.style.animationDuration = (4 + Math.random() * 4) + 's';
            const size = 2 + Math.random() * 4;
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            container.appendChild(p);
        }
    }

    createIntroParticles();

    // ═══════════════════════════════════════════════════
    // ENTER — Open Invitation
    // ═══════════════════════════════════════════════════
    enterBtn.addEventListener('click', () => {
        // Try to play music
        bgMusic.play().catch(() => {});

        // Fade out intro
        introScreen.classList.add('fade-out');

        // Show invitation after fade
        setTimeout(() => {
            introScreen.style.display = 'none';
            invitation.classList.add('visible');
            musicToggle.classList.add('visible');

            // Trigger initial scroll animations
            requestAnimationFrame(() => {
                observeFadeElements();
            });
        }, 1000);
    });

    // ═══════════════════════════════════════════════════
    // SCROLL REVEAL — Intersection Observer
    // ═══════════════════════════════════════════════════
    function observeFadeElements() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target); // Only animate once
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        document.querySelectorAll('.fade-up').forEach(el => {
            observer.observe(el);
        });
    }

    // ═══════════════════════════════════════════════════
    // MUSIC TOGGLE
    // ═══════════════════════════════════════════════════
    musicToggle.addEventListener('click', () => {
        if (bgMusic.paused) {
            bgMusic.play();
            musicToggle.classList.remove('paused');
            musicIcon.textContent = '♫';
        } else {
            bgMusic.pause();
            musicToggle.classList.add('paused');
            musicIcon.textContent = '♪';
        }
    });

    // ═══════════════════════════════════════════════════
    // COUNTDOWN TIMER
    // ═══════════════════════════════════════════════════
    const weddingDate = new Date('August 29, 2026 09:30:00').getTime();

    function updateCountdown() {
        const now = Date.now();
        const diff = weddingDate - now;

        if (diff <= 0) {
            document.getElementById('c-days').textContent = '00';
            document.getElementById('c-hours').textContent = '00';
            document.getElementById('c-mins').textContent = '00';
            document.getElementById('c-secs').textContent = '00';
            return;
        }

        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);

        document.getElementById('c-days').textContent  = String(d).padStart(2, '0');
        document.getElementById('c-hours').textContent = String(h).padStart(2, '0');
        document.getElementById('c-mins').textContent  = String(m).padStart(2, '0');
        document.getElementById('c-secs').textContent  = String(s).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ═══════════════════════════════════════════════════
    // GALLERY LIGHTBOX
    // ═══════════════════════════════════════════════════
    document.querySelectorAll('.gallery-item img').forEach(img => {
        img.addEventListener('click', () => {
            lightboxImg.src = img.src;
            lightbox.classList.add('open');
        });
    });

    lightboxClose.addEventListener('click', (e) => {
        e.stopPropagation();
        lightbox.classList.remove('open');
    });

    lightbox.addEventListener('click', () => {
        lightbox.classList.remove('open');
    });

    // ═══════════════════════════════════════════════════
    // RSVP FORM
    // ═══════════════════════════════════════════════════
    rsvpForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name      = document.getElementById('guest-name').value.trim();
        const attendees = document.getElementById('guest-attendees').value;
        const message   = document.getElementById('guest-message').value.trim();

        if (!name) return;

        rsvpSubmit.disabled = true;
        rsvpSubmit.querySelector('span').textContent = 'Sending...';

        try {
            const res = await fetch('/api/rsvp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, attendees, message })
            });

            const data = await res.json();

            if (res.ok) {
                showStatus('🎉 Thank you, ' + name + '! Your RSVP has been received.', 'success');
                rsvpForm.reset();
                loadBlessings();
            } else {
                throw new Error(data.error || 'Something went wrong');
            }
        } catch (err) {
            showStatus('❌ ' + err.message, 'error');
        } finally {
            rsvpSubmit.disabled = false;
            rsvpSubmit.querySelector('span').textContent = 'Confirm Presence';
        }
    });

    function showStatus(msg, type) {
        rsvpStatus.textContent = msg;
        rsvpStatus.className = 'rsvp-status show ' + type;
        setTimeout(() => {
            rsvpStatus.className = 'rsvp-status';
        }, 5000);
    }

    // ═══════════════════════════════════════════════════
    // BLESSINGS WALL
    // ═══════════════════════════════════════════════════
    async function loadBlessings() {
        const container = document.getElementById('blessings-container');
        try {
            const res = await fetch('/api/guests');
            const guests = await res.json();

            // Filter guests with messages
            const withMessages = guests.filter(g => g.message && g.message.trim());

            if (withMessages.length === 0) {
                container.innerHTML = '<p class="no-blessings fade-up visible">Be the first to share your blessings!</p>';
                return;
            }

            container.innerHTML = '';
            withMessages.forEach((guest, i) => {
                const card = document.createElement('div');
                card.className = 'blessing-card fade-up';
                card.style.transitionDelay = (i * 0.1) + 's';
                card.innerHTML = `
                    <h4 class="blessing-name">${escapeHTML(guest.name)}</h4>
                    <p class="blessing-message">"${escapeHTML(guest.message)}"</p>
                `;
                container.appendChild(card);
            });

            // Trigger fade-in for new cards
            requestAnimationFrame(() => {
                observeFadeElements();
            });

        } catch (err) {
            console.error('Failed to load blessings:', err);
        }
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Load blessings initially (they'll show once invitation opens)
    loadBlessings();
});
