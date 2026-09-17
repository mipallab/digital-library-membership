/* Shared Admin Javascript Functions & Interactive Features */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMicroInteractions();
    initModalSystem();
    initSidebarCollapse();
    initMediaUploaders();
    initCatalogSearch();
    initPurchasesFilter();
    initSettingsTabs();
    initDemoDataActions();
    initCharts();
    initCustomScrollbars();
    handleInitialNavigation();

    // Initialize Dashboard Revenue Growth chart with dynamic data
    if (typeof window.toggleDashboardRevenue === 'function') {
        window.toggleDashboardRevenue('monthly');
    }
});

/* 1. SPA ROUTING & NAVIGATION SYSTEM */
function initNavigation() {
    window.addEventListener('popstate', (event) => {
        let sectionName = 'dashboard';
        if (event.state && event.state.section) {
            sectionName = event.state.section;
        } else {
            const urlParams = new URLSearchParams(window.location.search);
            sectionName = urlParams.get('tab') || 'dashboard';
        }
        window.navigateSpa(sectionName, false);
    });
}

window.navigateSpa = function(sectionName, pushState = true) {
    // Hide all sections
    document.querySelectorAll('.spa-section').forEach(sec => {
        sec.classList.add('hidden');
    });

    // Show target section
    const targetSec = document.getElementById('sec-' + sectionName);
    if (targetSec) {
        targetSec.classList.remove('hidden');
    }

    // Highlight active link in sidebar and mobile nav
    document.querySelectorAll('[data-nav]').forEach(link => {
        if (link.getAttribute('data-nav') === sectionName) {
            link.classList.add('nav-active');
            link.classList.remove('text-secondary', 'hover:bg-surface-container-low/50', 'hover:text-on-surface');
        } else {
            link.classList.remove('nav-active');
            link.classList.add('text-secondary', 'hover:bg-surface-container-low/50', 'hover:text-on-surface');
        }
    });

    // Update history URL query parameters
    if (pushState) {
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set('tab', sectionName);
        window.history.pushState({ section: sectionName }, '', currentUrl.toString());
    }

    // Redraw charts if entering sales/analytics section
    if (sectionName === 'analytics') {
        initCharts();
    }
};

function handleInitialNavigation() {
    const urlParams = new URLSearchParams(window.location.search);
    const sectionName = urlParams.get('tab') || 'dashboard';
    window.navigateSpa(sectionName, false);
}

/* 2. MODAL MANAGEMENT SYSTEM & DYNAMIC CRUD POPULATION */
window.openModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
    }
};

window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
        document.body.style.overflow = ''; // Restore background scrolling
    }
};

