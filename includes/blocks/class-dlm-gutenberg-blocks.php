<?php
/**
 * Bridgeway Gutenberg Blocks Engine
 *
 * Registers the 'Bridgeway Blocks' category at the top of the block inserter,
 * enqueues editor & frontend assets, and handles server-side dynamic rendering
 * for Header (with responsive tablet drawer), Hero, Preview Books, Four Ways, Join CTA, and Footer.
 *
 * @since      3.1.0
 * @package    DLM
 * @subpackage DLM/includes/blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class DLM_Gutenberg_Blocks {

	/**
	 * Singleton instance
	 *
	 * @var DLM_Gutenberg_Blocks|null
	 */
	private static $instance = null;

	/**
	 * Get singleton instance
	 *
	 * @return DLM_Gutenberg_Blocks
	 */
	public static function instance() {
		if ( is_null( self::$instance ) ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Constructor
	 */
	public function __construct() {
		// 1. Position "Bridgeway Blocks" at the VERY TOP of the Gutenberg Block Inserter
		add_filter( 'block_categories_all', array( $this, 'register_block_category_top' ), 1, 2 );

		// 2. Register block editor and frontend assets
		add_action( 'init', array( $this, 'register_blocks' ) );
		add_action( 'init', array( $this, 'register_block_patterns' ), 20 );
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_editor_assets' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_frontend_assets' ) );
	}

	/**
	 * Inserts 'Bridgeway Blocks' category at the very beginning of the categories list
	 *
	 * @param array                   $categories Array of block categories.
	 * @param WP_Block_Editor_Context $context    The current block editor context.
	 * @return array
	 */
	public function register_block_category_top( $categories, $context ) {
		$bridgeway_category = array(
			'slug'  => 'bridgeway-blocks',
			'title' => __( 'Bridgeway Blocks', 'digital-library-membership' ),
			'icon'  => 'book-alt',
		);

		// Filter out if category already exists to avoid duplicates
		$filtered_categories = array_filter( $categories, function( $cat ) {
			return isset( $cat['slug'] ) && $cat['slug'] !== 'bridgeway-blocks';
		} );

		// Prepend to top of array
		array_unshift( $filtered_categories, $bridgeway_category );

		return $filtered_categories;
	}

	/**
	 * Enqueue scripts and styles in Gutenberg Editor
	 */
	public function enqueue_editor_assets() {
		wp_enqueue_style(
			'dlm-swiper-bundle-css',
			DLM_URL . 'public/vendor/swiper-bundle.min.css',
			array(),
			'11.0.5'
		);

		wp_enqueue_style(
			'bridgeway-blocks-css',
			DLM_URL . 'public/css/bridgeway-blocks.css',
			array( 'dlm-swiper-bundle-css' ),
			DLM_VERSION
		);

		wp_enqueue_script(
			'bridgeway-blocks-editor-js',
			DLM_URL . 'public/js/bridgeway-blocks.js',
			array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
			DLM_VERSION,
			true
		);
	}

	/**
	 * Enqueue scripts and styles on frontend
	 */
	public function enqueue_frontend_assets() {
		// Enqueue Swiper Bundle CSS and JS
		wp_enqueue_style(
			'dlm-swiper-bundle-css',
			DLM_URL . 'public/vendor/swiper-bundle.min.css',
			array(),
			'11.0.5'
		);

		wp_enqueue_script(
			'dlm-swiper-bundle-js',
			DLM_URL . 'public/vendor/swiper-bundle.min.js',
			array(),
			'11.0.5',
			true
		);

		wp_enqueue_style(
			'bridgeway-blocks-css',
			DLM_URL . 'public/css/bridgeway-blocks.css',
			array( 'dlm-swiper-bundle-css' ),
			DLM_VERSION
		);

		wp_enqueue_script(
			'bridgeway-drawer-js',
			DLM_URL . 'public/js/bridgeway-drawer.js',
			array(),
			DLM_VERSION,
			true
		);

		wp_enqueue_script(
			'bridgeway-slider-js',
			DLM_URL . 'public/js/bridgeway-slider.js',
			array( 'dlm-swiper-bundle-js' ),
			DLM_VERSION,
			true
		);
	}

	/**
	 * Register all 6 Bridgeway Gutenberg blocks with server-side render callbacks
	 */
	public function register_blocks() {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}

		// 1. Header Block
		register_block_type( 'bridgeway/header', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_header_block' ),
			'attributes'      => array(
				'isSticky'    => array( 'type' => 'boolean', 'default' => true ),
				'brandName'   => array( 'type' => 'string', 'default' => 'Bridgeway' ),
				'brandSuffix' => array( 'type' => 'string', 'default' => '36' ),
				'tagline'     => array( 'type' => 'string', 'default' => 'EDUCATE · EMPOWER · EVOLVE' ),
				'ctaText'     => array( 'type' => 'string', 'default' => '▣   eLibrary' ),
				'ctaUrl'      => array( 'type' => 'string', 'default' => '' ),
			),
		) );

		// 2. Hero Section Block
		register_block_type( 'bridgeway/hero', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_hero_block' ),
			'attributes'      => array(
				'eyebrow'        => array( 'type' => 'string', 'default' => 'BRIDGEWAY36 eLIBRARY' ),
				'titlePart1'     => array( 'type' => 'string', 'default' => 'Books for the moments when life — and work — ' ),
				'titleHighlight' => array( 'type' => 'string', 'default' => 'change.' ),
				'lead'           => array( 'type' => 'string', 'default' => 'Read. Reflect. Reframe. Move forward.' ),
				'copy'           => array( 'type' => 'string', 'default' => 'The Bridgeway36 eLibrary brings together practical guides, human-centered AI frameworks, career transition tools, and thought-provoking stories designed to help people navigate disruption with clarity, confidence, and purpose.' ),
				'micro'          => array( 'type' => 'string', 'default' => 'Featured this month · Human-Centered Evolution Index' ),
				'btn1Text'       => array( 'type' => 'string', 'default' => 'Explore the eLibrary →' ),
				'btn1Url'        => array( 'type' => 'string', 'default' => '' ),
				'btn2Text'       => array( 'type' => 'string', 'default' => 'View Membership' ),
				'btn2Url'        => array( 'type' => 'string', 'default' => '' ),
				'visualUrl'      => array( 'type' => 'string', 'default' => '' ),
				'badgeText'      => array( 'type' => 'string', 'default' => 'FEATURED READ · PDF eBOOK' ),
				'bookHeight'     => array( 'type' => 'number', 'default' => 480 ),
				'bookMaxWidth'   => array( 'type' => 'number', 'default' => 460 ),
				'bookObjectFit'  => array( 'type' => 'string', 'default' => 'contain' ),
			),
		) );

		// 3. Preview Books Section Block
		register_block_type( 'bridgeway/preview-books', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_preview_books_block' ),
			'attributes'      => array(
				'title'    => array( 'type' => 'string', 'default' => 'A Preview of What’s Inside' ),
				'subtitle' => array( 'type' => 'string', 'default' => 'These featured titles are the doorway — the complete eLibrary contains the broader Bridgeway36 collection.' ),
				'limit'    => array( 'type' => 'number', 'default' => 5 ),
			),
		) );

		// 4. One Library. Four Ways Forward Block
		register_block_type( 'bridgeway/four-ways', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_four_ways_block' ),
			'attributes'      => array(
				'title'      => array( 'type' => 'string', 'default' => 'One Library. Four Ways Forward.' ),
				'subtitle'   => array( 'type' => 'string', 'default' => 'The collection is organized around what people need most during change.' ),
				'item1Title' => array( 'type' => 'string', 'default' => 'GAIN INSIGHT' ),
				'item1Desc'  => array( 'type' => 'string', 'default' => 'Understand what is changing, what it means, and where you stand.' ),
				'item2Title' => array( 'type' => 'string', 'default' => 'BUILD RESILIENCE' ),
				'item2Desc'  => array( 'type' => 'string', 'default' => 'Strengthen confidence, emotional readiness, and your ability to adapt.' ),
				'item3Title' => array( 'type' => 'string', 'default' => 'FIND YOUR PATH' ),
				'item3Desc'  => array( 'type' => 'string', 'default' => 'Reframe your experience, clarify your value, and explore what comes next.' ),
				'item4Title' => array( 'type' => 'string', 'default' => 'TAKE ACTION' ),
				'item4Desc'  => array( 'type' => 'string', 'default' => 'Turn insight into practical decisions, preparation, and momentum.' ),
			),
		) );

		// 5. Go Beyond the Preview CTA Block
		register_block_type( 'bridgeway/cta-join', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_cta_join_block' ),
			'attributes'      => array(
				'title'     => array( 'type' => 'string', 'default' => 'Go beyond the preview.' ),
				'copy'      => array( 'type' => 'string', 'default' => 'The featured titles introduce the Bridgeway36 approach. Membership opens the complete eLibrary — a growing collection built for personal transition, workforce evolution, retirement, purpose, planning, and the human side of AI.' ),
				'btnText'   => array( 'type' => 'string', 'default' => 'Enter the eLibrary →' ),
				'btnUrl'    => array( 'type' => 'string', 'default' => '' ),
				'smallText' => array( 'type' => 'string', 'default' => 'Read online · Download selected eBooks · Explore the full collection' ),
			),
		) );

		// 6. Footer Block
		register_block_type( 'bridgeway/footer', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_footer_block' ),
			'attributes'      => array(
				'copyrightText' => array( 'type' => 'string', 'default' => 'Bridgeway36 Inc. · Educate · Empower · Evolve' ),
			),
		) );

		// 7. Checkout Block
		register_block_type( 'bridgeway/checkout', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_checkout_block' ),
			'attributes'      => array(
				'title'    => array( 'type' => 'string', 'default' => 'Complete Your Membership' ),
				'subtitle' => array( 'type' => 'string', 'default' => 'Unlock unlimited access to the complete digital library' ),
			),
		) );

		// 8. Membership Plans & Pricing Block
		register_block_type( 'bridgeway/pricing', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_pricing_block' ),
			'attributes'      => array(
				'title'    => array( 'type' => 'string', 'default' => 'Membership Plans' ),
				'subtitle' => array( 'type' => 'string', 'default' => 'Choose the plan that matches your learning and reading journey' ),
			),
		) );

		// 9. Member Account & Dashboard Block
		register_block_type( 'bridgeway/account', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_account_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'Member Dashboard' ),
			),
		) );

		// 10. Login Block
		register_block_type( 'bridgeway/login', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_login_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'Welcome Back' ),
			),
		) );

		// 11. Register Block
		register_block_type( 'bridgeway/register', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_register_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'Create Account' ),
			),
		) );

		// 12. Full Library Catalog Block
		register_block_type( 'bridgeway/library', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_library_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'eLibrary Catalog' ),
			),
		) );

		// 13. Book Carousel Slider Widget Block
		register_block_type( 'bridgeway/book-carousel', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_book_carousel_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'Featured Books' ),
			),
		) );

		// 14. Review Switcher Widget Block
		register_block_type( 'bridgeway/review-switcher', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_review_switcher_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'What Readers Say' ),
			),
		) );

		// 15. Membership Benefits Widget Block
		register_block_type( 'bridgeway/membership-widget', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_membership_widget_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'Membership Benefits' ),
			),
		) );

		// 16. Contact Form Widget Block
		register_block_type( 'bridgeway/contact', array(
			'api_version'     => 2,
			'category'        => 'bridgeway-blocks',
			'render_callback' => array( $this, 'render_contact_block' ),
			'attributes'      => array(
				'title' => array( 'type' => 'string', 'default' => 'Get in Touch' ),
			),
		) );
	}

	/**
	 * Render Callback: Header Block
	 */
	public function render_header_block( $attributes ) {
		$is_sticky    = ! empty( $attributes['isSticky'] );
		$brand_name   = isset( $attributes['brandName'] ) ? esc_html( $attributes['brandName'] ) : 'Bridgeway';
		$brand_suffix = isset( $attributes['brandSuffix'] ) ? esc_html( $attributes['brandSuffix'] ) : '36';
		$tagline      = isset( $attributes['tagline'] ) ? esc_html( $attributes['tagline'] ) : 'EDUCATE · EMPOWER · EVOLVE';
		$cta_text     = isset( $attributes['ctaText'] ) ? esc_html( $attributes['ctaText'] ) : '▣   eLibrary';
		$cta_url      = ! empty( $attributes['ctaUrl'] ) ? esc_url( $attributes['ctaUrl'] ) : ( function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'library' ) : home_url( '/library/' ) );

		ob_start();
		?>
		<header class="bw-header <?php echo $is_sticky ? 'is-sticky' : ''; ?>">
			<div>
				<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="bw-brand">
					<b><?php echo esc_html( $brand_name ); ?></b><?php echo esc_html( $brand_suffix ); ?>
				</a>
				<div class="bw-brand-tag"><?php echo esc_html( $tagline ); ?></div>
			</div>

			<!-- Desktop Navigation -->
			<nav class="bw-nav-desktop" aria-label="<?php esc_attr_e( 'Main Navigation', 'digital-library-membership' ); ?>">
				<a href="<?php echo esc_url( home_url( '/books/' ) ); ?>">Books ⌄</a>
				<a href="<?php echo esc_url( home_url( '/courses/' ) ); ?>">Courses ⌄</a>
				<a href="<?php echo esc_url( home_url( '/about/' ) ); ?>">About ⌄</a>
				<a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Contact</a>
				<a href="<?php echo esc_url( $cta_url ); ?>" class="bw-libbtn"><?php echo esc_html( $cta_text ); ?></a>
			</nav>

			<!-- Tablet Portrait & Mobile Drawer Trigger Button -->
			<button class="bw-drawer-toggle" type="button" aria-label="<?php esc_attr_e( 'Toggle Menu Drawer', 'digital-library-membership' ); ?>" aria-expanded="false">
				<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
					<path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"></path>
				</svg>
			</button>

			<!-- Mobile & Tablet Portrait Slide-out Drawer -->
			<div class="bw-drawer-overlay" aria-hidden="true"></div>
			<div class="bw-drawer" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Mobile Menu', 'digital-library-membership' ); ?>" aria-hidden="true">
				<div class="bw-drawer-header">
					<div>
						<div class="bw-brand" style="font-size: 28px;">
							<b><?php echo esc_html( $brand_name ); ?></b><?php echo esc_html( $brand_suffix ); ?>
						</div>
						<div class="bw-brand-tag" style="font-size: 8px;"><?php echo esc_html( $tagline ); ?></div>
					</div>
					<button type="button" class="bw-drawer-close" aria-label="<?php esc_attr_e( 'Close Drawer', 'digital-library-membership' ); ?>">✕</button>
				</div>
				<nav class="bw-drawer-nav">
					<a href="<?php echo esc_url( home_url( '/books/' ) ); ?>">Books</a>
					<a href="<?php echo esc_url( home_url( '/courses/' ) ); ?>">Courses</a>
					<a href="<?php echo esc_url( home_url( '/about/' ) ); ?>">About</a>
					<a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Contact</a>
				</nav>
				<div class="bw-drawer-footer">
					<a href="<?php echo esc_url( $cta_url ); ?>" class="bw-libbtn"><?php echo esc_html( $cta_text ); ?></a>
				</div>
			</div>
		</header>
		<?php
		return ob_get_clean();
	}

	/**
	 * Render Callback: Hero Block (Carousel with Bottom Dot Navigator)
	 */
	public function render_hero_block( $attributes ) {
		$eyebrow         = isset( $attributes['eyebrow'] ) ? esc_html( $attributes['eyebrow'] ) : 'BRIDGEWAY36 eLIBRARY';
		$title_part1     = isset( $attributes['titlePart1'] ) ? esc_html( $attributes['titlePart1'] ) : 'Books for the moments when life — and work — ';
		$title_highlight = isset( $attributes['titleHighlight'] ) ? esc_html( $attributes['titleHighlight'] ) : 'change.';
		$lead            = isset( $attributes['lead'] ) ? esc_html( $attributes['lead'] ) : 'Read. Reflect. Reframe. Move forward.';
		$copy            = isset( $attributes['copy'] ) ? esc_html( $attributes['copy'] ) : 'The Bridgeway36 eLibrary brings together practical guides, human-centered AI frameworks, career transition tools, and thought-provoking stories designed to help people navigate disruption with clarity, confidence, and purpose.';
		$micro           = isset( $attributes['micro'] ) ? esc_html( $attributes['micro'] ) : 'Featured this month · Human-Centered Evolution Index';
		$btn1_text       = isset( $attributes['btn1Text'] ) ? esc_html( $attributes['btn1Text'] ) : 'Explore the eLibrary →';
		$btn1_url        = ! empty( $attributes['btn1Url'] ) ? esc_url( $attributes['btn1Url'] ) : ( function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'library' ) : home_url( '/library/' ) );
		$btn2_text       = isset( $attributes['btn2Text'] ) ? esc_html( $attributes['btn2Text'] ) : 'View Membership';
		$btn2_url        = ! empty( $attributes['btn2Url'] ) ? esc_url( $attributes['btn2Url'] ) : ( function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'pricing' ) : home_url( '/pricing/' ) );
		$visual_url      = ! empty( $attributes['visualUrl'] ) ? esc_url( $attributes['visualUrl'] ) : 'https://dev-bridgeway36.pantheonsite.io/wp-content/uploads/2026/07/the-ai-job-shift.png';
		$badge_text      = isset( $attributes['badgeText'] ) ? esc_html( $attributes['badgeText'] ) : 'FEATURED READ · PDF eBOOK';

		$slides = array(
			array(
				'eyebrow'         => $eyebrow,
				'title_part1'     => $title_part1,
				'title_highlight' => $title_highlight,
				'lead'            => $lead,
				'copy'            => $copy,
				'micro'           => $micro,
				'btn1_text'       => $btn1_text,
				'btn1_url'        => $btn1_url,
				'btn2_text'       => $btn2_text,
				'btn2_url'        => $btn2_url,
				'visual_url'      => $visual_url,
				'badge_text'      => $badge_text,
			),
			array(
				'eyebrow'         => 'HUMAN-CENTERED AI FRAMEWORKS',
				'title_part1'     => 'Frameworks for navigating disruption with ',
				'title_highlight' => 'clarity.',
				'lead'            => 'Practical pathways from concept to execution.',
				'copy'            => 'Explore curated research, generative AI readiness assessments, and organizational blueprints crafted for leaders, teams, and professionals adapting to the intelligence age.',
				'micro'           => 'Special Release · Transition Readiness Index™',
				'btn1_text'       => 'Explore Frameworks →',
				'btn1_url'        => function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'library' ) : home_url( '/library/' ),
				'btn2_text'       => 'View Membership',
				'btn2_url'        => function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'pricing' ) : home_url( '/pricing/' ),
				'visual_url'      => 'https://dev-bridgeway36.pantheonsite.io/wp-content/uploads/2026/07/unnamed-1.jpg',
				'badge_text'      => 'TRANSITION FRAMEWORK · GUIDE',
			),
			array(
				'eyebrow'         => 'CAREER REINVENTION & PURPOSE',
				'title_part1'     => 'Prepare your Plan B and build something of ',
				'title_highlight' => 'your own.',
				'lead'            => 'Turn experience into enduring value.',
				'copy'            => 'Discover tested strategies to launch independent ventures, build advisory practices, and translate decades of institutional wisdom into self-sustaining momentum.',
				'micro'           => 'Essential Reading · Bridgeway to Business',
				'btn1_text'       => 'Start Your Journey →',
				'btn1_url'        => function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'library' ) : home_url( '/library/' ),
				'btn2_text'       => 'View Membership',
				'btn2_url'        => function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'pricing' ) : home_url( '/pricing/' ),
				'visual_url'      => 'https://dev-bridgeway36.pantheonsite.io/wp-content/uploads/2026/07/unnamed-2.jpg',
				'badge_text'      => 'ENTREPRENEURSHIP · MASTERCLASS',
			),
		);

		$book_height = ! empty( $attributes['bookHeight'] ) ? max( 200, intval( $attributes['bookHeight'] ) ) : 480;
		$book_width  = ! empty( $attributes['bookMaxWidth'] ) ? max( 200, intval( $attributes['bookMaxWidth'] ) ) : 460;
		$book_fit    = ! empty( $attributes['bookObjectFit'] ) ? sanitize_text_field( $attributes['bookObjectFit'] ) : 'contain';

		ob_start();
		?>
		<div class="bw-hero-carousel-wrap" style="--bw-hero-book-height: <?php echo esc_attr( $book_height ); ?>px; --bw-hero-book-width: <?php echo esc_attr( $book_width ); ?>px; --bw-hero-book-fit: <?php echo esc_attr( $book_fit ); ?>;">
			<div class="swiper bw-hero-swiper" data-autoplay="true" data-delay="5000">
				<div class="swiper-wrapper">
					<?php foreach ( $slides as $s ) : ?>
						<div class="swiper-slide bw-hero-slide">
							<section class="bw-hero">
								<div>
									<span class="bw-eyebrow"><?php echo esc_html( $s['eyebrow'] ); ?></span>
									<h1><?php echo esc_html( $s['title_part1'] ); ?><em><?php echo esc_html( $s['title_highlight'] ); ?></em></h1>
									<p class="bw-lead"><?php echo esc_html( $s['lead'] ); ?></p>
									<p class="bw-copy"><?php echo esc_html( $s['copy'] ); ?></p>
									<div class="bw-micro"><?php echo esc_html( $s['micro'] ); ?></div>
									<div class="bw-cta">
										<a href="<?php echo esc_url( $s['btn1_url'] ); ?>" class="bw-btn bw-btn-primary"><?php echo esc_html( $s['btn1_text'] ); ?></a>
										<a href="<?php echo esc_url( $s['btn2_url'] ); ?>" class="bw-btn bw-btn-secondary"><?php echo esc_html( $s['btn2_text'] ); ?></a>
									</div>
								</div>
								<div class="bw-hero-visual">
									<img src="<?php echo esc_url( $s['visual_url'] ); ?>" alt="<?php echo esc_attr( $s['badge_text'] ); ?>" loading="lazy">
									<div class="bw-badge"><?php echo esc_html( $s['badge_text'] ); ?></div>
								</div>
							</section>
						</div>
					<?php endforeach; ?>
				</div>
				<!-- Bottom Dot Navigator -->
				<div class="swiper-pagination bw-hero-pagination"></div>
			</div>
			<!-- Navigation Arrows -->
			<button type="button" class="bw-hero-arrow bw-hero-arrow-prev" aria-label="<?php esc_attr_e( 'Previous Hero Slide', 'digital-library-membership' ); ?>">‹</button>
			<button type="button" class="bw-hero-arrow bw-hero-arrow-next" aria-label="<?php esc_attr_e( 'Next Hero Slide', 'digital-library-membership' ); ?>">›</button>
		</div>
		<?php
		return ob_get_clean();
	}

	/**
	 * Render Callback: Preview Books Block (Touch Slider with Bottom Dots)
	 */
	public function render_preview_books_block( $attributes ) {
		$title    = isset( $attributes['title'] ) ? esc_html( $attributes['title'] ) : 'A Preview of What’s Inside';
		$subtitle = isset( $attributes['subtitle'] ) ? esc_html( $attributes['subtitle'] ) : 'These featured titles are the doorway — the complete eLibrary contains the broader Bridgeway36 collection.';
		$limit    = isset( $attributes['limit'] ) ? max( 1, intval( $attributes['limit'] ) ) : 10;

		// Fetch preview books marked with allow_preview = 1
		$books = array();
		if ( ! class_exists( 'DLM_Books_Helper' ) && defined( 'DLM_PATH' ) && file_exists( DLM_PATH . 'includes/class-dlm-home-widgets.php' ) ) {
			require_once DLM_PATH . 'includes/class-dlm-home-widgets.php';
		}
		if ( class_exists( 'DLM_Books_Helper' ) && method_exists( 'DLM_Books_Helper', 'get_preview_books' ) ) {
			$books = DLM_Books_Helper::get_preview_books( $limit );
		}

		ob_start();
		?>
		<section class="bw-section bw-preview-section">
			<h2><?php echo esc_html( $title ); ?></h2>
			<p class="bw-sub"><?php echo esc_html( $subtitle ); ?></p>
			
			<div class="bw-preview-carousel-wrap">
				<div class="swiper bw-preview-swiper" data-slides="5">
					<div class="swiper-wrapper">
						<?php if ( ! empty( $books ) ) : ?>
							<?php foreach ( $books as $bk ) : 
								$book_id   = isset( $bk['id'] ) ? intval( $bk['id'] ) : 0;
								$cover     = ! empty( $bk['cover_image_url'] ) ? $bk['cover_image_url'] : 'https://dev-bridgeway36.pantheonsite.io/wp-content/uploads/2026/07/the-ai-job-shift.png';
								$category  = ! empty( $bk['category'] ) ? $bk['category'] : 'Digital Book';
								$btn_label = ! empty( $bk['button_label'] ) ? $bk['button_label'] : ( ( strpos( strtolower( $category ), 'framework' ) !== false ) ? 'Preview Framework →' : 'Preview Book →' );
								
								// Target reader endpoint URL
								$read_link = home_url( "/read/{$book_id}/" );
								if ( ! empty( $bk['read_url'] ) && '#' !== $bk['read_url'] ) {
									$read_link = $bk['read_url'];
								}
							?>
								<div class="swiper-slide bw-preview-slide">
									<article class="bw-card" data-book-id="<?php echo esc_attr( $book_id ); ?>">
										<div class="bw-label"><?php echo esc_html( $category ); ?></div>
										<div class="bw-cover">
											<img src="<?php echo esc_url( $cover ); ?>" alt="<?php echo esc_attr( $bk['title'] ); ?>" loading="lazy">
										</div>
										<h3><?php echo esc_html( $bk['title'] ); ?></h3>
										<p><?php echo esc_html( wp_trim_words( $bk['description'], 16, '...' ) ); ?></p>
										<a href="<?php echo esc_url( $read_link ); ?>" class="bw-card-link">
											<?php echo esc_html( $btn_label ); ?>
										</a>
									</article>
								</div>
							<?php endforeach; ?>
						<?php endif; ?>
					</div>
					<!-- Bottom Dot Navigator for Preview Books -->
					<div class="swiper-pagination bw-preview-pagination"></div>
				</div>

				<!-- Slider Navigation Arrows -->
				<button type="button" class="bw-preview-arrow bw-preview-arrow-prev" aria-label="<?php esc_attr_e( 'Previous Books', 'digital-library-membership' ); ?>">‹</button>
				<button type="button" class="bw-preview-arrow bw-preview-arrow-next" aria-label="<?php esc_attr_e( 'Next Books', 'digital-library-membership' ); ?>">›</button>
			</div>
		</section>
		<?php
		return ob_get_clean();
	}

	/**
	 * Render Callback: Four Ways Forward Block
	 */
	public function render_four_ways_block( $attributes ) {
		$title       = isset( $attributes['title'] ) ? esc_html( $attributes['title'] ) : 'One Library. Four Ways Forward.';
		$subtitle    = isset( $attributes['subtitle'] ) ? esc_html( $attributes['subtitle'] ) : 'The collection is organized around what people need most during change.';
		$item1_title = isset( $attributes['item1Title'] ) ? esc_html( $attributes['item1Title'] ) : 'GAIN INSIGHT';
		$item1_desc  = isset( $attributes['item1Desc'] ) ? esc_html( $attributes['item1Desc'] ) : 'Understand what is changing, what it means, and where you stand.';
		$item2_title = isset( $attributes['item2Title'] ) ? esc_html( $attributes['item2Title'] ) : 'BUILD RESILIENCE';
		$item2_desc  = isset( $attributes['item2Desc'] ) ? esc_html( $attributes['item2Desc'] ) : 'Strengthen confidence, emotional readiness, and your ability to adapt.';
		$item3_title = isset( $attributes['item3Title'] ) ? esc_html( $attributes['item3Title'] ) : 'FIND YOUR PATH';
		$item3_desc  = isset( $attributes['item3Desc'] ) ? esc_html( $attributes['item3Desc'] ) : 'Reframe your experience, clarify your value, and explore what comes next.';
		$item4_title = isset( $attributes['item4Title'] ) ? esc_html( $attributes['item4Title'] ) : 'TAKE ACTION';
		$item4_desc  = isset( $attributes['item4Desc'] ) ? esc_html( $attributes['item4Desc'] ) : 'Turn insight into practical decisions, preparation, and momentum.';

		ob_start();
		?>
		<section class="bw-path">
			<div class="bw-section" style="padding:0;">
				<h2><?php echo esc_html( $title ); ?></h2>
				<p class="bw-sub"><?php echo esc_html( $subtitle ); ?></p>
				<div class="bw-pathgrid">
					<div class="bw-pathitem">
						<div class="bw-circle" aria-hidden="true">⌖</div>
						<h4><?php echo esc_html( $item1_title ); ?></h4>
						<p><?php echo esc_html( $item1_desc ); ?></p>
					</div>
					<div class="bw-pathitem">
						<div class="bw-circle" aria-hidden="true">♡</div>
						<h4><?php echo esc_html( $item2_title ); ?></h4>
						<p><?php echo esc_html( $item2_desc ); ?></p>
					</div>
					<div class="bw-pathitem">
						<div class="bw-circle" aria-hidden="true">⌁</div>
						<h4><?php echo esc_html( $item3_title ); ?></h4>
						<p><?php echo esc_html( $item3_desc ); ?></p>
					</div>
					<div class="bw-pathitem">
						<div class="bw-circle" aria-hidden="true">↗</div>
						<h4><?php echo esc_html( $item4_title ); ?></h4>
						<p><?php echo esc_html( $item4_desc ); ?></p>
					</div>
				</div>
			</div>
		</section>
		<?php
		return ob_get_clean();
	}

	/**
	 * Render Callback: Join CTA Block
	 */
	public function render_cta_join_block( $attributes ) {
		$title      = isset( $attributes['title'] ) ? esc_html( $attributes['title'] ) : 'Go beyond the preview.';
		$copy       = isset( $attributes['copy'] ) ? esc_html( $attributes['copy'] ) : 'The featured titles introduce the Bridgeway36 approach. Membership opens the complete eLibrary — a growing collection built for personal transition, workforce evolution, retirement, purpose, planning, and the human side of AI.';
		$btn_text   = isset( $attributes['btnText'] ) ? esc_html( $attributes['btnText'] ) : 'Enter the eLibrary →';
		$btn_url    = ! empty( $attributes['btnUrl'] ) ? esc_url( $attributes['btnUrl'] ) : ( function_exists( 'dlm_get_page_url' ) ? dlm_get_page_url( 'library' ) : home_url( '/library/' ) );
		$small_text = isset( $attributes['smallText'] ) ? esc_html( $attributes['smallText'] ) : 'Read online · Download selected eBooks · Explore the full collection';

		ob_start();
		?>
		<section class="bw-join">
			<div>
				<h2><?php echo esc_html( $title ); ?></h2>
				<p><?php echo esc_html( $copy ); ?></p>
			</div>
			<div class="bw-right">
				<a href="<?php echo esc_url( $btn_url ); ?>" class="bw-btn"><?php echo esc_html( $btn_text ); ?></a>
				<small><?php echo esc_html( $small_text ); ?></small>
			</div>
		</section>
		<?php
		return ob_get_clean();
	}

	/**
	 * Render Callback: Footer Block
	 */
	public function render_footer_block( $attributes ) {
		$copyright = isset( $attributes['copyrightText'] ) ? esc_html( $attributes['copyrightText'] ) : 'Bridgeway36 Inc. · Educate · Empower · Evolve';

		ob_start();
		?>
		<footer class="bw-footer">
			<?php echo esc_html( $copyright ); ?>
		</footer>
		<?php
		return ob_get_clean();
	}

	/**
	 * Ensure core frontend scripts and styles are enqueued for DLM blocks
	 */
	public function ensure_dlm_frontend_assets() {
		wp_enqueue_style( 'dlm-public-css', DLM_URL . 'public/css/dlm-public.css', array(), DLM_VERSION );
		wp_enqueue_style( 'dlm-google-fonts', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap', array(), DLM_VERSION );
		wp_enqueue_style( 'dlm-font-awesome', DLM_URL . 'admin/css/font-awesome.min.css', array(), '6.4.0' );
		wp_enqueue_script( 'dlm-tailwind', DLM_URL . 'admin/js/tailwindcss.js', array(), DLM_VERSION, false );
		wp_enqueue_script( 'dlm-public-js', DLM_URL . 'public/js/dlm-public.js', array( 'jquery' ), DLM_VERSION, true );
		if ( file_exists( DLM_PATH . 'public/css/dlm-home-widgets.css' ) ) {
			wp_enqueue_style( 'dlm-home-widgets-css', DLM_URL . 'public/css/dlm-home-widgets.css', array(), DLM_VERSION );
		}
	}

	/**
	 * Render Callback: Checkout Block
	 */
	public function render_checkout_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-checkout-wrapper py-6">' . do_shortcode( '[dlm_checkout]' ) . '</div>';
	}

	/**
	 * Render Callback: Pricing Block
	 */
	public function render_pricing_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-pricing-wrapper py-6">' . do_shortcode( '[dlm_pricing]' ) . '</div>';
	}

	/**
	 * Render Callback: Account Block
	 */
	public function render_account_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-account-wrapper py-6">' . do_shortcode( '[dlm_account]' ) . '</div>';
	}

	/**
	 * Render Callback: Login Block
	 */
	public function render_login_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		if ( is_user_logged_in() ) {
			return '<div class="dlm-auth-container-wrapper relative z-10 w-full max-w-[480px] mx-auto my-8 p-6 bg-white rounded-2xl border border-[#d8c3ad]/40 shadow-sm text-center">
				<p class="text-sm font-semibold text-[#1a1c1c] mb-3">' . esc_html__( 'You are currently logged in.', 'digital-library-membership' ) . '</p>
				<a href="' . esc_url( dlm_get_page_url( 'account' ) ) . '" class="inline-block px-5 py-2.5 bg-[#855300] text-white font-semibold rounded-xl text-xs hover:opacity-90 transition-all">' . esc_html__( 'Go to Member Dashboard', 'digital-library-membership' ) . '</a>
			</div>';
		}
		$public = class_exists( 'DLM' ) && isset( $GLOBALS['dlm'] ) && isset( $GLOBALS['dlm']->public ) ? $GLOBALS['dlm']->public : ( class_exists( 'DLM_Public' ) ? new DLM_Public( new DLM_DB(), new DLM_Checkout() ) : null );
		if ( $public && method_exists( $public, 'get_login_prompt_html' ) ) {
			return '<div class="dlm-block-login-wrapper py-8">' . $public->get_login_prompt_html( 'login' ) . '</div>';
		}
		return '<div class="dlm-block-login-wrapper py-8">' . do_shortcode( '[dlm_account]' ) . '</div>';
	}

	/**
	 * Render Callback: Register Block
	 */
	public function render_register_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		if ( is_user_logged_in() ) {
			return '<div class="dlm-auth-container-wrapper relative z-10 w-full max-w-[480px] mx-auto my-8 p-6 bg-white rounded-2xl border border-[#d8c3ad]/40 shadow-sm text-center">
				<p class="text-sm font-semibold text-[#1a1c1c] mb-3">' . esc_html__( 'You already have an active account.', 'digital-library-membership' ) . '</p>
				<a href="' . esc_url( dlm_get_page_url( 'account' ) ) . '" class="inline-block px-5 py-2.5 bg-[#855300] text-white font-semibold rounded-xl text-xs hover:opacity-90 transition-all">' . esc_html__( 'Go to Member Dashboard', 'digital-library-membership' ) . '</a>
			</div>';
		}
		$public = class_exists( 'DLM' ) && isset( $GLOBALS['dlm'] ) && isset( $GLOBALS['dlm']->public ) ? $GLOBALS['dlm']->public : ( class_exists( 'DLM_Public' ) ? new DLM_Public( new DLM_DB(), new DLM_Checkout() ) : null );
		if ( $public && method_exists( $public, 'get_login_prompt_html' ) ) {
			return '<div class="dlm-block-register-wrapper py-8">' . $public->get_login_prompt_html( 'register' ) . '</div>';
		}
		return '<div class="dlm-block-register-wrapper py-8">' . do_shortcode( '[dlm_account]' ) . '</div>';
	}

	/**
	 * Render Callback: Full Library Block
	 */
	public function render_library_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-library-wrapper">' . do_shortcode( '[dlm_library]' ) . '</div>';
	}

	/**
	 * Render Callback: Book Carousel Slider Widget Block
	 */
	public function render_book_carousel_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-carousel-wrapper my-6">' . do_shortcode( '[dlm_library_carousel]' ) . '</div>';
	}

	/**
	 * Render Callback: Review Switcher Widget Block
	 */
	public function render_review_switcher_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-reviews-wrapper my-6">' . do_shortcode( '[dlm_review_switcher]' ) . '</div>';
	}

	/**
	 * Render Callback: Membership Benefits Widget Block
	 */
	public function render_membership_widget_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-membership-widget-wrapper my-6">' . do_shortcode( '[dlm_membership]' ) . '</div>';
	}

	/**
	 * Render Callback: Contact Form Widget Block
	 */
	public function render_contact_block( $attributes ) {
		$this->ensure_dlm_frontend_assets();
		return '<div class="dlm-block-contact-wrapper my-6">' . do_shortcode( '[dlm_contact_form]' ) . '</div>';
	}

	/**
	 * Register Gutenberg Block Patterns for full-page templates
	 */
	public function register_block_patterns() {
		if ( ! function_exists( 'register_block_pattern_category' ) || ! function_exists( 'register_block_pattern' ) ) {
			return;
		}

		register_block_pattern_category(
			'digital-library-membership',
			array( 'label' => __( 'Digital Library Membership', 'digital-library-membership' ) )
		);

		// 1. Full Library Catalog Page Pattern
		register_block_pattern(
			'digital-library-membership/full-library',
			array(
				'title'       => __( 'DLM: Full Library Catalog Page', 'digital-library-membership' ),
				'description' => __( 'Full digital library catalog page with header, search & filter grid, featured carousel, join CTA, and footer.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/library /-->' . "\n" .
				                 '<!-- wp:bridgeway/book-carousel /-->' . "\n" .
				                 '<!-- wp:bridgeway/cta-join /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);

		// 2. Membership Plans & Pricing Page Pattern
		register_block_pattern(
			'digital-library-membership/pricing-plans',
			array(
				'title'       => __( 'DLM: Membership Plans & Pricing', 'digital-library-membership' ),
				'description' => __( 'Complete pricing plans page with header, monthly/yearly tiers, member reviews, and footer.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/pricing /-->' . "\n" .
				                 '<!-- wp:bridgeway/review-switcher /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);

		// 3. Checkout & Payment Page Pattern
		register_block_pattern(
			'digital-library-membership/checkout',
			array(
				'title'       => __( 'DLM: Secure Checkout Page', 'digital-library-membership' ),
				'description' => __( 'Secure payment checkout page with Stripe, PayPal, and manual payment gateways.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/checkout /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);

		// 4. Member Account & Dashboard Page Pattern
		register_block_pattern(
			'digital-library-membership/account-dashboard',
			array(
				'title'       => __( 'DLM: Member Account Dashboard', 'digital-library-membership' ),
				'description' => __( 'User account page displaying active subscriptions, reading progress, and profile details.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/account /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);

		// 5. Member Login Page Pattern
		register_block_pattern(
			'digital-library-membership/login',
			array(
				'title'       => __( 'DLM: Member Sign In Page', 'digital-library-membership' ),
				'description' => __( 'Clean login page with Google and Apple single sign-on buttons.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/login /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);

		// 6. Member Registration Page Pattern
		register_block_pattern(
			'digital-library-membership/register',
			array(
				'title'       => __( 'DLM: Member Registration Page', 'digital-library-membership' ),
				'description' => __( 'New member registration page with instant account creation.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/register /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);

		// 7. Interactive Widgets Showcase Page Pattern
		register_block_pattern(
			'digital-library-membership/widgets-showcase',
			array(
				'title'       => __( 'DLM: All Widgets Showcase Page', 'digital-library-membership' ),
				'description' => __( 'Showcases all digital library interactive widgets: Carousel, Membership, Reviews, and Contact Form.', 'digital-library-membership' ),
				'categories'  => array( 'digital-library-membership' ),
				'content'     => '<!-- wp:bridgeway/header /-->' . "\n" .
				                 '<!-- wp:bridgeway/book-carousel /-->' . "\n" .
				                 '<!-- wp:bridgeway/membership-widget /-->' . "\n" .
				                 '<!-- wp:bridgeway/review-switcher /-->' . "\n" .
				                 '<!-- wp:bridgeway/contact /-->' . "\n" .
				                 '<!-- wp:bridgeway/footer /-->',
			)
		);
	}
}

// Instantiate blocks engine
DLM_Gutenberg_Blocks::instance();
