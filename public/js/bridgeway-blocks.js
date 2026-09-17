/**
 * Bridgeway Gutenberg Blocks Editor Integration
 * Native Vanilla JS Block Definitions for WordPress Block Editor
 */
(function() {
  'use strict';

  if (!window.wp || !wp.blocks || !wp.element) {
    return;
  }

  const { registerBlockType } = wp.blocks;
  const { createElement: el, Fragment } = wp.element;
  const { InspectorControls, MediaUpload } = wp.blockEditor || wp.editor;
  const { PanelBody, TextControl, TextareaControl, ToggleControl, RangeControl, SelectControl, Button } = wp.components;

  const CATEGORY_SLUG = 'bridgeway-blocks';

  /* ==========================================================================
     1. BLOCK: bridgeway/header
     ========================================================================== */
  registerBlockType('bridgeway/header', {
    title: 'Bridgeway Header',
    icon: 'heading',
    category: CATEGORY_SLUG,
    description: 'Header with brand title, tagline, navigation menu, eLibrary CTA, and responsive tablet portrait drawer.',
    attributes: {
      isSticky: { type: 'boolean', default: true },
      brandName: { type: 'string', default: 'Bridgeway' },
      brandSuffix: { type: 'string', default: '36' },
      tagline: { type: 'string', default: 'EDUCATE · EMPOWER · EVOLVE' },
      ctaText: { type: 'string', default: '▣   eLibrary' },
      ctaUrl: { type: 'string', default: '/library/' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Header Settings', initialOpen: true },
            el(ToggleControl, {
              label: 'Sticky / Fixed Header on Scroll',
              help: attributes.isSticky ? 'Header remains fixed at top of page on scroll.' : 'Header scrolls with page content.',
              checked: attributes.isSticky,
              onChange: function(val) { setAttributes({ isSticky: val }); }
            }),
            el(TextControl, {
              label: 'Brand Name',
              value: attributes.brandName,
              onChange: function(val) { setAttributes({ brandName: val }); }
            }),
            el(TextControl, {
              label: 'Brand Suffix (e.g. 36)',
              value: attributes.brandSuffix,
              onChange: function(val) { setAttributes({ brandSuffix: val }); }
            }),
            el(TextControl, {
              label: 'Tagline',
              value: attributes.tagline,
              onChange: function(val) { setAttributes({ tagline: val }); }
            }),
            el(TextControl, {
              label: 'eLibrary CTA Button Text',
              value: attributes.ctaText,
              onChange: function(val) { setAttributes({ ctaText: val }); }
            }),
            el(TextControl, {
              label: 'eLibrary CTA Link URL',
              value: attributes.ctaUrl,
              onChange: function(val) { setAttributes({ ctaUrl: val }); }
            })
          )
        ),
        el('header', { className: 'bw-header ' + (attributes.isSticky ? 'is-sticky' : '') },
          el('div', null,
            el('div', { className: 'bw-brand' },
              el('b', null, attributes.brandName),
              attributes.brandSuffix
            ),
            el('div', { className: 'bw-brand-tag' }, attributes.tagline)
          ),
          el('nav', { className: 'bw-nav-desktop' },
            el('span', null, 'Books ⌄'),
            el('span', null, 'Courses ⌄'),
            el('span', null, 'About ⌄'),
            el('span', null, 'Contact'),
            el('a', { className: 'bw-libbtn', href: '#' }, attributes.ctaText)
          ),
          el('button', { className: 'bw-drawer-toggle', type: 'button' },
            el('svg', { viewBox: '0 0 24 24' },
              el('path', { d: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z' })
            )
          )
        )
      );
    },
    save: function() {
      // Dynamic block rendered via PHP
      return null;
    }
  });

  /* ==========================================================================
     2. BLOCK: bridgeway/hero
     ========================================================================== */
  registerBlockType('bridgeway/hero', {
    title: 'Bridgeway Hero Carousel',
    icon: 'cover-image',
    category: CATEGORY_SLUG,
    description: 'Hero section carousel with bottom dot navigator, Georgia headline, dual CTA buttons, and smooth touch transitions.',
    attributes: {
      eyebrow: { type: 'string', default: 'BRIDGEWAY36 eLIBRARY' },
      titlePart1: { type: 'string', default: 'Books for the moments when life — and work — ' },
      titleHighlight: { type: 'string', default: 'change.' },
      lead: { type: 'string', default: 'Read. Reflect. Reframe. Move forward.' },
      copy: { type: 'string', default: 'The Bridgeway36 eLibrary brings together practical guides, human-centered AI frameworks, career transition tools, and thought-provoking stories designed to help people navigate disruption with clarity, confidence, and purpose.' },
      micro: { type: 'string', default: 'Featured this month · Human-Centered Evolution Index' },
      btn1Text: { type: 'string', default: 'Explore the eLibrary →' },
      btn1Url: { type: 'string', default: '/library/' },
      btn2Text: { type: 'string', default: 'View Membership' },
      btn2Url: { type: 'string', default: '/pricing/' },
      visualUrl: { type: 'string', default: 'https://dev-bridgeway36.pantheonsite.io/wp-content/uploads/2026/07/the-ai-job-shift.png' },
      badgeText: { type: 'string', default: 'FEATURED READ · PDF eBOOK' },
      bookHeight: { type: 'number', default: 480 },
      bookMaxWidth: { type: 'number', default: 460 },
      bookObjectFit: { type: 'string', default: 'contain' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Hero Carousel Content', initialOpen: true },
            el(TextControl, {
              label: 'Eyebrow Pill',
              value: attributes.eyebrow,
              onChange: function(val) { setAttributes({ eyebrow: val }); }
            }),
            el(TextControl, {
              label: 'Headline Part 1',
              value: attributes.titlePart1,
              onChange: function(val) { setAttributes({ titlePart1: val }); }
            }),
            el(TextControl, {
              label: 'Headline Highlight (Gold)',
              value: attributes.titleHighlight,
              onChange: function(val) { setAttributes({ titleHighlight: val }); }
            }),
            el(TextControl, {
              label: 'Lead Italic Subtitle',
              value: attributes.lead,
              onChange: function(val) { setAttributes({ lead: val }); }
            }),
            el(TextareaControl, {
              label: 'Body Copy',
              value: attributes.copy,
              onChange: function(val) { setAttributes({ copy: val }); }
            }),
            el(TextControl, {
              label: 'Micro Highlight Text',
              value: attributes.micro,
              onChange: function(val) { setAttributes({ micro: val }); }
            }),
            el(TextControl, {
              label: 'Primary Button Label',
              value: attributes.btn1Text,
              onChange: function(val) { setAttributes({ btn1Text: val }); }
            }),
            el(TextControl, {
              label: 'Primary Button Link URL',
              value: attributes.btn1Url,
              onChange: function(val) { setAttributes({ btn1Url: val }); }
            }),
            el(TextControl, {
              label: 'Secondary Button Label',
              value: attributes.btn2Text,
              onChange: function(val) { setAttributes({ btn2Text: val }); }
            }),
            el(TextControl, {
              label: 'Secondary Button Link URL',
              value: attributes.btn2Url,
              onChange: function(val) { setAttributes({ btn2Url: val }); }
            }),
            el(TextControl, {
              label: 'Hero Visual Image URL',
              value: attributes.visualUrl,
              onChange: function(val) { setAttributes({ visualUrl: val }); }
            }),
            el(TextControl, {
              label: 'Floating Badge Text',
              value: attributes.badgeText,
              onChange: function(val) { setAttributes({ badgeText: val }); }
            })
          ),
          el(PanelBody, { title: 'Book Cover Dimensions & Style', initialOpen: false },
            el(RangeControl, {
              label: 'Book Cover Height (px)',
              help: 'Controls uniform height for all book covers across carousel slides.',
              value: attributes.bookHeight,
              onChange: function(val) { setAttributes({ bookHeight: val }); },
              min: 250,
              max: 700,
              step: 10
            }),
            el(RangeControl, {
              label: 'Book Cover Max Width (px)',
              help: 'Controls maximum width for book covers.',
              value: attributes.bookMaxWidth,
              onChange: function(val) { setAttributes({ bookMaxWidth: val }); },
              min: 250,
              max: 650,
              step: 10
            }),
            el(SelectControl, {
              label: 'Image Fit Mode',
              help: '"Contain" preserves original book proportions without cropping. "Cover" fills the whole frame.',
              value: attributes.bookObjectFit,
              options: [
                { label: 'Contain (Full book visible, no cropping - Recommended)', value: 'contain' },
                { label: 'Cover (Fill full container frame)', value: 'cover' }
              ],
              onChange: function(val) { setAttributes({ bookObjectFit: val }); }
            })
          )
        ),
        el('div', { 
          className: 'bw-hero-carousel-wrap',
          style: {
            '--bw-hero-book-height': attributes.bookHeight + 'px',
            '--bw-hero-book-width': attributes.bookMaxWidth + 'px',
            '--bw-hero-book-fit': attributes.bookObjectFit
          }
        },
          el('section', { className: 'bw-hero' },
            el('div', null,
              el('span', { className: 'bw-eyebrow' }, attributes.eyebrow),
              el('h1', null,
                attributes.titlePart1,
                el('em', null, attributes.titleHighlight)
              ),
              el('p', { className: 'bw-lead' }, attributes.lead),
              el('p', { className: 'bw-copy' }, attributes.copy),
              el('div', { className: 'bw-micro' }, attributes.micro),
              el('div', { className: 'bw-cta' },
                el('a', { className: 'bw-btn bw-btn-primary', href: '#' }, attributes.btn1Text),
                el('a', { className: 'bw-btn bw-btn-secondary', href: '#' }, attributes.btn2Text)
              )
            ),
            el('div', { 
              className: 'bw-hero-visual',
              style: {
                height: attributes.bookHeight + 'px',
                maxWidth: attributes.bookMaxWidth + 'px'
              }
            },
              el('img', { 
                src: attributes.visualUrl, 
                alt: 'Featured Read',
                style: {
                  height: '100%',
                  maxHeight: attributes.bookHeight + 'px',
                  objectFit: attributes.bookObjectFit
                }
              }),
              el('div', { className: 'bw-badge' }, attributes.badgeText)
            )
          ),
          /* Visual Editor Representation of Bottom Dot Navigator */
          el('div', { className: 'bw-hero-pagination' },
            el('span', { className: 'swiper-pagination-bullet swiper-pagination-bullet-active' }),
            el('span', { className: 'swiper-pagination-bullet' }),
            el('span', { className: 'swiper-pagination-bullet' })
          ),
          el('button', { className: 'bw-hero-arrow bw-hero-arrow-prev', type: 'button' }, '‹'),
          el('button', { className: 'bw-hero-arrow bw-hero-arrow-next', type: 'button' }, '›')
        )
      );
    },
    save: function() {
      return null;
    }
  });

  /* ==========================================================================
     3. BLOCK: bridgeway/preview-books
     ========================================================================== */
  registerBlockType('bridgeway/preview-books', {
    title: 'Bridgeway Preview Books Slider',
    icon: 'book',
    category: CATEGORY_SLUG,
    description: 'Fluid touch slider showcasing titles marked with "Allow Guest Preview", featuring bottom dot navigator and prev/next arrows.',
    attributes: {
      title: { type: 'string', default: 'A Preview of What’s Inside' },
      subtitle: { type: 'string', default: 'These featured titles are the doorway — the complete eLibrary contains the broader Bridgeway36 collection.' },
      limit: { type: 'number', default: 10 }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Slider Settings', initialOpen: true },
            el(TextControl, {
              label: 'Section Heading',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            }),
            el(TextareaControl, {
              label: 'Section Subtitle',
              value: attributes.subtitle,
              onChange: function(val) { setAttributes({ subtitle: val }); }
            }),
            el(RangeControl, {
              label: 'Max Preview Books',
              value: attributes.limit,
              onChange: function(val) { setAttributes({ limit: val }); },
              min: 1,
              max: 20
            })
          )
        ),
        el('section', { className: 'bw-section bw-preview-section' },
          el('h2', null, attributes.title),
          el('p', { className: 'bw-sub' }, attributes.subtitle),
          el('div', { className: 'bw-preview-carousel-wrap' },
            el('div', { className: 'bw-grid-5', style: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '18px' } },
              [1, 2, 3, 4, 5].map(function(num) {
                return el('article', { className: 'bw-card', key: num },
                  el('div', { className: 'bw-label' }, 'PREVIEW TITLE #' + num),
                  el('div', { className: 'bw-cover' },
                    el('div', { style: { padding: '20px', textAlign: 'center', color: '#888' } }, 'Book Cover #' + num)
                  ),
                  el('h3', null, 'Featured Book ' + num),
                  el('p', null, 'Preview books marked with "Allow Guest Preview" in admin will automatically populate here.'),
                  el('a', { className: 'bw-card-link', href: '#' }, 'Preview Book →')
                );
              })
            ),
            /* Visual Editor Representation of Bottom Dot Navigator */
            el('div', { className: 'bw-preview-pagination' },
              el('span', { className: 'swiper-pagination-bullet swiper-pagination-bullet-active' }),
              el('span', { className: 'swiper-pagination-bullet' }),
              el('span', { className: 'swiper-pagination-bullet' })
            ),
            el('button', { className: 'bw-preview-arrow bw-preview-arrow-prev', type: 'button' }, '‹'),
            el('button', { className: 'bw-preview-arrow bw-preview-arrow-next', type: 'button' }, '›')
          )
        )
      );
    },
    save: function() {
      return null;
    }
  });

  /* ==========================================================================
     4. BLOCK: bridgeway/four-ways
     ========================================================================== */
  registerBlockType('bridgeway/four-ways', {
    title: 'Bridgeway Four Ways Forward',
    icon: 'grid-view',
    category: CATEGORY_SLUG,
    description: '4-item path grid illustrating the core pillars: Gain Insight, Build Resilience, Find Your Path, Take Action.',
    attributes: {
      title: { type: 'string', default: 'One Library. Four Ways Forward.' },
      subtitle: { type: 'string', default: 'The collection is organized around what people need most during change.' },
      item1Title: { type: 'string', default: 'GAIN INSIGHT' },
      item1Desc: { type: 'string', default: 'Understand what is changing, what it means, and where you stand.' },
      item2Title: { type: 'string', default: 'BUILD RESILIENCE' },
      item2Desc: { type: 'string', default: 'Strengthen confidence, emotional readiness, and your ability to adapt.' },
      item3Title: { type: 'string', default: 'FIND YOUR PATH' },
      item3Desc: { type: 'string', default: 'Reframe your experience, clarify your value, and explore what comes next.' },
      item4Title: { type: 'string', default: 'TAKE ACTION' },
      item4Desc: { type: 'string', default: 'Turn insight into practical decisions, preparation, and momentum.' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Headings', initialOpen: true },
            el(TextControl, {
              label: 'Section Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            }),
            el(TextControl, {
              label: 'Section Subtitle',
              value: attributes.subtitle,
              onChange: function(val) { setAttributes({ subtitle: val }); }
            })
          ),
          el(PanelBody, { title: 'Items Content', initialOpen: false },
            el(TextControl, { label: 'Item 1 Title', value: attributes.item1Title, onChange: function(val) { setAttributes({ item1Title: val }); } }),
            el(TextareaControl, { label: 'Item 1 Description', value: attributes.item1Desc, onChange: function(val) { setAttributes({ item1Desc: val }); } }),
            el(TextControl, { label: 'Item 2 Title', value: attributes.item2Title, onChange: function(val) { setAttributes({ item2Title: val }); } }),
            el(TextareaControl, { label: 'Item 2 Description', value: attributes.item2Desc, onChange: function(val) { setAttributes({ item2Desc: val }); } }),
            el(TextControl, { label: 'Item 3 Title', value: attributes.item3Title, onChange: function(val) { setAttributes({ item3Title: val }); } }),
            el(TextareaControl, { label: 'Item 3 Description', value: attributes.item3Desc, onChange: function(val) { setAttributes({ item3Desc: val }); } }),
            el(TextControl, { label: 'Item 4 Title', value: attributes.item4Title, onChange: function(val) { setAttributes({ item4Title: val }); } }),
            el(TextareaControl, { label: 'Item 4 Description', value: attributes.item4Desc, onChange: function(val) { setAttributes({ item4Desc: val }); } })
          )
        ),
        el('section', { className: 'bw-path' },
          el('div', { className: 'bw-section', style: { padding: 0 } },
            el('h2', null, attributes.title),
            el('p', { className: 'bw-sub' }, attributes.subtitle),
            el('div', { className: 'bw-pathgrid' },
              el('div', { className: 'bw-pathitem' },
                el('div', { className: 'bw-circle' }, '⌖'),
                el('h4', null, attributes.item1Title),
                el('p', null, attributes.item1Desc)
              ),
              el('div', { className: 'bw-pathitem' },
                el('div', { className: 'bw-circle' }, '♡'),
                el('h4', null, attributes.item2Title),
                el('p', null, attributes.item2Desc)
              ),
              el('div', { className: 'bw-pathitem' },
                el('div', { className: 'bw-circle' }, '⌁'),
                el('h4', null, attributes.item3Title),
                el('p', null, attributes.item3Desc)
              ),
              el('div', { className: 'bw-pathitem' },
                el('div', { className: 'bw-circle' }, '↗'),
                el('h4', null, attributes.item4Title),
                el('p', null, attributes.item4Desc)
              )
            )
          )
        )
      );
    },
    save: function() {
      return null;
    }
  });

  /* ==========================================================================
     5. BLOCK: bridgeway/cta-join
     ========================================================================== */
  registerBlockType('bridgeway/cta-join', {
    title: 'Bridgeway Beyond Preview CTA',
    icon: 'megaphone',
    category: CATEGORY_SLUG,
    description: 'Deep navy call to action section encouraging users to explore full collection and join membership.',
    attributes: {
      title: { type: 'string', default: 'Go beyond the preview.' },
      copy: { type: 'string', default: 'The featured titles introduce the Bridgeway36 approach. Membership opens the complete eLibrary — a growing collection built for personal transition, workforce evolution, retirement, purpose, planning, and the human side of AI.' },
      btnText: { type: 'string', default: 'Enter the eLibrary →' },
      btnUrl: { type: 'string', default: '/library/' },
      smallText: { type: 'string', default: 'Read online · Download selected eBooks · Explore the full collection' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'CTA Content', initialOpen: true },
            el(TextControl, {
              label: 'Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            }),
            el(TextareaControl, {
              label: 'Description',
              value: attributes.copy,
              onChange: function(val) { setAttributes({ copy: val }); }
            }),
            el(TextControl, {
              label: 'Button Label',
              value: attributes.btnText,
              onChange: function(val) { setAttributes({ btnText: val }); }
            }),
            el(TextControl, {
              label: 'Button Link URL',
              value: attributes.btnUrl,
              onChange: function(val) { setAttributes({ btnUrl: val }); }
            }),
            el(TextControl, {
              label: 'Microcopy Below Button',
              value: attributes.smallText,
              onChange: function(val) { setAttributes({ smallText: val }); }
            })
          )
        ),
        el('section', { className: 'bw-join' },
          el('div', null,
            el('h2', null, attributes.title),
            el('p', null, attributes.copy)
          ),
          el('div', { className: 'bw-right' },
            el('a', { className: 'bw-btn', href: '#' }, attributes.btnText),
            el('small', null, attributes.smallText)
          )
        )
      );
    },
    save: function() {
      return null;
    }
  });

  /* ==========================================================================
     6. BLOCK: bridgeway/footer
     ========================================================================== */
  registerBlockType('bridgeway/footer', {
    title: 'Bridgeway Footer',
    icon: 'editor-contract',
    category: CATEGORY_SLUG,
    description: 'Minimalist brand footer for Bridgeway36.',
    attributes: {
      copyrightText: { type: 'string', default: 'Bridgeway36 Inc. · Educate · Empower · Evolve' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Footer Settings', initialOpen: true },
            el(TextControl, {
              label: 'Footer Text',
              value: attributes.copyrightText,
              onChange: function(val) { setAttributes({ copyrightText: val }); }
            })
          )
        ),
        el('footer', { className: 'bw-footer' }, attributes.copyrightText)
      );
    },
    save: function() {
      return null;
    }
  });

  /* ==========================================================================
     Helper for Template Block Placeholders
     ========================================================================== */
  function renderBlockPlaceholder(icon, title, subtitle, badge, extraContent) {
    return el('div', {
      style: {
        background: '#ffffff',
        border: '1px solid #dbe5ea',
        borderRadius: '16px',
        padding: '24px',
        margin: '16px 0',
        boxShadow: '0 8px 24px rgba(18,55,83,0.06)',
        fontFamily: 'Inter, Arial, sans-serif'
      }
    },
      el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' } },
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } },
          el('div', {
            style: {
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: '#0b3a63',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px'
            }
          }, el('span', { className: 'dashicons dashicons-' + icon })),
          el('div', null,
            el('h4', { style: { margin: 0, fontSize: '16px', fontWeight: 700, color: '#092f56' } }, title),
            el('p', { style: { margin: '2px 0 0', fontSize: '12px', color: '#50677a' } }, subtitle)
          )
        ),
        el('span', {
          style: {
            fontSize: '10px',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            padding: '4px 10px',
            borderRadius: '6px',
            background: '#fbf8f2',
            color: '#b28a49',
            border: '1px solid #dbe5ea'
          }
        }, badge || 'DLM Template')
      ),
      extraContent || null
    );
  }

  /* ==========================================================================
     7. BLOCK: bridgeway/checkout
     ========================================================================== */
  registerBlockType('bridgeway/checkout', {
    title: 'DLM: Checkout & Payment',
    icon: 'cart',
    category: CATEGORY_SLUG,
    description: 'Digital Library Checkout Form with Plan selection, Account registration, and Payment Gateways (Stripe, PayPal, Offline/Manual, WooCommerce).',
    attributes: {
      title: { type: 'string', default: 'Complete Your Membership' },
      subtitle: { type: 'string', default: 'Unlock unlimited access to the complete digital library' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Checkout Settings', initialOpen: true },
            el(TextControl, {
              label: 'Checkout Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            }),
            el(TextControl, {
              label: 'Checkout Subtitle',
              value: attributes.subtitle,
              onChange: function(val) { setAttributes({ subtitle: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'cart',
          attributes.title,
          attributes.subtitle,
          'Checkout Page Block',
          el('div', {
            style: {
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }
          },
            el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600 } },
              el('span', null, '💳 Selected Plan: Monthly / Yearly / Lifetime'),
              el('span', { style: { color: '#0b3a63' } }, '$9.99 / $89.99')
            ),
            el('div', { style: { fontSize: '12px', color: '#64748b' } },
              'Renders live Stripe Elements, PayPal Smart Buttons, or Manual Payment details directly inside this block on the frontend.'
            )
          )
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     8. BLOCK: bridgeway/pricing
     ========================================================================== */
  registerBlockType('bridgeway/pricing', {
    title: 'DLM: Membership Plans & Pricing',
    icon: 'money-alt',
    category: CATEGORY_SLUG,
    description: 'Digital Library Membership Pricing Plans with Monthly, Yearly, Lifetime tiers and instant subscribe buttons.',
    attributes: {
      title: { type: 'string', default: 'Membership Plans' },
      subtitle: { type: 'string', default: 'Choose the plan that matches your learning and reading journey' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Pricing Settings', initialOpen: true },
            el(TextControl, {
              label: 'Pricing Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            }),
            el(TextControl, {
              label: 'Pricing Subtitle',
              value: attributes.subtitle,
              onChange: function(val) { setAttributes({ subtitle: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'money-alt',
          attributes.title,
          attributes.subtitle,
          'Pricing Table Block',
          el('div', {
            style: {
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              marginTop: '8px'
            }
          },
            el('div', { style: { background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center' } },
              el('strong', { style: { fontSize: '13px', display: 'block' } }, 'Monthly'),
              el('span', { style: { fontSize: '18px', fontWeight: 800, color: '#0b3a63' } }, '$9.99'),
              el('small', { style: { display: 'block', color: '#64748b', marginTop: '4px' } }, '/month')
            ),
            el('div', { style: { background: '#fbf8f2', padding: '14px', borderRadius: '10px', border: '1px solid #b28a49', textAlign: 'center' } },
              el('strong', { style: { fontSize: '13px', display: 'block', color: '#b28a49' } }, '★ Yearly (Popular)'),
              el('span', { style: { fontSize: '18px', fontWeight: 800, color: '#0b3a63' } }, '$89.99'),
              el('small', { style: { display: 'block', color: '#64748b', marginTop: '4px' } }, '/year')
            ),
            el('div', { style: { background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center' } },
              el('strong', { style: { fontSize: '13px', display: 'block' } }, 'Lifetime'),
              el('span', { style: { fontSize: '18px', fontWeight: 800, color: '#0b3a63' } }, '$199.00'),
              el('small', { style: { display: 'block', color: '#64748b', marginTop: '4px' } }, '/one-time')
            )
          )
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     9. BLOCK: bridgeway/account
     ========================================================================== */
  registerBlockType('bridgeway/account', {
    title: 'DLM: Member Account Dashboard',
    icon: 'admin-users',
    category: CATEGORY_SLUG,
    description: 'Digital Library Member Dashboard & Account Manager (Active Plan, Expiration, Reading Progress, Profile, Invoices).',
    attributes: {
      title: { type: 'string', default: 'Member Dashboard' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Account Settings', initialOpen: true },
            el(TextControl, {
              label: 'Dashboard Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'admin-users',
          attributes.title,
          'User membership status, reading progress history, and profile management',
          'Account Template Block',
          el('div', {
            style: {
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '12px',
              color: '#475569',
              lineHeight: 1.6
            }
          },
            '👤 Logged-in members will see their active subscription, renewal dates, downloaded eBooks, and personalized reading progress. Visitors are presented with an elegant Sign In prompt.'
          )
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     10. BLOCK: bridgeway/login
     ========================================================================== */
  registerBlockType('bridgeway/login', {
    title: 'DLM: Member Sign In',
    icon: 'lock',
    category: CATEGORY_SLUG,
    description: 'Digital Library Member Login Form with Google & Apple Social Auth, Password reveal, Remember Me, and Password Reset.',
    attributes: {
      title: { type: 'string', default: 'Welcome Back' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Login Settings', initialOpen: true },
            el(TextControl, {
              label: 'Form Header',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'lock',
          attributes.title,
          'Continue your journey through the curated archives',
          'Auth Sign In Block',
          el('div', {
            style: {
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }
          },
            el('div', { style: { padding: '8px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#64748b' } }, '📧 Email Address or Username'),
            el('div', { style: { padding: '8px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#64748b' } }, '🔒 Password (with reveal toggle)'),
            el('div', { style: { display: 'flex', gap: '8px', marginTop: '4px' } },
              el('span', { style: { flex: 1, padding: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', textAlign: 'center', fontSize: '11px', fontWeight: 600 } }, 'Google SSO'),
              el('span', { style: { flex: 1, padding: '8px', background: '#000000', color: '#ffffff', borderRadius: '6px', textAlign: 'center', fontSize: '11px', fontWeight: 600 } }, 'Apple SSO')
            )
          )
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     11. BLOCK: bridgeway/register
     ========================================================================== */
  registerBlockType('bridgeway/register', {
    title: 'DLM: Member Registration',
    icon: 'id-alt',
    category: CATEGORY_SLUG,
    description: 'Digital Library New Member Registration Form with instant account creation, password setup, and social registration.',
    attributes: {
      title: { type: 'string', default: 'Create Account' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Register Settings', initialOpen: true },
            el(TextControl, {
              label: 'Registration Header',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'id-alt',
          attributes.title,
          'Join our digital library and unlock unlimited access',
          'Auth Register Block',
          el('div', {
            style: {
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }
          },
            el('div', { style: { padding: '8px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#64748b' } }, '👤 Full Name'),
            el('div', { style: { padding: '8px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#64748b' } }, '📧 Email Address'),
            el('div', { style: { padding: '8px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#64748b' } }, '🔒 Password Setup')
          )
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     12. BLOCK: bridgeway/library
     ========================================================================== */
  registerBlockType('bridgeway/library', {
    title: 'DLM: Full Library Catalog',
    icon: 'book-alt',
    category: CATEGORY_SLUG,
    description: 'Full Digital Library Catalog Grid with Category Filter pills, live Search bar, Reading Progress badges, and interactive Book Reader modal.',
    attributes: {
      title: { type: 'string', default: 'eLibrary Catalog' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Library Catalog Settings', initialOpen: true },
            el(TextControl, {
              label: 'Catalog Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'book-alt',
          attributes.title,
          'Live searchable and filterable book catalog grid with reading progress tracking',
          'Catalog Grid Block',
          el('div', {
            style: {
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px'
            }
          },
            el('div', { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
              el('span', { style: { padding: '6px 12px', background: '#0b3a63', color: '#ffffff', borderRadius: '20px', fontSize: '11px', fontWeight: 600 } }, 'All Books'),
              el('span', { style: { padding: '6px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '20px', fontSize: '11px' } }, 'AI & Innovation'),
              el('span', { style: { padding: '6px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '20px', fontSize: '11px' } }, 'Career & Life'),
              el('span', { style: { padding: '6px 12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '20px', fontSize: '11px' } }, 'Leadership')
            ),
            el('div', { style: { padding: '10px 14px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px', color: '#94a3b8' } }, '🔍 Search books by title, author, or keyword...')
          )
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     13. BLOCK: bridgeway/book-carousel
     ========================================================================== */
  registerBlockType('bridgeway/book-carousel', {
    title: 'DLM Widget: Book Carousel Slider',
    icon: 'slides',
    category: CATEGORY_SLUG,
    description: 'Curated Book Carousel Slider with touch swipe, category pills, and pagination dots.',
    attributes: {
      title: { type: 'string', default: 'Featured Books' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Carousel Settings', initialOpen: true },
            el(TextControl, {
              label: 'Widget Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'slides',
          attributes.title,
          'Touch-enabled book slider powered by Swiper with pagination dots',
          'Interactive Widget'
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     14. BLOCK: bridgeway/review-switcher
     ========================================================================== */
  registerBlockType('bridgeway/review-switcher', {
    title: 'DLM Widget: Review Switcher',
    icon: 'testimonial',
    category: CATEGORY_SLUG,
    description: 'Interactive Member Reviews & Testimonial Switcher with ratings and reviewer details.',
    attributes: {
      title: { type: 'string', default: 'What Readers Say' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Review Settings', initialOpen: true },
            el(TextControl, {
              label: 'Section Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'testimonial',
          attributes.title,
          'Member testimonials with star ratings and interactive review card switcher',
          'Interactive Widget'
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     15. BLOCK: bridgeway/membership-widget
     ========================================================================== */
  registerBlockType('bridgeway/membership-widget', {
    title: 'DLM Widget: Membership Benefits',
    icon: 'awards',
    category: CATEGORY_SLUG,
    description: 'Feature-rich Membership comparison and benefits section.',
    attributes: {
      title: { type: 'string', default: 'Membership Benefits' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Membership Widget Settings', initialOpen: true },
            el(TextControl, {
              label: 'Section Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'awards',
          attributes.title,
          'Comprehensive benefits checklist, access privileges, and call to action',
          'Content Widget'
        )
      );
    },
    save: function() { return null; }
  });

  /* ==========================================================================
     16. BLOCK: bridgeway/contact
     ========================================================================== */
  registerBlockType('bridgeway/contact', {
    title: 'DLM Widget: Contact Form',
    icon: 'email-alt',
    category: CATEGORY_SLUG,
    description: 'Digital Library Contact & Inquiries Form with instant AJAX submission.',
    attributes: {
      title: { type: 'string', default: 'Get in Touch' }
    },
    edit: function(props) {
      const { attributes, setAttributes } = props;

      return el(Fragment, null,
        el(InspectorControls, null,
          el(PanelBody, { title: 'Contact Settings', initialOpen: true },
            el(TextControl, {
              label: 'Form Title',
              value: attributes.title,
              onChange: function(val) { setAttributes({ title: val }); }
            })
          )
        ),
        renderBlockPlaceholder(
          'email-alt',
          attributes.title,
          'AJAX-powered contact form with instant validation and response notifications',
          'Interactive Widget'
        )
      );
    },
    save: function() { return null; }
  });

})();
