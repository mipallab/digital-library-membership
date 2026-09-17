/**
 * Bridgeway Gutenberg Blocks Carousel & Slider Engine
 * Handles Hero Carousel with Bottom Dot Navigator and Preview Books Touch Slider.
 */
(function () {
    'use strict';

    /**
     * Poll until Swiper is defined on window
     */
    function waitForSwiper(callback, maxAttempts) {
        maxAttempts = maxAttempts || 50;
        var attempts = 0;

        function check() {
            if (typeof Swiper !== 'undefined') {
                callback();
            } else if (attempts < maxAttempts) {
                attempts++;
                setTimeout(check, 100);
            }
        }

        check();
    }

    /**
     * Initialize Hero Carousels
     */
    function initHeroCarousels(scope) {
        var heroSwipers = (scope || document).querySelectorAll('.bw-hero-swiper');

        heroSwipers.forEach(function (el) {
            if (el.swiper) return;

            var slides = el.querySelectorAll('.swiper-slide');
            if (!slides || slides.length === 0) return;

            var isAutoplay = el.getAttribute('data-autoplay') !== 'false';
            var delay = parseInt(el.getAttribute('data-delay'), 10) || 5000;
            var shouldLoop = slides.length > 1;

            var wrap = el.closest('.bw-hero-carousel-wrap') || el.parentElement;
            var paginationEl = wrap ? wrap.querySelector('.bw-hero-pagination') : el.querySelector('.bw-hero-pagination');
            var prevBtn = wrap ? wrap.querySelector('.bw-hero-arrow-prev') : el.querySelector('.bw-hero-arrow-prev');
            var nextBtn = wrap ? wrap.querySelector('.bw-hero-arrow-next') : el.querySelector('.bw-hero-arrow-next');

            try {
                new Swiper(el, {
                    slidesPerView: 1,
                    spaceBetween: 0,
                    loop: shouldLoop,
                    speed: 750,
                    grabCursor: true,
                    watchOverflow: true,
                    autoplay: isAutoplay && shouldLoop ? {
                        delay: delay,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true
                    } : false,
                    pagination: {
                        el: paginationEl,
                        clickable: true,
                        renderBullet: function (index, className) {
                            return '<button type="button" class="' + className + '" aria-label="Go to hero slide ' + (index + 1) + '"></button>';
                        }
                    },
                    navigation: {
                        prevEl: prevBtn,
                        nextEl: nextBtn
                    },
                    keyboard: {
                        enabled: true,
                        onlyInViewport: true
                    }
                });
            } catch (err) {
                console.warn('[Bridgeway] Hero Swiper initialization skipped:', err);
            }
        });
    }

    /**
     * Initialize Preview Books Sliders
     */
    function initPreviewSliders(scope) {
        var previewSwipers = (scope || document).querySelectorAll('.bw-preview-swiper');

        previewSwipers.forEach(function (el) {
            if (el.swiper) return;

            var slides = el.querySelectorAll('.swiper-slide');
            if (!slides || slides.length === 0) return;

            var wrap = el.closest('.bw-preview-carousel-wrap') || el.parentElement;
            var paginationEl = wrap ? wrap.querySelector('.bw-preview-pagination') : el.querySelector('.bw-preview-pagination');
            var prevBtn = wrap ? wrap.querySelector('.bw-preview-arrow-prev') : el.querySelector('.bw-preview-arrow-prev');
            var nextBtn = wrap ? wrap.querySelector('.bw-preview-arrow-next') : el.querySelector('.bw-preview-arrow-next');

            var shouldLoop = slides.length > 5;

            try {
                new Swiper(el, {
                    slidesPerView: 1.2,
                    spaceBetween: 16,
                    speed: 600,
                    grabCursor: true,
                    watchOverflow: true,
                    loop: shouldLoop,
                    rewind: !shouldLoop,
                    pagination: {
                        el: paginationEl,
                        clickable: true,
                        renderBullet: function (index, className) {
                            return '<button type="button" class="' + className + '" aria-label="Go to preview page ' + (index + 1) + '"></button>';
                        }
                    },
                    navigation: {
                        prevEl: prevBtn,
                        nextEl: nextBtn
                    },
                    breakpoints: {
                        540: {
                            slidesPerView: 2,
                            spaceBetween: 16
                        },
                        768: {
                            slidesPerView: 3,
                            spaceBetween: 20
                        },
                        1024: {
                            slidesPerView: 4,
                            spaceBetween: 22
                        },
                        1280: {
                            slidesPerView: 5,
                            spaceBetween: 24
                        }
                    },
                    keyboard: {
                        enabled: true,
                        onlyInViewport: true
                    }
                });
            } catch (err) {
                console.warn('[Bridgeway] Preview Swiper initialization skipped:', err);
            }
        });
    }

    /**
     * Boot all Bridgeway Block Sliders
     */
    function initAllSliders() {
        waitForSwiper(function () {
            initHeroCarousels(document);
            initPreviewSliders(document);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAllSliders);
    } else {
        initAllSliders();
    }

    window.addEventListener('load', initAllSliders);

    // Global hook for dynamic blocks insertion or AJAX load
    window.initBridgewaySliders = initAllSliders;
})();
