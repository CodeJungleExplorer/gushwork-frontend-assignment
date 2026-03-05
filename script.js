/**
 * script.js — Mangalam HDPE Pipes Product Page
 *
 * Modules:
 *  1. Sticky Bar — appears when user scrolls past the hero fold
 *  2. Product Image Carousel — previous/next + thumbnail navigation
 *  3. Carousel Zoom — hover zoom-preview panel
 *  4. Manufacturing Process Tabs
 *  5. Applications Carousel — touch-friendly horizontal scroll
 *  6. Mobile Navigation Hamburger
 *  7. Smooth FAQ accordion (native <details>)
 */

/* ----------------------------------------------------------------
   UTILITY
   ---------------------------------------------------------------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ----------------------------------------------------------------
   1. STICKY BAR
   Appears when the viewport scrolls past the bottom of #hero.
   The navigation bar also gets pushed down so they don't overlap.
   ---------------------------------------------------------------- */
(function initStickyBar() {
  const hero     = $('#hero');
  const stickyBar = $('#stickyBar');
  const mainNav  = $('#mainNav');

  if (!hero || !stickyBar) return;

  let lastY = 0;
  let ticking = false;

  function update() {
    const heroBottom = hero.getBoundingClientRect().bottom;
    const scrollY    = window.scrollY;
    const scrollingDown = scrollY > lastY;

    if (heroBottom < 0) {
      // Past the hero — show sticky bar
      stickyBar.classList.add('is-visible');
      stickyBar.setAttribute('aria-hidden', 'false');
      mainNav && mainNav.classList.add('nav--pushed');
    } else {
      // Still in / above the hero — hide sticky bar
      stickyBar.classList.remove('is-visible');
      stickyBar.setAttribute('aria-hidden', 'true');
      mainNav && mainNav.classList.remove('nav--pushed');
    }

    lastY    = scrollY;
    ticking  = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  // Run once on load
  update();
})();

/* ----------------------------------------------------------------
   2. PRODUCT IMAGE CAROUSEL
   ---------------------------------------------------------------- */
(function initCarousel() {
  const track      = $('#carouselTrack');
  const prevBtn    = $('#prevBtn');
  const nextBtn    = $('#nextBtn');
  const thumbsWrap = $('#carouselThumbs');
  const thumbs     = $$('.carousel__thumb', thumbsWrap);

  if (!track) return;

  let current = 0;
  const total = $$('.carousel__slide', track).length;

  /** Move track to slide index */
  function goTo(index) {
    // Clamp / wrap
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update thumbnail active state
    thumbs.forEach((t, i) => {
      t.classList.toggle('active', i === current);
      t.setAttribute('aria-selected', String(i === current));
    });
  }

  prevBtn && prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn && nextBtn.addEventListener('click', () => goTo(current + 1));

  // Thumbnail clicks
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      goTo(parseInt(thumb.dataset.index, 10));
    });
  });

  // Keyboard support (arrow keys when carousel is focused)
  document.getElementById('carousel')?.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Touch / swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();

/* ----------------------------------------------------------------
   3. CAROUSEL ZOOM
   On hover, a magnified thumbnail appears in the bottom-right
   corner of the carousel stage, panning based on cursor position.
   ---------------------------------------------------------------- */
(function initCarouselZoom() {
  const stage    = $('.carousel__stage');
  const zoomWrap = $('#carouselZoom');
  const zoomImg  = $('#zoomImg');

  if (!stage || !zoomWrap || !zoomImg) return;

  const ZOOM_SCALE = 3; // magnification factor

  /** Sync zoom image src to currently active slide */
  function syncZoomSrc() {
    const activeThumb = $('.carousel__thumb.active');
    const idx = parseInt(activeThumb?.dataset?.index ?? '0', 10);
    const activeSlide = $$('.carousel__slide')[idx];
    const img = activeSlide?.querySelector('img');
    if (img && zoomImg.src !== img.src) {
      zoomImg.src  = img.src;
      zoomImg.alt  = img.alt;
    }
  }

  stage.addEventListener('mouseenter', syncZoomSrc);

  stage.addEventListener('mousemove', e => {
    const stageRect = stage.getBoundingClientRect();
    const zoomRect  = zoomWrap.getBoundingClientRect();

    // Cursor as 0–1 fraction within stage
    const xFrac = Math.max(0, Math.min(1, (e.clientX - stageRect.left) / stageRect.width));
    const yFrac = Math.max(0, Math.min(1, (e.clientY - stageRect.top)  / stageRect.height));

    // The zoomed image needs to be ZOOM_SCALE times the zoom pane size
    const imgW = zoomRect.width  * ZOOM_SCALE;
    const imgH = zoomRect.height * ZOOM_SCALE;

    // Shift the image so the cursor region is centred in the pane
    const tx = -(xFrac * (imgW - zoomRect.width));
    const ty = -(yFrac * (imgH - zoomRect.height));

    zoomImg.style.width  = imgW  + 'px';
    zoomImg.style.height = imgH  + 'px';
    zoomImg.style.transform = `translate(${tx}px, ${ty}px)`;
  });

  // Re-sync on slide change
  ['click'].forEach(evt => {
    $('#prevBtn')?.addEventListener(evt, syncZoomSrc);
    $('#nextBtn')?.addEventListener(evt, syncZoomSrc);
    $$('.carousel__thumb').forEach(t => t.addEventListener(evt, syncZoomSrc));
  });
})();