function initModalSystem() {
    // Bind buttons with data-open-modal attribute
    document.body.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-open-modal]');
        if (trigger) {
            const modalId = trigger.getAttribute('data-open-modal');
            window.openModal(modalId);
        }

        const closeTrigger = e.target.closest('[data-close-modal]');
        if (closeTrigger) {
            const modalId = closeTrigger.getAttribute('data-close-modal') || closeTrigger.closest('.fixed').id;
            window.closeModal(modalId);
        }

        // Close on backdrop clicks
        if (e.target.classList.contains('modal-backdrop')) {
            const modalId = e.target.closest('.fixed').id;
            window.closeModal(modalId);
        }
    });

    // Handle Access Type Price input visibility on Add Book Modal
    jQuery(document).on('change', '#add-book-access-type', function() {
        const val = jQuery(this).val();
        if (val === 'purchase_only' || val === 'hybrid') {
            jQuery('#add-book-price-container').slideDown(150);
        } else {
            jQuery('#add-book-price-container').slideUp(150);
        }
    });

    // Handle Access Type Price input visibility on Edit Book Modal
    jQuery(document).on('change', '#edit-book-access-type', function() {
        const val = jQuery(this).val();
        if (val === 'purchase_only' || val === 'hybrid') {
            jQuery('#edit-book-price-container').slideDown(150);
        } else {
            jQuery('#edit-book-price-container').slideUp(150);
        }
    });

    // Populate Edit Book Modal from Row attributes
    jQuery(document).on('click', '.btn-edit-book', function() {
        const tr = jQuery(this).closest('tr');
        const id = tr.attr('data-id');
        const title = tr.attr('data-title');
        const author = tr.attr('data-author');
        const description = tr.attr('data-description');
        const cover = tr.attr('data-cover');
        const status = tr.attr('data-status');
        const category = tr.attr('data-category');
        const tags = tr.attr('data-tags');
        const accessType = tr.attr('data-access-type') || 'subscription_only';
        const price = tr.attr('data-price') || '0.00';
        const publishDate = tr.attr('data-publish-date') || '';
        const isFeatured = tr.attr('data-is-featured') === '1';
        const featuredTitle = tr.attr('data-featured-title') || '';
        const featuredDesc = tr.attr('data-featured-description') || '';
        const featuredBannerId = tr.attr('data-featured-banner-id') || '0';
        const featuredBannerUrl = tr.attr('data-featured-banner-url') || '';
        const featuredBtn1 = tr.attr('data-featured-btn1') || '';
        const featuredBtn2 = tr.attr('data-featured-btn2') || '';
        const featuredOrder = tr.attr('data-featured-order') || '0';
        const allowPreview = tr.attr('data-allow-preview') === '1';

        jQuery('#edit-book-id').val(id);
        jQuery('#edit-book-title').val(title);
        jQuery('#edit-book-author').val(author);
        jQuery('#edit-book-description').val(description);
        jQuery('#edit-book-cover-input').val(cover);
        jQuery('#edit-book-status').val(status);
        jQuery('#edit-book-category').val(category);
        jQuery('#edit-book-tags').val(tags);
        jQuery('#edit-book-access-type').val(accessType);
        jQuery('#edit-book-price').val(price);
        jQuery('#edit-book-publish-date').val(publishDate);
        jQuery('#edit-book-allow-preview').prop('checked', allowPreview);

        // Featured book fields
        jQuery('#edit-book-is-featured').prop('checked', isFeatured);
        jQuery('#edit-book-featured-title').val(featuredTitle);
        jQuery('#edit-book-featured-desc').val(featuredDesc);
        jQuery('#edit-book-featured-desc').closest('.space-y-1').find('.char-count-num').text(featuredDesc.length);
        jQuery('#edit-book-banner-input').val(featuredBannerUrl);
        jQuery('#edit-book-banner-id').val(featuredBannerId);
        jQuery('#edit-book-btn1').val(featuredBtn1);
        jQuery('#edit-book-btn2').val(featuredBtn2);
        jQuery('#edit-book-featured-order').val(featuredOrder);

        if (isFeatured) {
            jQuery('#edit-featured-fields').removeClass('hidden');
        } else {
            jQuery('#edit-featured-fields').addClass('hidden');
        }

        if (featuredBannerUrl) {
            jQuery('#edit-banner-preview').attr('src', featuredBannerUrl).removeClass('hidden');
            jQuery('#edit-banner-placeholder').addClass('hidden');
            jQuery('#edit-book-clear-banner-btn').removeClass('hidden');
        } else {
            jQuery('#edit-banner-preview').addClass('hidden');
            jQuery('#edit-banner-placeholder').removeClass('hidden');
            jQuery('#edit-book-clear-banner-btn').addClass('hidden');
        }

        if (accessType === 'purchase_only' || accessType === 'hybrid') {
            jQuery('#edit-book-price-container').show();
        } else {
            jQuery('#edit-book-price-container').hide();
        }

        const fileName = tr.attr('data-file-name') || '';
        const hasFile = tr.attr('data-has-file') === '1' || !!fileName;

        // Reset flags & file input
        jQuery('#edit-book-remove-pdf-flag').val('0');
        jQuery('#edit-book-remove-cover-flag').val('0');
        jQuery('#edit-book-file-input').val('');
        jQuery('#edit-book-file-input').closest('.relative').find('.select-file-label').text('Click or Drop new PDF to update / replace');
        jQuery('#edit-book-file-input').closest('.relative').find('.fa-cloud-arrow-up').removeClass('text-primary/95').addClass('text-secondary/40');

        // PDF Status
        if (hasFile || fileName) {
            jQuery('#edit-current-pdf-box').removeClass('hidden');
            jQuery('#edit-pdf-removed-alert').addClass('hidden');
            jQuery('#edit-book-current-file-name').text(fileName || 'Protected document on server');
            jQuery('#edit-pdf-status-badge').removeClass('hidden').html('<i class="fa-solid fa-circle-check"></i> File Attached');
        } else {
            jQuery('#edit-current-pdf-box').addClass('hidden');
            jQuery('#edit-pdf-removed-alert').addClass('hidden');
            jQuery('#edit-pdf-status-badge').removeClass('hidden').html('<i class="fa-solid fa-circle-exclamation text-amber-500"></i> No PDF File');
        }

        // Cover Status
        if (cover) {
            jQuery('#edit-cover-preview').attr('src', cover).removeClass('hidden');
            jQuery('#edit-cover-placeholder').addClass('hidden');
            jQuery('#edit-book-remove-cover-btn').removeClass('hidden');
            jQuery('#edit-cover-status-badge').text('Cover Attached');
        } else {
            jQuery('#edit-cover-preview').addClass('hidden');
            jQuery('#edit-cover-placeholder').removeClass('hidden');
            jQuery('#edit-book-remove-cover-btn').addClass('hidden');
            jQuery('#edit-cover-status-badge').text('No Cover');
        }

        window.openModal('edit-book-modal');
    });

    // Populate Delete Book Modal
    jQuery(document).on('click', '.btn-delete-book', function() {
        const tr = jQuery(this).closest('tr');
        const id = tr.attr('data-id');
        const title = tr.attr('data-title');

        jQuery('#delete-book-id').val(id);
        jQuery('#delete-book-title-display').text(title);

        window.openModal('delete-book-modal');
    });

    // Populate Edit Transaction Modal
    jQuery(document).on('click', '.btn-edit-tx', function() {
        const tr = jQuery(this).closest('tr');
        const id = tr.attr('data-id');
        const username = tr.attr('data-username') || 'Deleted User';
        const useremail = tr.attr('data-useremail') || '—';
        const subId = tr.attr('data-sub-id');
        const txId = tr.attr('data-tx-id');
        const provider = tr.attr('data-provider');
        const amount = tr.attr('data-amount');
        const currency = tr.attr('data-currency');
        const status = tr.attr('data-status');

        jQuery('#edit-tx-db-id').val(id);
        jQuery('#edit-tx-user-display').val(username + ' (' + useremail + ')');
        jQuery('#edit-tx-sub-display').val(subId);
        jQuery('#edit-tx-ref-display').val(txId);
        jQuery('#edit-tx-provider-display').val(provider.toUpperCase());
        jQuery('#edit-tx-amount-display').val(parseFloat(amount).toFixed(2));
        jQuery('#edit-tx-currency-display').val(currency.toUpperCase());
        jQuery('#edit-tx-status').val(status);

        window.openModal('edit-transaction-modal');
    });

    // Populate Send Email Modal
    jQuery(document).on('click', '.btn-send-email', function() {
        const tr = jQuery(this).closest('tr');
        const email = tr.attr('data-email');
        const name = tr.attr('data-name');

        jQuery('#send-email-recipient-input').val(email);
        jQuery('#send-email-recipient-display').val(name + ' <' + email + '>');

        window.openModal('send-email-modal');
    });

    // Populate Edit Member (Override) Modal
    jQuery(document).on('click', '.btn-edit-member', function() {
        const tr = jQuery(this).closest('tr');
        const name = tr.attr('data-name');
        const email = tr.attr('data-email');
        const status = tr.attr('data-status');
        const tier = tr.attr('data-tier') || 'monthly';
        const expires = tr.attr('data-expires') || '';

        jQuery('#edit-member-name').val(name);
        jQuery('#edit-member-email').val(email);
        jQuery('#edit-member-email-hidden').val(email);
        jQuery('#edit-member-override-status').val(status === 'active' ? 'active' : 'disabled');
        jQuery('#edit-member-plan-interval').val(tier);
        jQuery('#edit-member-expires-at').val(expires);

        if (status === 'active') {
            jQuery('.edit-override-active-fields').show();
        } else {
            jQuery('.edit-override-active-fields').hide();
        }

        window.openModal('edit-member-modal');
    });

    jQuery(document).on('change', '#edit-member-override-status', function() {
        if (jQuery(this).val() === 'active') {
            jQuery('.edit-override-active-fields').show();
        } else {
            jQuery('.edit-override-active-fields').hide();
        }
    });

    // Populate Edit Package Modal
    jQuery(document).on('click', '.btn-edit-package', function() {
        const card = jQuery(this).closest('[data-package-id]');
        const id = card.attr('data-package-id');
        const name = card.attr('data-name') || '';
        const badge = card.attr('data-badge') || '';
        const desc = card.attr('data-description') || '';
        const interval = card.attr('data-interval') || 'monthly';
        const price = card.attr('data-price') || '0.00';
        const status = card.attr('data-status') || 'active';
        const features = card.attr('data-features') || '';
        const stripePrice = card.attr('data-stripe-price') || '';
        const paypalPlan = card.attr('data-paypal-plan') || '';
        const wcProduct = card.attr('data-wc-product') || '0';

        jQuery('#edit-package-id').val(id);
        jQuery('#edit-package-name').val(name);
        jQuery('#edit-package-badge').val(badge);
        jQuery('#edit-package-description').val(desc);
        jQuery('#edit-package-interval').val(interval);
        jQuery('#edit-package-price').val(parseFloat(price).toFixed(2));
        jQuery('#edit-package-status').val(status);
        jQuery('#edit-package-features').val(features);
        jQuery('#edit-package-stripe-price').val(stripePrice);
        jQuery('#edit-package-paypal-plan').val(paypalPlan);
        jQuery('#edit-package-wc-product').val(wcProduct);

        window.openModal('edit-package-modal');
    });

    // Populate Delete Package Modal
    jQuery(document).on('click', '.btn-delete-package', function() {
        const card = jQuery(this).closest('[data-package-id]');
        const id = card.attr('data-package-id');
        const name = card.attr('data-name') || id;
        const subscribers = parseInt(card.attr('data-subscribers') || '0', 10);

        jQuery('#delete-package-id').val(id);
        jQuery('#delete-package-name-display').text(name);
        jQuery('#delete-package-subscribers-count').text(subscribers);

        if (subscribers > 0) {
            jQuery('#delete-package-subscribers-warning').removeClass('hidden');
        } else {
            jQuery('#delete-package-subscribers-warning').addClass('hidden');
        }

        window.openModal('delete-package-modal');
    });

    // Populate Delete Member Modal
    jQuery(document).on('click', '.btn-delete-member', function() {
        const tr = jQuery(this).closest('tr');
        const dbId = tr.attr('data-db-id');
        const userId = tr.attr('data-user-id');
        const name = tr.attr('data-name');
        const status = tr.attr('data-status');

        if (status === 'active') {
            window.showAlertModal('Deletion Blocked', 'This subscriber profile is currently active. Please edit this member and set their status to inactive first before deleting.', 'error');
            return;
        }

        jQuery('#delete-member-db-id').val(dbId);
        jQuery('#delete-member-user-id').val(userId);
        jQuery('#delete-member-name-display').text(name);

        window.openModal('delete-member-modal');
    });
}

