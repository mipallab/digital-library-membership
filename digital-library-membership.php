<?php
/**
 * The plugin bootstrap file
 *
 * This file is read by WordPress to generate the plugin information in the plugin
 * admin area. This file also includes all of the dependencies used by the plugin,
 * registers the activation and deactivation functions, and defines a function
 * that starts the plugin.
 *
 * @link              https://profiles.wordpress.org/mipallab123
 * @since             2.5.0
 * @package           DLM
 *
 * @wordpress-plugin
 * Plugin Name:       Digital Library Membership
 * Plugin URI:        https://profiles.wordpress.org/mipallab123/digital-library-membership
 * Description:       A premium, secure subscription membership plugin to read digital books frontend with physical page-flip feel, native Elementor fluid motion widgets, touch carousels, and addons.
 * Version:           3.3.2
 * Author:            Majadul Islam Pallab
 * Author URI:        https://profiles.wordpress.org/mipallab123
 * License:           GPL-2.0+
 * License URI:       http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:       digital-library-membership
 * Domain Path:       /languages
 * Requires at least: 6.2
 * Requires PHP:      8.1
 * Tested up to:      7.1
 * Elementor tested up to: 3.25.0
 */

// If this file is called directly, abort.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Define Plugin Constants
 */
define( 'DLM_VERSION', '3.3.2' );
define( 'DLM_PATH', plugin_dir_path( __FILE__ ) );
define( 'DLM_URL', plugin_dir_url( __FILE__ ) );

// Setup uploads path for protected documents
$digital_library_membership_upload_dir = wp_upload_dir();
define( 'DLM_PROTECTED_DIR', $digital_library_membership_upload_dir['basedir'] . '/dlm-protected-books' );
define( 'DLM_PROTECTED_URL', $digital_library_membership_upload_dir['baseurl'] . '/dlm-protected-books' );

/**
 * Register Autoloader for namespaces (PSR-4-like loading for includes & widgets)
 */
spl_autoload_register( function ( $class ) {
	// Only load classes with DLM prefix
	if ( strpos( $class, 'DLM' ) !== 0 ) {
		return;
	}

	if ( $class === 'DLM' ) {
		$file_name = 'class-dlm.php';
	} else {
		// Convert class name to file path format: DLM_Admin -> class-dlm-admin.php
		$class_name = str_replace( 'DLM_', '', $class );
		$file_name  = 'class-dlm-' . strtolower( str_replace( '_', '-', $class_name ) ) . '.php';
	}
	
	// Check includes directory first, then widgets, then public directory
	$file_path  = DLM_PATH . 'includes/' . $file_name;
	if ( ! file_exists( $file_path ) ) {
		$file_path = DLM_PATH . 'includes/widgets/' . $file_name;
	}
	if ( ! file_exists( $file_path ) ) {
		$file_path = DLM_PATH . 'includes/blocks/' . $file_name;
	}
	if ( ! file_exists( $file_path ) ) {
		$file_path = DLM_PATH . 'public/' . $file_name;
	}

	if ( file_exists( $file_path ) ) {
		require_once $file_path;
	}
} );

/**
 * The code that runs during plugin activation.
 */
function digital_library_membership_activate() {
	require_once DLM_PATH . 'includes/class-dlm-activator.php';
	DLM_Activator::activate();

	// Schedule daily subscription expiry warning
	if ( ! wp_next_scheduled( 'dlm_daily_subscription_check' ) ) {
		wp_schedule_event( time(), 'daily', 'dlm_daily_subscription_check' );
	}

	// Schedule hourly check for scheduled books
	if ( ! wp_next_scheduled( 'dlm_check_scheduled_books' ) ) {
		wp_schedule_event( time(), 'hourly', 'dlm_check_scheduled_books' );
	}

	// Schedule daily cleanup for stale pending orders (24 hours)
	if ( ! wp_next_scheduled( 'dlm_cleanup_stale_orders' ) ) {
		wp_schedule_event( time(), 'daily', 'dlm_cleanup_stale_orders' );
	}
}

/**
 * The code that runs during plugin deactivation.
 */
function digital_library_membership_deactivate() {
	require_once DLM_PATH . 'includes/class-dlm-deactivator.php';
	DLM_Deactivator::deactivate();
}

register_activation_hook( __FILE__, 'digital_library_membership_activate' );
register_deactivation_hook( __FILE__, 'digital_library_membership_deactivate' );

/**
 * Initialize Composer Autoloader if available
 */
if ( file_exists( DLM_PATH . 'vendor/autoload.php' ) ) {
	require_once DLM_PATH . 'vendor/autoload.php';
}

/**
 * Begins execution of the plugin.
 */
function digital_library_membership_run() {
	// Instantiate core plugin class
	$plugin = new DLM();
	$GLOBALS['digital_library_membership'] = $plugin;
	$GLOBALS['dlm'] = $plugin; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- Backwards compatibility for existing extensions/blocks.
	$plugin->run();

	// Instantiate header navigation widget manager
	$header_nav = new DLM_Header_Nav();
	$header_nav->init();

	// Instantiate Bridgeway Gutenberg Blocks Engine
	require_once DLM_PATH . 'includes/blocks/class-dlm-gutenberg-blocks.php';

	// Initialize GitHub update checker
	$github_token = defined( 'DLM_GITHUB_TOKEN' ) ? DLM_GITHUB_TOKEN : get_option( 'dlm_github_token', '' );
	DLM_Updater::init(
		__FILE__,
		'https://github.com/mipallab/digital-library-membership',
		'digital-library-membership',
		$github_token
	);
}
digital_library_membership_run();
