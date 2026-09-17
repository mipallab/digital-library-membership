/**
 * Bridgeway Responsive Drawer & Interactive Enhancements
 */
(function() {
  'use strict';

  function initBridgewayDrawers() {
    const headers = document.querySelectorAll('.bw-header');

    headers.forEach(header => {
      const toggle = header.querySelector('.bw-drawer-toggle');
      const drawer = header.querySelector('.bw-drawer');
      const overlay = header.querySelector('.bw-drawer-overlay');
      const closeBtn = header.querySelector('.bw-drawer-close');

      if (!toggle || !drawer || !overlay) return;

      function openDrawer() {
        drawer.classList.add('is-active');
        overlay.classList.add('is-active');
        drawer.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }

      function closeDrawer() {
        drawer.classList.remove('is-active');
        overlay.classList.remove('is-active');
        drawer.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }

      toggle.addEventListener('click', function(e) {
        e.preventDefault();
        const isOpen = drawer.classList.contains('is-active');
        if (isOpen) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
          e.preventDefault();
          closeDrawer();
        });
      }

      overlay.addEventListener('click', closeDrawer);

      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && drawer.classList.contains('is-active')) {
          closeDrawer();
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBridgewayDrawers);
  } else {
    initBridgewayDrawers();
  }
})();