/* 3. WORDPRESS MEDIA UPLOADER FOR COVERS & FEATURED BANNERS */
function initMediaUploaders() {
    initWPBooksMediaUploader('add-book-select-cover-btn', 'add-book-cover-input', 'add-cover-preview', 'add-cover-placeholder');
    initWPBooksMediaUploader('edit-book-select-cover-btn', 'edit-book-cover-input', 'edit-cover-preview', 'edit-cover-placeholder');

    // Featured Banners Media Uploaders
    initWPBannerMediaUploader('add-book-select-banner-btn', 'add-book-banner-input', 'add-book-banner-id', 'add-banner-preview', 'add-banner-placeholder', 'add-book-clear-banner-btn');
    initWPBannerMediaUploader('edit-book-select-banner-btn', 'edit-book-banner-input', 'edit-book-banner-id', 'edit-banner-preview', 'edit-banner-placeholder', 'edit-book-clear-banner-btn');

    // Featured toggle checkbox change listener
    jQuery(document).on('change', '.dlm-featured-toggle', function() {
        const targetSelector = jQuery(this).data('target');
        if (jQuery(this).is(':checked')) {
            jQuery(targetSelector).removeClass('hidden').hide().slideDown(200);
        } else {
            jQuery(targetSelector).slideUp(200, function() {
                jQuery(this).addClass('hidden');
            });
        }
    });

    // Live character counter for featured description
    jQuery(document).on('input', '.dlm-char-counter', function() {
        const len = jQuery(this).val().length;
        jQuery(this).closest('.space-y-1').find('.char-count-num').text(len);
    });

    // Clear banner buttons
    jQuery(document).on('click', '#add-book-clear-banner-btn', function() {
        jQuery('#add-book-banner-input').val('');
        jQuery('#add-book-banner-id').val('0');
        jQuery('#add-banner-preview').attr('src', '').addClass('hidden');
        jQuery('#add-banner-placeholder').removeClass('hidden');
        jQuery(this).addClass('hidden');
    });

    jQuery(document).on('click', '#edit-book-clear-banner-btn', function() {
        jQuery('#edit-book-banner-input').val('');
        jQuery('#edit-book-banner-id').val('0');
        jQuery('#edit-banner-preview').attr('src', '').addClass('hidden');
        jQuery('#edit-banner-placeholder').removeClass('hidden');
        jQuery(this).addClass('hidden');
    });

    // Remove Cover handler in Edit modal
    jQuery(document).on('click', '#edit-book-remove-cover-btn', function(e) {
        e.preventDefault();
        jQuery('#edit-book-cover-input').val('');
        jQuery('#edit-cover-preview').addClass('hidden').attr('src', '');
        jQuery('#edit-cover-placeholder').removeClass('hidden');
        jQuery('#edit-book-remove-cover-flag').val('1');
        jQuery(this).addClass('hidden');
        jQuery('#edit-cover-status-badge').text('Cover Removed (Save to apply)');
    });

    // Remove PDF handler in Edit modal
    jQuery(document).on('click', '#edit-book-remove-pdf-btn', function(e) {
        e.preventDefault();
        jQuery('#edit-book-remove-pdf-flag').val('1');
        jQuery('#edit-current-pdf-box').addClass('hidden');
        jQuery('#edit-pdf-removed-alert').removeClass('hidden');
        jQuery('#edit-pdf-status-badge').html('<i class="fa-solid fa-triangle-exclamation text-amber-500"></i> Removal Queued');
    });

    // Undo Remove PDF handler in Edit modal
    jQuery(document).on('click', '#edit-book-undo-remove-pdf-btn', function(e) {
        e.preventDefault();
        jQuery('#edit-book-remove-pdf-flag').val('0');
        jQuery('#edit-current-pdf-box').removeClass('hidden');
        jQuery('#edit-pdf-removed-alert').addClass('hidden');
        jQuery('#edit-pdf-status-badge').html('<i class="fa-solid fa-circle-check"></i> File Attached');
    });

    // Register drag & drop file upload format checks
    jQuery(document).on('change', '.dlm-file-input', function(e) {
        const file = e.target.files[0];
        const $container = jQuery(this).closest('.relative');
        const $label = $container.find('.select-file-label');
        const $icon = $container.find('.fa-file-pdf, .fa-cloud-arrow-up');
        
        // Remove any existing error messages
        $container.parent().find('.dlm-file-error').remove();

        if (!file) {
            $label.text(jQuery(this).attr('required') ? 'Drag & Drop or Click to upload book' : 'Click or Drop new PDF to update / replace');
            $icon.removeClass('text-primary/95').addClass('text-secondary/40');
            return;
        }

        const ext = file.name.split('.').pop().toLowerCase();
        if (ext !== 'pdf') {
            e.target.value = '';
            $label.text(jQuery(this).attr('required') ? 'Drag & Drop or Click to upload book' : 'Click or Drop new PDF to update / replace');
            $icon.removeClass('text-primary/95').addClass('text-secondary/40');
            
            // Add inline error message
            $container.after('<p class="dlm-file-error text-error text-xs font-bold mt-2">Only PDF format is allowed for book uploads.</p>');
            return;
        }

        // Success! Display selected file size
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        $label.html(`<span class="text-primary font-bold">Selected:</span> ${file.name} (${sizeMB} MB)`);
        $icon.removeClass('text-secondary/40').addClass('text-primary/95');

        if (this.id === 'edit-book-file-input') {
            jQuery('#edit-book-remove-pdf-flag').val('0');
            jQuery('#edit-pdf-status-badge').html('<i class="fa-solid fa-arrow-up-from-bracket text-primary"></i> New File Selected');
        }
    });
}

