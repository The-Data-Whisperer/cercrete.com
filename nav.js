/* ── CERCRETE GLOBAL NAV CONTROLLER ── */
(function () {
  'use strict';

  // Always open a page at the top (unless the link targets a #section)
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  if (!location.hash) {
    var root = document.documentElement;
    var toTop = function () {
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      if (document.body) document.body.scrollTop = 0;
      root.scrollTop = 0;
    };
    toTop();
    document.addEventListener('DOMContentLoaded', toTop);
    window.addEventListener('load', function () {
      toTop();
      // mobile browsers sometimes restore the old position just after load
      [50, 150, 400, 900].forEach(function (ms) { setTimeout(toTop, ms); });
      setTimeout(function () { root.style.scrollBehavior = ''; }, 1000);
    });
    window.addEventListener('pageshow', toTop);
    // cancel any restoration if the visitor has not touched the page yet
  }
  // Same-page links to other pages: make sure we leave from a clean state
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h && !h.startsWith('#') && !/^(https?:|mailto:|tel:)/.test(h) && h.indexOf('#') === -1) {
      try { sessionStorage.setItem('cx-top', '1'); } catch (er) {}
    }
  });

  // Scroll-based nav styling
  const nav = document.getElementById('mainNav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // Hamburger toggle
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen);
      // Animate hamburger to X
      const spans = hamburger.querySelectorAll('span');
      if (isOpen) {
        spans[0].style.transform = 'translateY(7px) rotate(45deg)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
        mobileNav.classList.remove('open');
        hamburger.querySelectorAll('span').forEach(s => {
          s.style.transform = '';
          s.style.opacity = '';
        });
      }
    });
  }

  // Set active nav link based on current page
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const allLinks = document.querySelectorAll('.nav-link, .nav-mobile-link');
  allLinks.forEach(link => {
    const href = link.getAttribute('href')?.split('/').pop()?.split('#')[0];
    if (href && href === currentPath) {
      link.classList.add('active');
    }
  });

  // Smooth reveal on scroll
  const revealEls = document.querySelectorAll('.reveal, .reveal-left');
  if (revealEls.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  }

})();
