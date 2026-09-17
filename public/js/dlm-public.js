// Public JS - Digital Library Membership Checkout, Auth forms and interactions
jQuery(document).ready(function($) {
    window.dlmParams = window.dlmParams || window.dlmDashboardParams || {};
    var selectedInterval = 'monthly';
    var paypalButtonsInstance = null;

    // Google ReCAPTCHA Token retriever
    function dlmGetRecaptchaToken($form, actionName, callback) {
        var params = window.dlmParams || window.dlmDashboardParams || {};
        if (!params.recaptchaSiteKey || params.recaptchaEnabled === false || params.recaptchaEnabled === 'no') {
            callback('');
            return;
        }

        // Safety fallback timer to prevent infinite frontend hangs if Google's script fails/hangs
        var called = false;
        var safetyTimeout = setTimeout(function() {
            if (!called) {
                called = true;
                console.warn('ReCAPTCHA token retrieval timed out.');
                callback('');
            }
        }, 3000); // 3 seconds safety timeout

        var safeCallback = function(token) {
            clearTimeout(safetyTimeout);
            if (!called) {
                called = true;
                callback(token);
            }
        };

        if (dlmParams.recaptchaVersion === 'v3') {
            if (typeof grecaptcha !== 'undefined') {
                try {
                    grecaptcha.ready(function() {
                        grecaptcha.execute(dlmParams.recaptchaSiteKey, {action: actionName})
                            .then(function(token) {
                                safeCallback(token);
                            })
                            .catch(function(err) {
                                console.error('ReCAPTCHA execution failed:', err);
                                safeCallback('');
                            });
                    });
                } catch(e) {
                    console.error('ReCAPTCHA ready failed:', e);
                    safeCallback('');
                }
            } else {
                safeCallback('');
            }
        } else {
            var response = $form.find('[name="g-recaptcha-response"]').val();
            if (!response) {
                // Search globally on the page for any non-empty recaptcha response
                jQuery('[name="g-recaptcha-response"]').each(function() {
                    var val = jQuery(this).val();
                    if (val) {
                        response = val;
                    }
                });
            }
            if (!response && typeof grecaptcha !== 'undefined') {
                try {
                    // Try retrieving from widget index 0 to 4 (in case of multiple widgets)
                    for (var i = 0; i < 5; i++) {
                        try {
                            var val = grecaptcha.getResponse(i);
                            if (val) {
                                response = val;
                                break;
                            }
                        } catch(err) {}
                    }
                } catch(e) {}
            }
            safeCallback(response || '');
        }
    }

    // 1. Open Checkout Modal and set selected plan
    $('.select-plan-btn').click(function(e) {
        e.preventDefault();
        selectedInterval = $(this).data('interval');
        
        // If WooCommerce integration is active, redirect to WC headless checkout
        if (dlmParams.useWooCommerce || (window.dlmLibraryData && window.dlmLibraryData.paymentEngine === 'woocommerce')) {
            var $btn = $(this);
            var originalText = $btn.text();
            $btn.prop('disabled', true).text('Redirecting to checkout...');

            var ajaxUrl = (window.dlmLibraryData && window.dlmLibraryData.ajaxUrl) || dlmParams.ajaxUrl;
            var nonce = (window.dlmLibraryData && window.dlmLibraryData.nonce) || dlmParams.nonce;

            $.post(ajaxUrl, {
                action: 'dlm_wc_create_subscription_order',
                nonce: nonce,
                interval: selectedInterval
            }, function(res) {
                if (res.success && res.data && res.data.redirect) {
                    window.location.href = res.data.redirect;
                } else {
                    alert((res.data && res.data.message) || 'An error occurred during WooCommerce redirect.');
                    $btn.prop('disabled', false).text(originalText);
                }
            }).fail(function() {
                alert('Connection timeout. Try again.');
                $btn.prop('disabled', false).text(originalText);
            });
            return;
        }
        
        var planName = 'Monthly Plan';
        if (selectedInterval === 'yearly') {
            planName = 'Yearly Plan';
        } else if (selectedInterval === 'lifetime') {
            planName = 'Lifetime Access';
        }
        $('#selected-plan-name').text(planName);

        // Reset manual checkout drawer
        $('#dlm-manual-checkout-fields').hide();
        $('#manual_txn_reference').val('');

        $('#dlmCheckoutModal').fadeIn();
        renderPayPalButtons(selectedInterval);
    });

    // Close Modal
    $('.dlm-close-modal').click(function() {
        $('#dlmCheckoutModal').fadeOut();
    });

    $(window).click(function(e) {
        if ($(e.target).is('#dlmCheckoutModal')) {
            $('#dlmCheckoutModal').fadeOut();
        }
    });

    // 2. Handle Stripe Checkout Creation
    $('#dlm-stripe-btn').click(function(e) {
        e.preventDefault();
        var $btn = $(this);
        $btn.prop('disabled', true).text('Loading stripe secure checkout...');

        $.post(dlmParams.ajaxUrl, {
            action: 'dlm_stripe_create_session',
            nonce: dlmParams.nonce,
            interval: selectedInterval
        }, function(res) {
            if (res.success && res.data.url) {
                window.location.href = res.data.url;
            } else {
                alert(res.data.message || 'An error occurred creating Stripe Checkout Session.');
                $btn.prop('disabled', false).html('<span class="stripe-icon"></span> Pay with Credit/Debit Card (Stripe)');
            }
        }).fail(function() {
            alert('Failed connection to Stripe Gateway. Try again.');
            $btn.prop('disabled', false).html('<span class="stripe-icon"></span> Pay with Credit/Debit Card (Stripe)');
        });
    });

    // 2b. Handle WooCommerce Checkout Redirect
    $('body').on('click', '#dlm-wc-btn', function(e) {
        e.preventDefault();
        var $btn = $(this);
        var originalText = $btn.text();
        var planInterval = $btn.data('interval') || selectedInterval;
        $btn.prop('disabled', true).text('Redirecting to WooCommerce checkout...');

        $.post(dlmParams.ajaxUrl, {
            action: 'dlm_wc_create_subscription_order',
            nonce: dlmParams.nonce,
            interval: planInterval
        }, function(res) {
            if (res.success && res.data && res.data.redirect) {
                window.location.href = res.data.redirect;
            } else {
                alert((res.data && res.data.message) || 'An error occurred during WooCommerce redirect.');
                $btn.prop('disabled', false).text(originalText);
            }
        }).fail(function() {
            alert('Connection timeout. Try again.');
            $btn.prop('disabled', false).text(originalText);
        });
    });

    // 3. Render PayPal Buttons Dynamically for the selected plan
    function renderPayPalButtons(interval) {
        $('#paypal-button-container').html('');

        if (typeof paypal === 'undefined') {
            $('#paypal-button-container').html('<p style="color:#d32f2f; font-size:12px;">PayPal JS SDK failed to load. Check PayPal Client ID.</p>');
            return;
        }

        // Setup paypal buttons
        paypal.Buttons({
            style: {
                shape: 'rect',
                color: 'gold',
                layout: 'vertical',
                label: interval === 'lifetime' ? 'checkout' : 'subscribe'
            },
            createSubscription: function(data, actions) {
                var actualPlanId = (interval === 'yearly') ? 
                    (dlmParams.paypalYearlyPlanId || '') : 
                    (dlmParams.paypalMonthlyPlanId || '');
                
                if (!actualPlanId) {
                    alert('PayPal Plan ID is not configured on the server settings page.');
                    return;
                }

                return actions.subscription.create({
                    plan_id: actualPlanId
                });
            },
            createOrder: function(data, actions) {
                // If it is lifetime (one-time purchase), we create a standard order instead of subscription
                if (interval === 'lifetime') {
                    var lifetimePrice = parseFloat(jQuery('#card-lifetime .amount').text()) || 199.99;
                    return actions.order.create({
                        purchase_units: [{
                            amount: {
                                value: lifetimePrice.toFixed(2),
                                currency_code: 'USD'
                            },
                            description: 'Digital Library Lifetime Access Membership'
                        }]
                    });
                }
            },
            onApprove: function(data, actions) {
                $('#paypal-button-container').html('<p style="color:#2e7d32;">Verifying transaction status...</p>');
                
                var txnId = (interval === 'lifetime') ? data.orderID : data.subscriptionID;
                
                $.post(dlmParams.ajaxUrl, {
                    action: 'dlm_paypal_create_subscription',
                    nonce: dlmParams.nonce,
                    subscription_id: txnId,
                    interval: interval
                }, function(res) {
                    if (res.success && res.data.redirect) {
                        window.location.href = res.data.redirect;
                    } else {
                        alert(res.data.message || 'Failed to verify PayPal payment.');
                    }
                }).fail(function() {
                    alert('Connection timeout logging PayPal transaction.');
                });
            },
            onError: function(err) {
                console.error('PayPal Error: ', err);
                alert('An error occurred during PayPal checkout process.');
            }
        }).render('#paypal-button-container');
    }

    // 4. Handle Manual Bank Transfer Checkout
    $('#dlm-manual-toggle-btn').click(function(e) {
        e.preventDefault();
        $('#dlm-manual-checkout-fields').slideToggle();
    });

    $('#dlm-submit-manual-payment-btn').click(function(e) {
        e.preventDefault();
        var ref = $('#manual_txn_reference').val().trim();
        var $btn = $(this);

        if (!ref) {
            alert('Please supply the transaction reference code.');
            return;
        }

        $btn.prop('disabled', true).text('Submitting reference details...');

        $.post(dlmParams.ajaxUrl, {
            action: 'dlm_submit_manual_payment',
            nonce: dlmParams.nonce,
            interval: selectedInterval,
            reference: ref
        }, function(res) {
            if (res.success && res.data.redirect) {
                window.location.href = res.data.redirect;
            } else {
                alert(res.data.message || 'Failed to submit manual payment request.');
                $btn.prop('disabled', false).text('Submit Reference Code');
            }
        }).fail(function() {
            alert('Connection timeout submitting request. Try again.');
            $btn.prop('disabled', false).text('Submit Reference Code');
        });
    });

    // ------------------------------------------------------------------------
    // APPLE STYLE FRONTEND LOGIN & REGISTRATION TABS & AJAX
    // ------------------------------------------------------------------------

    // Tab switcher
    $('body').on('click', '.dlm-auth-tab-btn', function(e) {
        e.preventDefault();
        var tab = $(this).data('tab');
        
        $('.dlm-auth-tab-btn').removeClass('active');
        $(this).addClass('active');

        $('.dlm-auth-panel').hide();
        $('#panel-' + tab).show();
    });

    // Ajax Login Form
    $('body').on('submit', '#dlm-login-form', function(e) {
        e.preventDefault();
        var $form = $(this);
        var $alert = $form.find('.dlm-auth-alert');
        var $btn = $form.find('button[type="submit"]');

        $alert.hide().removeClass('alert-danger alert-success');
        $btn.prop('disabled', true).text('Signing in...');

        dlmGetRecaptchaToken($form, 'login', function(recaptchaToken) {
            $.post(dlmParams.ajaxUrl, {
                action: 'dlm_ajax_login',
                nonce: dlmParams.nonce,
                username: $('#dlm_username').val().trim(),
                password: $('#dlm_password').val(),
                recaptcha_response: recaptchaToken
            }, function(res) {
                if (res.success && res.data.redirect) {
                    $alert.css('background', '#e1f5fe').css('color', '#0288d1').text('Success! Redirecting...').fadeIn();
                    window.location.href = res.data.redirect;
                } else {
                    $alert.css('background', '#ffe082').css('color', '#f57c00').html(res.data.message || 'Incorrect credentials.').fadeIn();
                    $btn.prop('disabled', false).text('Sign In');
                    if (typeof grecaptcha !== 'undefined' && dlmParams.recaptchaVersion === 'v2') {
                        grecaptcha.reset();
                    }
                }
            }).fail(function() {
                $alert.css('background', '#ffe082').css('color', '#f57c00').text('Server timeout. Try again.').fadeIn();
                $btn.prop('disabled', false).text('Sign In');
                if (typeof grecaptcha !== 'undefined' && dlmParams.recaptchaVersion === 'v2') {
                    grecaptcha.reset();
                }
            });
        });
    });

    // Ajax Register Form (with auto login approval)
    $('body').on('submit', '#dlm-register-form', function(e) {
        e.preventDefault();
        var $form = $(this);
        var $alert = $form.find('.dlm-auth-alert');
        var $btn = $form.find('button[type="submit"]');

        $alert.hide().removeClass('alert-danger alert-success');
        
        var name = $('#dlm_reg_name').val().trim();
        var email = $('#dlm_reg_email').val().trim();
        var pass = $('#dlm_reg_password').val();

        if (pass.length < 6) {
            $alert.css('background', '#ffe082').css('color', '#f57c00').text('Password must be at least 6 characters.').fadeIn();
            return;
        }

        $btn.prop('disabled', true).text('Creating account...');

        dlmGetRecaptchaToken($form, 'register', function(recaptchaToken) {
            $.post(dlmParams.ajaxUrl, {
                action: 'dlm_ajax_register',
                nonce: dlmParams.nonce,
                name: name,
                email: email,
                password: pass,
                recaptcha_response: recaptchaToken
            }, function(res) {
                if (res.success && res.data.redirect) {
                    $alert.css('background', '#e1f5fe').css('color', '#0288d1').text('Account created! Redirecting to checkout...').fadeIn();
                    window.location.href = res.data.redirect;
                } else {
                    $alert.css('background', '#ffe082').css('color', '#f57c00').html(res.data.message || 'Failed to create account.').fadeIn();
                    $btn.prop('disabled', false).text('Register & Auto-Login');
                    if (typeof grecaptcha !== 'undefined' && dlmParams.recaptchaVersion === 'v2') {
                        grecaptcha.reset();
                    }
                }
            }).fail(function() {
                $alert.css('background', '#ffe082').css('color', '#f57c00').text('Server timeout. Try again.').fadeIn();
                $btn.prop('disabled', false).text('Register & Auto-Login');
                if (typeof grecaptcha !== 'undefined' && dlmParams.recaptchaVersion === 'v2') {
                    grecaptcha.reset();
                }
            });
        });
    });

    // ------------------------------------------------------------------------
    // DYNAMIC LIBRARY GRID (Real-time Filtering, Searching, Sorting & Load More)
    // ------------------------------------------------------------------------
    if (window.dlmLibraryData && window.dlmLibraryData.books) {
        var libState = {
            category: 'All',
            sort: 'recent',
            search: '',
            visibleCount: 12,
            pageSize: 6
        };

        var allBooks = window.dlmLibraryData.books;
        var isLoggedIn = window.dlmLibraryData.isLoggedIn;
        var isActive = window.dlmLibraryData.isActive;
        var pricingUrl = window.dlmLibraryData.pricingUrl;

        function getFilteredAndSortedBooks() {
            var filtered = allBooks.filter(function(book) {
                var matchCategory = (libState.category === 'All') || (book.category === libState.category);
                var q = libState.search.toLowerCase().trim();
                var matchSearch = !q || 
                                  (book.title && book.title.toLowerCase().indexOf(q) !== -1) || 
                                  (book.author && book.author.toLowerCase().indexOf(q) !== -1) || 
                                  (book.category && book.category.toLowerCase().indexOf(q) !== -1);
                return matchCategory && matchSearch;
            });

            if (libState.sort === 'recent') {
                filtered.sort(function(a, b) {
                    var timeA = a.created_at_iso ? new Date(a.created_at_iso).getTime() : (a.date ? Date.parse(a.date) : 0);
                    var timeB = b.created_at_iso ? new Date(b.created_at_iso).getTime() : (b.date ? Date.parse(b.date) : 0);
                    return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
                });
            } else if (libState.sort === 'title-asc') {
                filtered.sort(function(a, b) { return a.title.localeCompare(b.title); });
            } else if (libState.sort === 'progress-desc') {
                filtered.sort(function(a, b) { return b.progress - a.progress; });
            } else if (libState.sort === 'category') {
                filtered.sort(function(a, b) { return a.category.localeCompare(b.category); });
            }

            return filtered;
        }

        function renderLibraryGrid() {
            var $grid = $('#dlm-library-grid, #books-grid');
            var $empty = $('#dlm-library-empty, #empty-state');
            var $loadMore = $('#dlm-load-more-btn, #load-more-btn');
            var $loadMoreText = $('#dlm-load-more-text, #load-more-text');
            var $stats = $('#dlm-result-stats, #result-stats');
            var $visibleNum = $('#dlm-visible-count, #visible-count-num');
            var $totalNum = $('#dlm-total-count, #total-count-num');

            if (!$grid.length) return;

            var filtered = getFilteredAndSortedBooks();
            var total = filtered.length;
            var displayed = filtered.slice(0, libState.visibleCount);

            $visibleNum.text(displayed.length);
            $totalNum.text(total);
            $stats.removeClass('hidden');

            if (total === 0) {
                $grid.empty();
                $empty.removeClass('hidden');
                $loadMore.addClass('hidden');
                return;
            }

            $empty.addClass('hidden');

            var html = displayed.map(function(book) {
                var coverMarkup = book.cover 
                    ? '<img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src="' + book.cover + '" alt="' + book.title + '" loading="lazy">' 
                    : '<div class="w-full h-full bg-surface-container flex items-center justify-center text-center p-4"><span class="font-bold text-xs">' + book.title + '</span></div>';

                var actionButton = '';
                var userAccess = book.user_access || (isActive ? 'read_only' : 'locked');
                
                if (userAccess === 'read_download') {
                    var btnText = book.progress > 0 ? 'Continue' : 'Read';
                    actionButton = '<span class="dlm-book-action-btn" style="background:#ffffff !important; color:#000000 !important; font-weight:700; font-size:12px; padding:6px 12px; border-radius:10px; text-align:center; width:100%; max-width:120px; display:block; box-shadow:0 4px 12px rgba(0,0,0,0.2);">' + btnText + '</span>' +
                                   '<button class="dlm-btn-download dlm-book-action-btn" data-book-id="' + book.id + '" style="background:#ffffff !important; color:#000000 !important; font-weight:700; font-size:12px; padding:6px 12px; border-radius:10px; text-align:center; width:100%; max-width:120px; display:block; box-shadow:0 4px 12px rgba(0,0,0,0.2); border:none; cursor:pointer;">Download</button>';
                } else if (userAccess === 'read_only') {
                    var btnText = book.progress > 0 ? 'Continue' : 'Read';
                    actionButton = '<span class="dlm-book-action-btn" style="background:#ffffff !important; color:#000000 !important; font-weight:700; font-size:12px; padding:6px 12px; border-radius:10px; text-align:center; width:100%; max-width:120px; display:block; box-shadow:0 4px 12px rgba(0,0,0,0.2);">' + btnText + '</span>';
                } else {
                    if (book.access_type === 'purchase_only' || book.access_type === 'hybrid') {
                        actionButton = '<button class="dlm-btn-buy dlm-book-action-btn" data-book-id="' + book.id + '" style="background:#ffffff !important; color:#000000 !important; font-weight:700; font-size:12px; padding:6px 12px; border-radius:10px; text-align:center; width:100%; max-width:120px; display:block; box-shadow:0 4px 12px rgba(0,0,0,0.2); border:none; cursor:pointer;">Buy (' + (book.price_formatted || '$' + book.price) + ')</button>';
                    } else if (isLoggedIn) {
                        actionButton = '<span class="dlm-book-action-btn" style="background:#ffffff !important; color:#000000 !important; font-weight:700; font-size:12px; padding:6px 12px; border-radius:10px; text-align:center; width:100%; max-width:120px; display:block; box-shadow:0 4px 12px rgba(0,0,0,0.2);">Subscribe</span>';
                    } else {
                        actionButton = '<span class="dlm-book-action-btn" style="background:#ffffff !important; color:#000000 !important; font-weight:700; font-size:12px; padding:6px 12px; border-radius:10px; text-align:center; width:100%; max-width:120px; display:block; box-shadow:0 4px 12px rgba(0,0,0,0.2);">Sign In</span>';
                    }
                }

                var isFuture = !!book.is_future;
                var upcomingBadgeHtml = isFuture 
                    ? '<div class="absolute top-2.5 left-2.5 z-10">' +
                        '<span class="px-2.5 py-1 bg-amber-600/95 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider rounded-lg shadow-md flex items-center gap-1">' +
                            '<i class="fa-solid fa-clock text-[9px]"></i> Upcoming' +
                        '</span>' +
                      '</div>' 
                    : '';

                var relTime = book.publish_iso || book.publish_date || '';
                var coverCountdownHtml = (isFuture && relTime)
                    ? '<div class="absolute bottom-2 inset-x-2 z-10 grid grid-cols-4 gap-1 p-1 rounded-xl shadow-xl text-white dlm-countdown-timer pointer-events-none" style="background: linear-gradient(135deg, rgba(133, 83, 0, 0.92), rgba(97, 59, 0, 0.95)) !important; border: 1px solid rgba(255, 255, 255, 0.28) !important; backdrop-filter: blur(8px);" data-release-time="' + relTime + '" data-book-id="' + book.id + '">' +
                        '<div class="flex flex-col items-center justify-center rounded-lg py-1 px-0.5 text-center shadow-xs" style="background: rgba(255, 255, 255, 0.18); border: 1px solid rgba(255, 255, 255, 0.15);">' +
                            '<span class="countdown-days font-mono font-extrabold text-[12px] leading-tight text-white">00</span>' +
                            '<span class="text-[7.5px] uppercase font-bold tracking-tight text-amber-100/90 leading-none">Day</span>' +
                        '</div>' +
                        '<div class="flex flex-col items-center justify-center rounded-lg py-1 px-0.5 text-center shadow-xs" style="background: rgba(255, 255, 255, 0.18); border: 1px solid rgba(255, 255, 255, 0.15);">' +
                            '<span class="countdown-hours font-mono font-extrabold text-[12px] leading-tight text-white">00</span>' +
                            '<span class="text-[7.5px] uppercase font-bold tracking-tight text-amber-100/90 leading-none">Hr</span>' +
                        '</div>' +
                        '<div class="flex flex-col items-center justify-center rounded-lg py-1 px-0.5 text-center shadow-xs" style="background: rgba(255, 255, 255, 0.18); border: 1px solid rgba(255, 255, 255, 0.15);">' +
                            '<span class="countdown-minutes font-mono font-extrabold text-[12px] leading-tight text-white">00</span>' +
                            '<span class="text-[7.5px] uppercase font-bold tracking-tight text-amber-100/90 leading-none">Min</span>' +
                        '</div>' +
                        '<div class="flex flex-col items-center justify-center rounded-lg py-1 px-0.5 text-center shadow-xs" style="background: rgba(255, 255, 255, 0.18); border: 1px solid rgba(255, 255, 255, 0.15);">' +
                            '<span class="countdown-seconds font-mono font-extrabold text-[12px] leading-tight text-white">00</span>' +
                            '<span class="text-[7.5px] uppercase font-bold tracking-tight text-amber-100/90 leading-none">Sec</span>' +
                        '</div>' +
                      '</div>'
                    : '';

                var overlayHtml = '';
                if (isFuture) {
                    overlayHtml = '<div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-1.5 p-3 text-center z-20">' +
                        '<span class="px-3 py-1.5 bg-white text-black font-extrabold text-xs rounded-xl shadow-lg uppercase tracking-wider">Coming Soon</span>' +
                        '<p class="text-white/90 text-[11px] font-medium leading-tight mt-1">Releases ' + (book.publish_formatted || book.publish_date || '') + '</p>' +
                    '</div>';
                } else {
                    overlayHtml = '<div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 p-3 z-10">' +
                        actionButton +
                    '</div>';
                }

                var progressBarHtml = (!isFuture && book.progress > 0) 
                    ? '<div class="absolute bottom-0 left-0 w-full h-1.5 bg-black/20"><div class="h-full bg-surface-amber transition-all duration-300" style="width: ' + book.progress + '%;"></div></div>' 
                    : '';

                var progressTextHtml = (!isFuture && book.progress > 0) 
                    ? '<span class="text-label-micro text-secondary font-semibold">' + book.progress + '% Read</span>' 
                    : '';

                return '<div class="group cursor-pointer animate-fade-in dlm-book-card-item" data-book-id="' + book.id + '">' +
                    '<div class="relative aspect-[3/4] mb-4 rounded-2xl overflow-hidden book-card-shadow border border-outline-variant/10">' +
                        coverMarkup +
                        upcomingBadgeHtml +
                        coverCountdownHtml +
                        overlayHtml +
                        progressBarHtml +
                    '</div>' +
                    '<div class="space-y-1">' +
                        '<div class="flex items-center justify-between">' +
                            '<span class="text-label-micro text-primary font-bold uppercase tracking-wider">' + book.category + '</span>' +
                            progressTextHtml +
                        '</div>' +
                        '<h5 class="font-bold text-on-surface leading-snug mb-1 group-hover:text-primary transition-colors line-clamp-1">' + book.title + '</h5>' +
                        '<p class="text-xs text-secondary line-clamp-1">' + book.author + '</p>' +
                    '</div>' +
                '</div>';
            }).join('');

            $grid.html(html);
            if (typeof window.initDlmCountdowns === 'function') {
                window.initDlmCountdowns();
            }

            if (libState.visibleCount >= total) {
                $loadMore.addClass('hidden');
            } else {
                $loadMore.removeClass('hidden');
                var remaining = total - libState.visibleCount;
                $loadMoreText.text('Load More Manuscripts (' + remaining + ' remaining)');
            }
        }

        // Category Filter Buttons
        $('body').on('click', '.dlm-cat-btn, .filter-btn', function() {
            $('.dlm-cat-btn, .filter-btn').removeClass('active');
            $(this).addClass('active');

            libState.category = $(this).data('category');
            libState.visibleCount = 12;
            renderLibraryGrid();
        });

        // Search Input Handler
        $('body').on('input', '#dlm-library-search, #search-input', function() {
            libState.search = $(this).val();
            libState.visibleCount = 12;
            renderLibraryGrid();
        });

        // Sort Dropdown Trigger
        $('body').on('click', '#dlm-sort-trigger, #sort-trigger', function(e) {
            e.stopPropagation();
            $('#dlm-sort-dropdown, #sort-dropdown').toggleClass('hidden');
        });

        $(document).click(function() {
            $('#dlm-sort-dropdown, #sort-dropdown').addClass('hidden');
        });

        // Sort Option Selection
        $('body').on('click', '.dlm-sort-opt, .sort-opt', function(e) {
            e.stopPropagation();
            libState.sort = $(this).data('sort');

            $('.dlm-sort-opt, .sort-opt').removeClass('font-bold text-on-surface').addClass('font-medium text-secondary').find('span').remove();
            $(this).removeClass('font-medium text-secondary').addClass('font-bold text-on-surface').append(' <span>✓</span>');

            var sortNames = {
                'recent': 'Recent',
                'title-asc': 'Title (A - Z)',
                'progress-desc': 'Progress (Highest)',
                'category': 'Category'
            };
            $('#dlm-sort-label, #current-sort-label').text(sortNames[libState.sort] || 'Recent');
            $('#dlm-sort-dropdown, #sort-dropdown').addClass('hidden');

            renderLibraryGrid();
        });

        // Load More Handler
        $('body').on('click', '#dlm-load-more-btn, #load-more-btn', function() {
            libState.visibleCount += libState.pageSize;
            renderLibraryGrid();
        });

        // Reset Filters Button
        $('body').on('click', '#dlm-reset-filters-btn, #reset-filters-btn', function() {
            libState.category = 'All';
            libState.sort = 'recent';
            libState.search = '';
            $('#dlm-library-search, #search-input').val('');

            $('.dlm-cat-btn, .filter-btn').removeClass('bg-primary text-white shadow-sm active').addClass('bg-surface-container text-secondary');
            $('.dlm-cat-btn[data-category="All"], .filter-btn[data-category="All"]').removeClass('bg-surface-container text-secondary').addClass('bg-primary text-white shadow-sm active');

            libState.visibleCount = 12;
            renderLibraryGrid();
        });

        // Card Click / Reader Modal Interactivity
        var selectedBookForModal = null;

        $('body').on('click', '.dlm-book-card-item', function(e) {
            if ($(e.target).closest('button, .dlm-btn-buy, .dlm-btn-download').length) return; // Allow button clicks directly

            var bookId = $(this).data('book-id');
            var book = allBooks.find(function(b) { return b.id == bookId; });
            if (!book) return;

            selectedBookForModal = book;

            $('#modal-cover').attr('src', book.cover || '').attr('alt', book.title);
            $('#modal-category').text(book.category);
            $('#modal-title').text(book.title);
            $('#modal-author').text(book.author);
            
            if (book.date) {
                $('#modal-published').text('Published: ' + book.date).show();
            } else {
                $('#modal-published').hide();
            }

            $('#modal-description').text(book.description || 'No synopsis available for this book.');

            var $actionBtn = $('#modal-action-btn');
            var userAccess = book.user_access || (isActive ? 'read_only' : 'locked');
            
            if (book.is_future) {
                var modalRelTime = book.publish_iso || book.publish_date || '';
                var isStillFuture = modalRelTime ? (new Date(String(modalRelTime).replace(' ', 'T')).getTime() > new Date().getTime()) : true;
                if (isStillFuture) {
                    $('#modal-countdown-timer').attr('data-release-time', modalRelTime);
                    $('#modal-release-date-badge').text(book.publish_formatted || book.publish_date || 'Upcoming');
                    $('#modal-countdown-container').removeClass('hidden');
                    window.initDlmCountdowns();
                    $actionBtn.text('Releases on ' + (book.publish_formatted || book.publish_date || 'Coming Soon')).attr('href', '#').removeClass('dlm-btn-buy').removeAttr('data-book-id').css('pointer-events', 'none').css('opacity', '0.75');
                } else {
                    $('#modal-countdown-container').addClass('hidden');
                    $actionBtn.css('pointer-events', '').css('opacity', '');
                    if (userAccess === 'read_download' || userAccess === 'read_only') {
                        $actionBtn.text('Start Reading').attr('href', book.read_url).removeClass('dlm-btn-buy').removeAttr('data-book-id');
                    } else if (book.access_type === 'purchase_only' || book.access_type === 'hybrid') {
                        $actionBtn.text('Buy Book (' + (book.price_formatted || '$' + book.price) + ')').attr('href', '#').addClass('dlm-btn-buy').attr('data-book-id', book.id);
                    } else {
                        $actionBtn.text(isLoggedIn ? 'Unlock Membership' : 'Sign Up to Read').attr('href', pricingUrl).removeClass('dlm-btn-buy').removeAttr('data-book-id');
                    }
                }
            } else {
                $('#modal-countdown-container').addClass('hidden');
                $actionBtn.css('pointer-events', '').css('opacity', '');
                if (userAccess === 'read_download' || userAccess === 'read_only') {
                    $actionBtn.text('Start Reading').attr('href', book.read_url).removeClass('dlm-btn-buy').removeAttr('data-book-id');
                } else {
                    if (book.access_type === 'purchase_only' || book.access_type === 'hybrid') {
                        $actionBtn.text('Buy Book (' + (book.price_formatted || '$' + book.price) + ')').attr('href', '#').addClass('dlm-btn-buy').attr('data-book-id', book.id);
                    } else if (isLoggedIn) {
                        $actionBtn.text('Unlock Membership').attr('href', pricingUrl).removeClass('dlm-btn-buy').removeAttr('data-book-id');
                    } else {
                        $actionBtn.text('Sign Up to Read').attr('href', pricingUrl).removeClass('dlm-btn-buy').removeAttr('data-book-id');
                    }
                }
            }

            $('#reader-modal').removeClass('hidden').addClass('flex');
        });

        // Close Modal
        $('body').on('click', '#close-modal-btn', function() {
            $('#reader-modal').addClass('hidden').removeClass('flex');
        });

        $('#reader-modal').on('click', function(e) {
            if (e.target === this) {
                $('#reader-modal').addClass('hidden').removeClass('flex');
            }
        });

        function showToast(msg) {
            var $toast = $('#toast-notif');
            var $msg = $('#toast-message');
            if (!$toast.length) return;

            $msg.text(msg);
            $toast.removeClass('translate-y-20 opacity-0').addClass('translate-y-0 opacity-100');

            setTimeout(function() {
                $toast.removeClass('translate-y-0 opacity-100').addClass('translate-y-20 opacity-0');
            }, 3000);
        }

        // Initial Grid Render
        renderLibraryGrid();
    }

    // ------------------------------------------------------------------------
    // HEADLESS WOOCOMMERCE BOOK PURCHASE & SECURE DOWNLOAD HANDLERS
    // ------------------------------------------------------------------------

    // Buy Individual Book via Headless WooCommerce
    $('body').on('click', '.dlm-btn-buy', function(e) {
        e.preventDefault();
        e.stopPropagation();

        var bookId = $(this).data('book-id');
        if (!bookId) return;

        var $btn = $(this);
        var originalText = $btn.text();
        $btn.prop('disabled', true).text('Opening Checkout...');

        var ajaxUrl = (window.dlmLibraryData && window.dlmLibraryData.ajaxUrl) || (window.dlmParams && window.dlmParams.ajaxUrl) || '/wp-admin/admin-ajax.php';
        var nonce = (window.dlmLibraryData && window.dlmLibraryData.nonce) || (window.dlmParams && window.dlmParams.nonce) || '';

        $.post(ajaxUrl, {
            action: 'dlm_wc_create_book_order',
            nonce: nonce,
            book_id: bookId
        }, function(res) {
            if (res.success && res.data && res.data.redirect) {
                window.location.href = res.data.redirect;
            } else {
                var msg = (res && res.data && res.data.message) ? res.data.message : 'Unable to proceed to checkout.';
                alert(msg);
                $btn.prop('disabled', false).text(originalText);
            }
        }).fail(function() {
            alert('Connection timeout during checkout.');
            $btn.prop('disabled', false).text(originalText);
        });
    });

    // Secure Signed Token Download for Book PDFs
    $('body').on('click', '.dlm-btn-download, #dlm-download-doc-btn', function(e) {
        e.preventDefault();
        e.stopPropagation();

        var bookId = $(this).data('book-id') || $('body').data('book-id');
        if (!bookId) return;

        var restBase = (window.dlmLibraryData && window.dlmLibraryData.restBase) || '/wp-json/dlm/v1';
        var restNonce = (window.dlmLibraryData && window.dlmLibraryData.restNonce) || '';

        var $btn = $(this);
        $btn.prop('disabled', true);

        $.ajax({
            url: restBase + '/book/' + bookId + '/download-token',
            method: 'GET',
            beforeSend: function(xhr) {
                if (restNonce) {
                    xhr.setRequestHeader('X-WP-Nonce', restNonce);
                }
            },
            success: function(res) {
                $btn.prop('disabled', false);
                if (res && res.download_url) {
                    window.location.href = res.download_url;
                } else {
                    alert('Could not generate secure download token.');
                }
            },
            error: function(xhr) {
                $btn.prop('disabled', false);
                var err = xhr.responseJSON ? xhr.responseJSON.message : 'Permission denied for download.';
                alert(err);
            }
        });
    });

    // Real-time Countdown Timer for Scheduled/Future Release Books
    window.initDlmCountdowns = function() {
        function parseReleaseTime(str) {
            if (!str) return 0;
            var s = String(str).trim();
            if (s.indexOf(' ') > 0 && s.indexOf('T') === -1) {
                s = s.replace(' ', 'T');
            }
            var parsed = Date.parse(s);
            if (!isNaN(parsed) && parsed > 0) {
                return parsed;
            }
            var d = new Date(str);
            var t = d.getTime();
            return isNaN(t) ? 0 : t;
        }

        function updateTimers() {
            var now = new Date().getTime();
            $('.dlm-countdown-timer').each(function() {
                var $timer = $(this);
                var releaseIso = $timer.attr('data-release-time') || $timer.data('release-time');
                if (!releaseIso) return;

                var targetTime = parseReleaseTime(releaseIso);
                if (!targetTime) return;

                var distance = targetTime - now;

                if (distance <= 0) {
                    $timer.find('.countdown-days').text('00');
                    $timer.find('.countdown-hours').text('00');
                    $timer.find('.countdown-minutes').text('00');
                    $timer.find('.countdown-seconds').text('00');
                    $timer.find('.countdown-digits').text('Available Now!').removeClass('text-amber-900').addClass('text-green-700 font-bold');
                    return;
                }

                var days = Math.floor(distance / (1000 * 60 * 60 * 24));
                var hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                var seconds = Math.floor((distance % (1000 * 60)) / 1000);

                var dStr = days < 10 ? '0' + days : '' + days;
                var hStr = hours < 10 ? '0' + hours : '' + hours;
                var mStr = minutes < 10 ? '0' + minutes : '' + minutes;
                var sStr = seconds < 10 ? '0' + seconds : '' + seconds;

                $timer.find('.countdown-days').text(dStr);
                $timer.find('.countdown-hours').text(hStr);
                $timer.find('.countdown-minutes').text(mStr);
                $timer.find('.countdown-seconds').text(sStr);
            });
        }

        updateTimers();
        if (!window.dlmCountdownInterval) {
            window.dlmCountdownInterval = setInterval(updateTimers, 1000);
        }
    };

    // Initialize countdowns on DOM ready
    window.initDlmCountdowns();
});