/* ----------------------------------------------------------------
   4. MANUFACTURING PROCESS TABS
   ---------------------------------------------------------------- */
(function initProcessTabs() {
  const tabs   = $$('.process__tab');
  const panels = $$('.process__panel');

  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = 'panel-' + tab.dataset.tab;

      // Update tabs
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      // Update panels
      panels.forEach(p => {
        const isTarget = p.id === targetId;
        p.classList.toggle('active', isTarget);
      });
    });
  });
})();

/* ----------------------------------------------------------------
   5. APPLICATIONS CAROUSEL
   ---------------------------------------------------------------- */
(function initAppCarousel() {
  const track   = $('#appTrack');
  const prevBtn = $('#appPrev');
  const nextBtn = $('#appNext');

  if (!track) return;

  const cards     = $$('.app-card', track);
  const cardWidth = () => cards[0]?.offsetWidth + 16 || 276; // card + gap
  let   currentOffset = 0;
  const visibleCount  = () => Math.floor(track.parentElement.offsetWidth / cardWidth());

  function clampedOffset(raw) {
    const maxOffset = Math.max(0, (cards.length - visibleCount()) * cardWidth());
    return Math.min(Math.max(0, raw), maxOffset);
  }

  function scrollTo(offset) {
    currentOffset = clampedOffset(offset);
    track.style.transform = `translateX(-${currentOffset}px)`;
  }

  prevBtn && prevBtn.addEventListener('click', () => scrollTo(currentOffset - cardWidth()));
  nextBtn && nextBtn.addEventListener('click', () => scrollTo(currentOffset + cardWidth()));

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) scrollTo(currentOffset - dx);
  }, { passive: true });

  // Recalculate on resize
  window.addEventListener('resize', () => scrollTo(currentOffset), { passive: true });
})();

/* ----------------------------------------------------------------
   6. MOBILE NAVIGATION HAMBURGER
   ---------------------------------------------------------------- */
(function initHamburger() {
  const hamburger = $('#hamburger');
  const drawer    = $('#navDrawer');

  if (!hamburger || !drawer) return;

  hamburger.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    drawer.setAttribute('aria-hidden', String(!isOpen));
  });

  // Close drawer on any link click
  $$('a', drawer).forEach(a => {
    a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !drawer.contains(e.target)) {
      drawer.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
    }
  });
})();

/* ----------------------------------------------------------------
   7. FAQ — smooth height animation for <details> elements
   ---------------------------------------------------------------- */
(function initFAQ() {
  $$('.faq__item').forEach(detail => {
    const summary = $('summary', detail);
    const content = $('.faq__a', detail);

    if (!summary || !content) return;

    summary.addEventListener('click', e => {
      e.preventDefault();

      if (detail.open) {
        // Close: animate down → up
        const startH = content.scrollHeight;
        content.style.height = startH + 'px';
        requestAnimationFrame(() => {
          content.style.transition = 'height .3s ease';
          content.style.height = '0';
          content.addEventListener('transitionend', () => {
            detail.open = false;
            content.style.height = '';
            content.style.transition = '';
          }, { once: true });
        });
      } else {
        // Open: animate up → down
        detail.open = true;
        const endH = content.scrollHeight;
        content.style.height = '0';
        content.style.overflow = 'hidden';
        requestAnimationFrame(() => {
          content.style.transition = 'height .3s ease';
          content.style.height = endH + 'px';
          content.addEventListener('transitionend', () => {
            content.style.height = '';
            content.style.overflow = '';
            content.style.transition = '';
          }, { once: true });
        });
      }
    });
  });
})();

/* ----------------------------------------------------------------
   8. SCROLL-REVEAL  (lightweight, no lib needed)
   Adds a subtle fade+slide-up to key sections as they enter the
   viewport.
   ---------------------------------------------------------------- */
(function initScrollReveal() {
  const targets = $$(
    '.feature-card, .portfolio-card, .testimonial-card, ' +
    '.app-card, .resource-row, .faq__item'
  );

  if (!('IntersectionObserver' in window)) return;

  // Add initial hidden state
  targets.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity .5s ease ${(i % 6) * 60}ms, transform .5s ease ${(i % 6) * 60}ms`;
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => observer.observe(el));
})();