function initWPBooksMediaUploader(btnId, inputId, previewId, placeholderId) {
    var mediaUploader;
    jQuery(document).on('click', '#' + btnId, function(e) {
        e.preventDefault();
        if (mediaUploader) {
            mediaUploader.open();
            return;
        }
        mediaUploader = wp.media({
            title: 'Choose Cover Image',
            button: { text: 'Use Image' },
            multiple: false
        });
        mediaUploader.on('select', function() {
            var attachment = mediaUploader.state().get('selection').first().toJSON();
            jQuery('#' + inputId).val(attachment.url);
            jQuery('#' + previewId).attr('src', attachment.url).removeClass('hidden');
            jQuery('#' + placeholderId).addClass('hidden');
            if (inputId === 'edit-book-cover-input') {
                jQuery('#edit-book-remove-cover-flag').val('0');
                jQuery('#edit-book-remove-cover-btn').removeClass('hidden');
                jQuery('#edit-cover-status-badge').text('New Cover Selected');
            }
        });
        mediaUploader.open();
    });
}

function initWPBannerMediaUploader(btnId, inputId, idInputId, previewId, placeholderId, clearBtnId) {
    var bannerUploader;
    jQuery(document).on('click', '#' + btnId, function(e) {
        e.preventDefault();
        if (bannerUploader) {
            bannerUploader.open();
            return;
        }
        bannerUploader = wp.media({
            title: 'Choose Featured Banner Image (1600x600 px recommended)',
            button: { text: 'Use Banner Image' },
            multiple: false
        });
        bannerUploader.on('select', function() {
            var attachment = bannerUploader.state().get('selection').first().toJSON();
            jQuery('#' + inputId).val(attachment.url);
            if (idInputId) {
                jQuery('#' + idInputId).val(attachment.id || 0);
            }
            jQuery('#' + previewId).attr('src', attachment.url).removeClass('hidden');
            jQuery('#' + placeholderId).addClass('hidden');
            if (clearBtnId) {
                jQuery('#' + clearBtnId).removeClass('hidden');
            }
        });
        bannerUploader.open();
    });
}

/* 4. SETTINGS SUB-TAB SWITCHING */
function initSettingsTabs() {
    window.toggleRecaptchaFields = function(statusVal) {
        const isEnabled = (statusVal === 'yes' || statusVal === true || statusVal === '1');
        const fields = document.getElementById('dlm-recaptcha-settings-fields');
        if (fields) {
            if (isEnabled) {
                fields.classList.remove('opacity-50');
            } else {
                fields.classList.add('opacity-50');
            }
        }
    };

    window.switchSettingsTab = function(tabName) {
        // Toggle tab highlights
        const tabIds = ['general', 'stripe', 'paypal', 'woocommerce', 'social', 'security', 'demo', 'styling'];
        tabIds.forEach(id => {
            const btn = document.getElementById('tab-settings-' + id);
            const panel = document.getElementById('panel-settings-' + id);
            if (btn && panel) {
                if (id === tabName) {
                    btn.className = "w-full text-left px-5 py-3 rounded-xl font-bold text-sm bg-primary/10 text-primary transition-all flex items-center gap-3";
                    panel.classList.remove('hidden');
                } else {
                    btn.className = "w-full text-left px-5 py-3 rounded-xl font-bold text-sm text-secondary hover:bg-surface-container-low transition-all flex items-center gap-3";
                    panel.classList.add('hidden');
                }
            }
        });
    };
}

/* 5. SIDEBAR COLLAPSE TOGGLER */
function initSidebarCollapse() {
    const toggleBtn = document.getElementById('sidebar-toggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('sidebar-collapsed');
        });
    }
}

/* 6. INTERACTIVE MICRO-INTERACTIONS */
function initMicroInteractions() {
    document.querySelectorAll('.bento-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const icon = card.querySelector('.fa-solid, .fa-regular, .fa-brands, .fa');
            if (icon) {
                icon.style.transform = 'scale(1.2) rotate(-5deg)';
                icon.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
            }
        });
        card.addEventListener('mouseleave', () => {
            const icon = card.querySelector('.fa-solid, .fa-regular, .fa-brands, .fa');
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
        });
    });
}

/* 7. DYNAMIC LIVE CHARTS (ChartJS) */
function compileRevenueChartData(mode) {
    const rawTxs = window.dlmAnalyticsData.transactions || [];
    let labels = [];
    let data = [];

    if (mode === 'weekly') {
        const daysToCompute = 7;
        const now = new Date();
        for (let i = daysToCompute - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
            labels.push(weekday);
            
            const sum = rawTxs.reduce((acc, tx) => {
                const txDate = new Date(tx.created_at);
                if (txDate.toDateString() === d.toDateString()) {
                    return acc + parseFloat(tx.amount);
                }
                return acc;
            }, 0);
            data.push(sum);
        }
    } else {
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setMonth(now.getMonth() - i);
            const monthLabel = d.toLocaleDateString(undefined, { month: 'short' });
            labels.push(monthLabel);

            const sum = rawTxs.reduce((acc, tx) => {
                const txDate = new Date(tx.created_at);
                if (txDate.getMonth() === d.getMonth() && txDate.getFullYear() === d.getFullYear()) {
                    return acc + parseFloat(tx.amount);
                }
                return acc;
            }, 0);
            data.push(sum);
        }
    }
    return { labels, data };
}

function initCharts() {
    if (typeof Chart === 'undefined') return;

    if (window.myRevenueChart) {
        window.myRevenueChart.destroy();
        window.myRevenueChart = null;
    }
    if (window.myMembershipChart) {
        window.myMembershipChart.destroy();
        window.myMembershipChart = null;
    }

    const canvasRevenue = document.getElementById('revenueChart');
    if (canvasRevenue && window.dlmAnalyticsData) {
        const ctxRevenue = canvasRevenue.getContext('2d');
        const gradient = ctxRevenue.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(133, 83, 0, 0.2)');
        gradient.addColorStop(1, 'rgba(133, 83, 0, 0)');

        const compiled = compileRevenueChartData('weekly');

        window.myRevenueChart = new Chart(ctxRevenue, {
            type: 'line',
            data: {
                labels: compiled.labels,
                datasets: [{
                    label: 'Revenue Performance',
                    data: compiled.data,
                    borderColor: '#855300',
                    borderWidth: 3,
                    backgroundColor: gradient,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#855300',
                    pointBorderColor: '#FFF',
                    pointBorderWidth: 2,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1A1A1A',
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return 'Revenue: ' + context.parsed.y.toLocaleString() + ' ' + window.dlmAnalyticsData.currency;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.03)' }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    const canvasMember = document.getElementById('membershipChart');
    if (canvasMember && window.dlmAnalyticsData) {
        const ctxMember = canvasMember.getContext('2d');
        const activeSubscribers = parseInt(window.dlmAnalyticsData.activeSubscribers) || 0;
        const totalSubscribers = parseInt(window.dlmAnalyticsData.totalSubscribers) || 0;
        const inactiveSubscribers = Math.max(0, totalSubscribers - activeSubscribers);
        
        window.myMembershipChart = new Chart(ctxMember, {
            type: 'doughnut',
            data: {
                labels: ['Active Subscribers', 'Inactive / Lapsed'],
                datasets: [{
                    data: (activeSubscribers === 0 && inactiveSubscribers === 0) ? [0, 0.0001] : [activeSubscribers, inactiveSubscribers],
                    backgroundColor: ['#855300', '#CAC4D0'],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: '85%',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
}

/* Revenue Performance Toggle (Weekly / Monthly) on Analytics Page */
window.toggleAnalyticsRevenue = function(mode) {
    if (!window.myRevenueChart || !window.dlmAnalyticsData) return;

    const btnWeekly = document.getElementById('btn-analytics-weekly');
    const btnMonthly = document.getElementById('btn-analytics-monthly');

    const compiled = compileRevenueChartData(mode);

    if (mode === 'weekly') {
        btnWeekly.className = "px-4 py-1.5 text-xs font-bold rounded-md bg-white shadow-sm text-primary transition-all";
        btnMonthly.className = "px-4 py-1.5 text-xs font-bold rounded-md text-secondary hover:text-on-surface transition-all";
    } else {
        btnMonthly.className = "px-4 py-1.5 text-xs font-bold rounded-md bg-white shadow-sm text-primary transition-all";
        btnWeekly.className = "px-4 py-1.5 text-xs font-bold rounded-md text-secondary hover:text-on-surface transition-all";
    }

    window.myRevenueChart.data.labels = compiled.labels;
    window.myRevenueChart.data.datasets[0].data = compiled.data;
    window.myRevenueChart.update();
};

/* SVG Chart Overview Revenue growth Toggler */
window.toggleDashboardRevenue = function(mode) {
    const btnMonthly = document.getElementById('btn-rev-monthly');
    const btnYearly = document.getElementById('btn-rev-yearly');
    const pathFill = document.getElementById('rev-path-fill');
    const pathStroke = document.getElementById('rev-path-stroke');
    const xLabels = document.getElementById('rev-x-labels');
    const circles = document.getElementById('rev-circles');

    if (!btnMonthly || !btnYearly || !pathFill || !pathStroke || !xLabels) return;

    // Toggle button active styling
    if (mode === 'monthly') {
        btnMonthly.className = "px-4 py-1.5 text-[11px] font-bold uppercase rounded-lg bg-white text-primary shadow-sm transition-all";
        btnYearly.className = "px-4 py-1.5 text-[11px] font-bold uppercase rounded-lg text-secondary hover:text-on-surface transition-all";
    } else {
        btnYearly.className = "px-4 py-1.5 text-[11px] font-bold uppercase rounded-lg bg-white text-primary shadow-sm transition-all";
        btnMonthly.className = "px-4 py-1.5 text-[11px] font-bold uppercase rounded-lg text-secondary hover:text-on-surface transition-all";
    }

    // Get dynamic transactions
    const rawTxs = window.dlmAnalyticsData ? (window.dlmAnalyticsData.transactions || []) : [];
    let labels = [];
    let data = [];

    if (mode === 'monthly') {
        const now = new Date();
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setMonth(now.getMonth() - i);
            const monthLabel = d.toLocaleDateString(undefined, { month: 'short' });
            labels.push(monthLabel);

            const sum = rawTxs.reduce((acc, tx) => {
                const txDate = new Date(tx.created_at);
                if (txDate.getMonth() === d.getMonth() && txDate.getFullYear() === d.getFullYear()) {
                    return acc + parseFloat(tx.amount);
                }
                return acc;
            }, 0);
            data.push(sum);
        }
    } else {
        const now = new Date();
        const currentYear = now.getFullYear();
        for (let i = 3; i >= 0; i--) {
            const year = currentYear - i;
            labels.push(year.toString());

            const sum = rawTxs.reduce((acc, tx) => {
                const txDate = new Date(tx.created_at);
                if (txDate.getFullYear() === year) {
                    return acc + parseFloat(tx.amount);
                }
                return acc;
            }, 0);
            data.push(sum);
        }
    }

    const N = data.length;
    if (N === 0) {
        pathFill.setAttribute('d', 'M 0 180 L 800 180 L 800 200 L 0 200 Z');
        pathStroke.setAttribute('d', 'M 0 180 L 800 180');
        xLabels.innerHTML = '';
        if (circles) circles.innerHTML = '';
        return;
    }

    const maxVal = Math.max(...data, 0);
    const scaleMax = maxVal > 0 ? maxVal : 100;

    const points = [];
    for (let i = 0; i < N; i++) {
        const x = N > 1 ? i * (800 / (N - 1)) : 0;
        const y = 180 - (data[i] / scaleMax) * 160;
        points.push({ x, y, value: data[i], label: labels[i] });
    }

    // Build cubic bezier path for smooth horizontal tension curves
    let pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < N - 1; i++) {
        const p0 = points[i];
        const p1 = points[i+1];
        const cpX1 = p0.x + (p1.x - p0.x) / 3;
        const cpY1 = p0.y;
        const cpX2 = p0.x + 2 * (p1.x - p0.x) / 3;
        const cpY2 = p1.y;
        pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }

    const fillD = `${pathD} L 800 200 L 0 200 Z`;

    pathFill.setAttribute('d', fillD);
    pathStroke.setAttribute('d', pathD);

    xLabels.innerHTML = labels.map(label => `<span>${label}</span>`).join('');

    if (circles) {
        const currencySymbol = (window.dlmAnalyticsData && window.dlmAnalyticsData.currency) || 'USD';
        let circlesHTML = '';
        points.forEach(p => {
            circlesHTML += `
                <circle class="hover:scale-125 transition-transform cursor-pointer" 
                        cx="${p.x}" cy="${p.y}" 
                        fill="#855300" r="5" stroke="#ffffff" stroke-width="2">
                    <title>${p.label}: ${p.value.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${currencySymbol}</title>
                </circle>
            `;
        });
        circles.innerHTML = circlesHTML;
    }
};

/* 8. CATALOG REAL-TIME FILTERING */
function initCatalogSearch() {
    const searchInput = document.getElementById('books-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const rows = document.querySelectorAll('#books-table tbody tr');

            rows.forEach(row => {
                const title = (row.getAttribute('data-title') || '').toLowerCase();
                const author = (row.getAttribute('data-author') || '').toLowerCase();
                
                if (title.includes(query) || author.includes(query)) {
                    row.classList.remove('hidden');
                } else {
                    row.classList.add('hidden');
                }
            });
        });
    }
}

/* 8B. PURCHASES REAL-TIME FILTERING */
function initPurchasesFilter() {
    const searchInput = document.getElementById('purchases-search-input');
    const accessFilter = document.getElementById('purchases-filter-access');
    const statusFilter = document.getElementById('purchases-filter-status');

    function applyPurchasesFilters() {
        const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
        const access = (accessFilter ? accessFilter.value : 'all');
        const status = (statusFilter ? statusFilter.value : 'all');

        const rows = document.querySelectorAll('#purchases-table tbody tr.purchase-row');
        rows.forEach(row => {
            const buyer = (row.getAttribute('data-buyer') || '').toLowerCase();
            const bookTitle = (row.getAttribute('data-book-title') || '').toLowerCase();
            const rowAccess = row.getAttribute('data-access-type') || 'subscription_only';
            const rowStatus = row.getAttribute('data-status') || '';

            const matchesQuery = !query || buyer.includes(query) || bookTitle.includes(query);
            const matchesAccess = (access === 'all') || (rowAccess === access);
            const matchesStatus = (status === 'all') || (rowStatus === status);

            if (matchesQuery && matchesAccess && matchesStatus) {
                row.classList.remove('hidden');
            } else {
                row.classList.add('hidden');
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', applyPurchasesFilters);
    }
    if (accessFilter) {
        accessFilter.addEventListener('change', applyPurchasesFilters);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', applyPurchasesFilters);
    }
}

function initCustomScrollbars() {
    jQuery(document).on('mouseenter', '.dlm-hover-scrollbar', function() {
        jQuery(this).addClass('firefox-hover');
    }).on('mouseleave', '.dlm-hover-scrollbar', function() {
        jQuery(this).removeClass('firefox-hover');
    });
}

/* Helper: Retrieve Admin AJAX Configuration & Nonce */
function getDLMAdminAjaxConfig() {
    const ajaxUrl = (window.dlmAdminParams && window.dlmAdminParams.ajaxUrl) ||
                    window.ajaxurl ||
                    (window.dlmLibraryData && window.dlmLibraryData.ajaxUrl) ||
                    'admin-ajax.php';

    const nonce = (window.dlmAdminParams && window.dlmAdminParams.nonce) ||
                  (window.dlmLibraryData && window.dlmLibraryData.nonce) ||
                  jQuery('input[name="dlm_nonce"]').val() ||
                  jQuery('#dlm_public_nonce').val() ||
                  jQuery('input[name="_wpnonce"]').val() ||
                  '';

    return { ajaxUrl: ajaxUrl, nonce: nonce };
}

/* Helper: Extract Honest Error Message from AJAX Failure */
function parseDLMAjaxError(jqXHR, textStatus, errorThrown, defaultMessage) {
    if (jqXHR.status === 403) {
        return 'Security verification failed (HTTP 403 / Invalid Nonce). Please refresh the page and try again.';
    }
    if (jqXHR.status === 404) {
        return 'Server endpoint not found (HTTP 404). Admin AJAX handler is unavailable.';
    }
    if (jqXHR.status === 500) {
        return 'Internal Server Error (HTTP 500). Please check your server PHP error logs.';
    }
    if (jqXHR.status === 502 || jqXHR.status === 504) {
        return 'Gateway / Proxy Timeout (HTTP ' + jqXHR.status + '). Server took too long to complete the request.';
    }
    if (textStatus === 'timeout') {
        return 'Connection Timeout: The server did not respond within the expected timeframe.';
    }
    if (textStatus === 'parsererror') {
        return 'Invalid response format from server (JSON parse error). Check for unexpected PHP output or warnings.';
    }
    if (jqXHR.responseJSON && jqXHR.responseJSON.data && jqXHR.responseJSON.data.message) {
        return jqXHR.responseJSON.data.message;
    }
    if (jqXHR.responseText && jqXHR.responseText.length < 200 && !jqXHR.responseText.includes('<html')) {
        return jqXHR.responseText;
    }
    return defaultMessage || (errorThrown ? 'Error: ' + errorThrown : 'Failed to connect to server. Please try again.');
}

/* 12. DEMO DATA IMPORT & REMOVAL ACTIONS (Chunked & Reliable Pipeline) */
function initDemoDataActions() {
    // 12A. CHUNKED IMPORT PIPELINE
    jQuery(document).on('click', '#dlm-btn-import-demo', function(e) {
        e.preventDefault();
        const $btn = jQuery(this);
        const originalHtml = $btn.html();
        const config = getDLMAdminAjaxConfig();

        const importSteps = [
            { step: 'init', label: 'Preparing schema & categories (Step 1/5)...' },
            { step: 'books', label: 'Importing books & products (Step 2/5)...' },
            { step: 'users', label: 'Creating demo members (Step 3/5)...' },
            { step: 'orders', label: 'Creating orders & transactions (Step 4/5)...' },
            { step: 'finalize', label: 'Finalizing demo data (Step 5/5)...' }
        ];

        function runImportStep(stepIndex) {
            if (stepIndex >= importSteps.length) {
                // Completed all steps successfully
                return;
            }

            const current = importSteps[stepIndex];
            $btn.prop('disabled', true).html('<i class="fa-solid fa-circle-notch fa-spin"></i> ' + current.label);

            jQuery.ajax({
                url: config.ajaxUrl,
                type: 'POST',
                dataType: 'json',
                data: {
                    action: 'dlm_import_demo_data',
                    step: current.step,
                    nonce: config.nonce
                },
                success: function(res) {
                    if (res && res.success) {
                        if (stepIndex === importSteps.length - 1) {
                            // Final step completed
                            const successMsg = (res.data && res.data.message) || 'Demo data imported successfully!';
                            window.showAlertModal('Demo Data Imported', successMsg, 'success');
                            setTimeout(function() {
                                window.location.reload();
                            }, 1500);
                        } else {
                            // Proceed to next chunked step
                            runImportStep(stepIndex + 1);
                        }
                    } else {
                        const errMsg = (res && res.data && res.data.message) ? res.data.message : 'Unknown error occurred.';
                        const detailMsg = 'Import failed at Step ' + (stepIndex + 1) + ' of ' + importSteps.length + ' (' + current.step + '): ' + errMsg + '\n\nNote: Partial demo data may have been created. You can retry the import or click "Remove Demo Data" to safely reset.';
                        window.showAlertModal('Import Incomplete', detailMsg, 'error');
                        $btn.prop('disabled', false).html(originalHtml);
                    }
                },
                error: function(jqXHR, textStatus, errorThrown) {
                    const parsedError = parseDLMAjaxError(jqXHR, textStatus, errorThrown, 'Request failed on server.');
                    const detailMsg = 'Import failed at Step ' + (stepIndex + 1) + ' of ' + importSteps.length + ' (' + current.step + '): ' + parsedError + '\n\nNote: Partial demo data may have been created. You can retry the import or click "Remove Demo Data" to safely reset.';
                    window.showAlertModal('Import Failed', detailMsg, 'error');
                    $btn.prop('disabled', false).html(originalHtml);
                }
            });
        }

        runImportStep(0);
    });

    // 12B. CHUNKED REMOVAL PIPELINE
    jQuery(document).on('click', '#dlm-btn-remove-demo', function(e) {
        e.preventDefault();
        if (!confirm('This will permanently remove all demo books, sample members, demo transactions, and associated demo products. Are you sure you want to proceed?')) {
            return;
        }

        const $btn = jQuery(this);
        const originalHtml = $btn.html();
        const config = getDLMAdminAjaxConfig();

        const removeSteps = [
            { step: 'orders', label: 'Removing orders & subscriptions (Step 1/3)...' },
            { step: 'catalog', label: 'Removing books & products (Step 2/3)...' },
            { step: 'users_finalize', label: 'Removing users & finalizing (Step 3/3)...' }
        ];

        function runRemoveStep(stepIndex) {
            if (stepIndex >= removeSteps.length) {
                return;
            }

            const current = removeSteps[stepIndex];
            $btn.prop('disabled', true).html('<i class="fa-solid fa-circle-notch fa-spin"></i> ' + current.label);

            jQuery.ajax({
                url: config.ajaxUrl,
                type: 'POST',
                dataType: 'json',
                data: {
                    action: 'dlm_remove_demo_data',
                    step: current.step,
                    nonce: config.nonce
                },
                success: function(res) {
                    if (res && res.success) {
                        if (stepIndex === removeSteps.length - 1) {
                            // Final step completed
                            const successMsg = (res.data && res.data.message) || 'Demo data removed successfully.';
                            window.showAlertModal('Demo Data Removed', successMsg, 'info');
                            setTimeout(function() {
                                window.location.reload();
                            }, 1500);
                        } else {
                            // Proceed to next removal chunk
                            runRemoveStep(stepIndex + 1);
                        }
                    } else {
                        const errMsg = (res && res.data && res.data.message) ? res.data.message : 'Unknown error occurred.';
                        const detailMsg = 'Removal failed at Step ' + (stepIndex + 1) + ' of ' + removeSteps.length + ' (' + current.step + '): ' + errMsg + '\n\nYou can click "Remove Demo Data" again to continue cleaning up remaining items.';
                        window.showAlertModal('Removal Incomplete', detailMsg, 'error');
                        $btn.prop('disabled', false).html(originalHtml);
                    }
                },
                error: function(jqXHR, textStatus, errorThrown) {
                    const parsedError = parseDLMAjaxError(jqXHR, textStatus, errorThrown, 'Request failed on server.');
                    const detailMsg = 'Removal failed at Step ' + (stepIndex + 1) + ' of ' + removeSteps.length + ' (' + current.step + '): ' + parsedError + '\n\nYou can click "Remove Demo Data" again to continue cleaning up remaining items.';
                    window.showAlertModal('Removal Failed', detailMsg, 'error');
                    $btn.prop('disabled', false).html(originalHtml);
                }
            });
        }

        runRemoveStep(0);
    });
}

window.showAlertModal = function(title, message, type = 'success', item = '', badgeText = '') {
    const modal = document.getElementById('dlmAlertModal');
    const iconWrap = document.getElementById('dlmAlertIconWrap');
    const iconContainer = document.getElementById('dlmAlertIcon');
    const pulseRing = document.getElementById('dlmAlertPulseRing');
    const badgeEl = document.getElementById('dlmAlertBadge');
    const titleEl = document.getElementById('dlmAlertTitle');
    const messageEl = document.getElementById('dlmAlertMessage');
    const itemWrap = document.getElementById('dlmAlertItemWrap');
    const itemEl = document.getElementById('dlmAlertItem');
    const btnEl = document.getElementById('dlmAlertBtn');
    
    if (!modal) return;
    
    // Set type-specific luxury styling palettes
    if (type === 'success') {
        iconContainer.className = "relative w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-sm";
        iconContainer.innerHTML = '<i class="fa-solid fa-check"></i>';
        pulseRing.className = "absolute inset-0 rounded-full animate-ping opacity-30 bg-emerald-400";
        badgeEl.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2 bg-emerald-100 text-emerald-800 border border-emerald-200";
        badgeEl.innerHTML = '<i class="fa-solid fa-circle-check text-[11px]"></i> ' + (badgeText || 'Success Confirmed');
        if (btnEl) btnEl.className = "w-full py-3 px-6 rounded-xl font-bold text-sm text-white shadow-md hover:shadow-lg active:scale-95 transition-all bg-emerald-600 hover:bg-emerald-700";
    } else if (type === 'delete' || type === 'warning') {
        iconContainer.className = "relative w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-amber-50 text-amber-600 border border-amber-200 shadow-sm";
        iconContainer.innerHTML = type === 'delete' ? '<i class="fa-solid fa-trash-can"></i>' : '<i class="fa-solid fa-triangle-exclamation"></i>';
        pulseRing.className = "absolute inset-0 rounded-full animate-ping opacity-30 bg-amber-400";
        badgeEl.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2 bg-amber-100 text-amber-800 border border-amber-200";
        badgeEl.innerHTML = (type === 'delete' ? '<i class="fa-solid fa-trash-can text-[11px]"></i> ' : '<i class="fa-solid fa-triangle-exclamation text-[11px]"></i> ') + (badgeText || 'Action Completed');
        if (btnEl) btnEl.className = "w-full py-3 px-6 rounded-xl font-bold text-sm text-white shadow-md hover:shadow-lg active:scale-95 transition-all bg-amber-600 hover:bg-amber-700";
    } else if (type === 'error') {
        iconContainer.className = "relative w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-rose-50 text-rose-600 border border-rose-200 shadow-sm";
        iconContainer.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
        pulseRing.className = "absolute inset-0 rounded-full animate-ping opacity-30 bg-rose-400";
        badgeEl.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2 bg-rose-100 text-rose-800 border border-rose-200";
        badgeEl.innerHTML = '<i class="fa-solid fa-circle-exmark text-[11px]"></i> ' + (badgeText || 'Error Occurred');
        if (btnEl) btnEl.className = "w-full py-3 px-6 rounded-xl font-bold text-sm text-white shadow-md hover:shadow-lg active:scale-95 transition-all bg-rose-600 hover:bg-rose-700";
    } else {
        // info / default
        iconContainer.className = "relative w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-sky-50 text-sky-600 border border-sky-200 shadow-sm";
        iconContainer.innerHTML = '<i class="fa-solid fa-circle-info"></i>';
        pulseRing.className = "absolute inset-0 rounded-full animate-ping opacity-30 bg-sky-400";
        badgeEl.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2 bg-sky-100 text-sky-800 border border-sky-200";
        badgeEl.innerHTML = '<i class="fa-solid fa-circle-info text-[11px]"></i> ' + (badgeText || 'Information');
        if (btnEl) btnEl.className = "w-full py-3 px-6 rounded-xl font-bold text-sm text-white shadow-md hover:shadow-lg active:scale-95 transition-all bg-primary hover:opacity-90";
    }
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    
    // Display targeted item pill if available
    if (item && itemEl && itemWrap) {
        itemEl.textContent = item;
        itemWrap.classList.remove('hidden');
    } else if (itemWrap) {
        itemWrap.classList.add('hidden');
    }
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
};

window.closeAlertModal = function() {
    const modal = document.getElementById('dlmAlertModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
    }
};

// Auto detect success/error parameters and display luxury dynamic action modal
jQuery(document).ready(function() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('success') || urlParams.has('deleted') || urlParams.has('error') || urlParams.has('email_sent') || urlParams.has('email_error') || urlParams.has('settings-updated')) {
        let title = 'Action Notification';
        let msg = 'The requested operation has finished.';
        let type = 'success';
        let badge = 'ADMIN NOTIFICATION';
        const itemVal = urlParams.get('item') || '';
        
        const successVal = urlParams.get('success');
        const errorVal = urlParams.get('error');

        if (urlParams.has('settings-updated')) {
            title = 'Settings Saved';
            msg = 'All digital library settings, gateway keys, and configurations have been successfully saved.';
            type = 'success';
            badge = 'CONFIGURATION SAVED';
        } else if (urlParams.has('email_sent')) {
            title = 'Direct Email Dispatched';
            msg = 'Notification email was successfully dispatched to the member.';
            type = 'info';
            badge = 'EMAIL SENT';
        } else if (urlParams.has('email_error')) {
            title = 'Email Delivery Failed';
            msg = 'Unable to send email notification. Please check your WordPress SMTP and mail settings.';
            type = 'error';
            badge = 'DISPATCH FAILED';
        } else if (successVal === 'add_book') {
            title = 'Book Added to Library';
            msg = 'New book document and metadata have been securely uploaded to the protected digital catalog.';
            type = 'success';
            badge = 'BOOK ADDED';
        } else if (successVal === 'edit_book') {
            title = 'Book Details Updated';
            msg = 'All modifications to book title, description, pricing model, and cover have been saved successfully.';
            type = 'success';
            badge = 'BOOK UPDATED';
        } else if (successVal === 'delete_book') {
            title = 'Book Deleted';
            msg = 'The book entry and its protected document file have been permanently removed from the library.';
            type = 'delete';
            badge = 'BOOK DELETED';
        } else if (successVal === 'add_member') {
            title = 'Member Added';
            msg = 'New library subscriber profile and login credentials have been created successfully.';
            type = 'success';
            badge = 'MEMBER CREATED';
        } else if (successVal === 'edit_member') {
            title = 'Member Access Updated';
            msg = 'Member subscription status, plan interval, and reading capabilities have been updated.';
            type = 'success';
            badge = 'ACCESS MODIFIED';
        } else if (successVal === 'delete_member') {
            title = 'Member Deleted';
            msg = 'Subscriber account and access records were permanently removed from the system.';
            type = 'delete';
            badge = 'MEMBER REMOVED';
        } else if (successVal === 'approve_member') {
            title = 'Subscription Approved';
            msg = 'Subscriber manual payment has been approved and full reading access is now active.';
            type = 'success';
            badge = 'SUBSCRIPTION ACTIVE';
        } else if (successVal === 'reject_member') {
            title = 'Subscription Rejected';
            msg = 'Pending subscription request was rejected and reading capabilities remain suspended.';
            type = 'warning';
            badge = 'SUBSCRIPTION REJECTED';
        } else if (successVal === 'package_saved') {
            title = 'Subscription Plan Added';
            msg = 'New membership pricing package was created and synchronized across payment gateways.';
            type = 'success';
            badge = 'PLAN CREATED';
        } else if (successVal === 'package_updated') {
            title = 'Subscription Plan Updated';
            msg = 'Membership package parameters, pricing, and gateway sync details have been updated.';
            type = 'success';
            badge = 'PLAN UPDATED';
        } else if (successVal === 'package_deleted') {
            title = 'Subscription Plan Deleted';
            msg = 'The membership plan package has been deleted from your catalog offerings.';
            type = 'delete';
            badge = 'PLAN DELETED';
        } else if (successVal === 'package_status_toggled') {
            title = 'Plan Status Changed';
            msg = 'The subscription package active/inactive visibility has been toggled successfully.';
            type = 'info';
            badge = 'STATUS TOGGLED';
        } else if (successVal === 'tx_added') {
            title = 'Transaction Recorded';
            msg = 'Manual payment transaction log was added and verified.';
            type = 'success';
            badge = 'TRANSACTION LOGGED';
        } else if (successVal === 'tx_updated') {
            title = 'Transaction Updated';
            msg = 'Transaction status and corresponding membership access have been synchronized.';
            type = 'success';
            badge = 'TRANSACTION SYNCED';
        } else if (successVal === 'tx_deleted') {
            title = 'Transaction Deleted';
            msg = 'The transaction record was removed from the audit log.';
            type = 'delete';
            badge = 'LOG DELETED';
        } else if (successVal === 'pages_recreated') {
            title = 'System Pages Restored';
            msg = 'Missing digital library core pages were checked and restored with appropriate shortcodes.';
            type = 'info';
            badge = 'PAGES RESTORED';
        } else if (errorVal === 'file_too_large') {
            title = 'Upload Size Exceeded';
            const maxSize = urlParams.get('max_size') || '50';
            const uploadedSize = urlParams.get('uploaded_size') || '0';
            msg = `Uploaded file (${uploadedSize} MB) exceeds your maximum configured upload limit of ${maxSize} MB.`;
            type = 'error';
            badge = 'UPLOAD ERROR';
        } else if (errorVal === 'pdf_only') {
            title = 'Invalid File Format';
            msg = 'Only PDF documents (.pdf) are permitted for digital library book uploads.';
            type = 'error';
            badge = 'SECURITY RESTRICTION';
        } else if (successVal === '1') {
            title = 'Access Updated';
            msg = 'Member access override settings have been updated successfully.';
            type = 'success';
            badge = 'ACCESS MODIFIED';
        }

        if (msg) {
            window.showAlertModal(title, msg, type, itemVal, badge);
            
            // Clean up the URL parameters so reloading doesn't show it again
            urlParams.delete('success');
            urlParams.delete('deleted');
            urlParams.delete('error');
            urlParams.delete('item');
            urlParams.delete('email_sent');
            urlParams.delete('email_error');
            urlParams.delete('settings-updated');
            urlParams.delete('max_size');
            urlParams.delete('uploaded_size');
            const cleanUrl = window.location.pathname + '?' + urlParams.toString();
            window.history.replaceState({}, document.title, cleanUrl);
        }
    }
});
