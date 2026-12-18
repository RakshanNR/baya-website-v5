<?php
/**
 * Baya Systems 4.0, child theme of Hello Elementor.
 *
 * Holds the design system so every Elementor page shares it: self-hosted fonts, colour and spacing tokens,
 * the adaptive rem scale and element defaults (assets/css/baya-base.css). Page design lives in Elementor: global
 * variables and b- classes (docs/Design Tokens.md). The motion layer hooks onto the c- classes and is added next.
 */

defined( 'ABSPATH' ) || exit;

define( 'BAYA_THEME_VERSION', '0.1.0' );

// Design system after the parent's styles, so our tokens and components win.
add_action( 'wp_enqueue_scripts', function () {
	// Type variables (one size, line height, tracking and weight per text style; generated from setup/type.json).
	wp_enqueue_style( 'baya-type', get_stylesheet_directory_uri() . '/assets/css/baya-type.css', [], filemtime( get_stylesheet_directory() . '/assets/css/baya-type.css' ) );
	wp_enqueue_style( 'baya-base', get_stylesheet_directory_uri() . '/assets/css/baya-base.css', [ 'baya-type' ], filemtime( get_stylesheet_directory() . '/assets/css/baya-base.css' ) );
	// Inner-page patterns (setup/patterns.py).
	wp_enqueue_style( 'baya-pages', get_stylesheet_directory_uri() . '/assets/css/baya-pages.css', [ 'baya-base' ], filemtime( get_stylesheet_directory() . '/assets/css/baya-pages.css' ) );
}, 20 );

// Preload the two faces used above the fold; the rest load with font-display: swap.
add_action( 'wp_head', function () {
	$fonts = get_stylesheet_directory_uri() . '/assets/fonts/';
	foreach ( [ 'poppins-latin-600-normal', 'manrope-latin-500-normal' ] as $f ) {
		if ( function_exists( 'baya_v5_slug' ) && baya_v5_slug() ) { break; } // v5 pages preload their own fonts (inc/v5.php)
		printf( '<link rel="preload" href="%s%s.woff2" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( $fonts ), esc_attr( $f ) );
	}
	echo '<meta name="theme-color" content="#0A0A0B">' . "\n";
}, 1 );

// Hello Elementor's admin notifications call my.elementor.com with a site key, language and version.
// Keep that off everywhere this theme runs (local, staging and live).
add_filter( 'pre_http_request', function ( $pre, $args, $url ) {
	if ( is_string( $url ) && str_starts_with( $url, 'https://my.elementor.com/api/v1/notifications' ) ) {
		return new WP_Error( 'baya_blocked', 'Elementor notifications are disabled by the Baya Systems theme.' );
	}
	// WS Form only calls home when someone asks it to (support form, deactivation feedback, presets); keep those closed too.
	if ( is_string( $url ) && preg_match( '#^https://(cdn\.)?wsform\.com/plugin-support/#', $url ) ) {
		return new WP_Error( 'baya_blocked', 'WS Form support calls are disabled by the Baya Systems theme.' );
	}
	return $pre;
}, 10, 3 );

// Pages are designed in Elementor, so Hello's automatic page title is not wanted.
add_filter( 'hello_elementor_page_title', '__return_false' );

// Header and footer are Elementor container templates (built by setup/build-chrome.py, ids in baya_part_header and
// baya_part_footer). Hello calls our template-parts/header.php and footer.php when no Theme Builder header or footer exists.
function baya_site_part( $slot ) {
	$id = (int) get_option( "baya_part_{$slot}" );
	if ( $id && did_action( 'elementor/loaded' ) && 'publish' === get_post_status( $id ) ) {
		$html = \Elementor\Plugin::instance()->frontend->get_builder_content_for_display( $id, true );
		// The footer's [baya_footer_form] paragraph is a slot for the WS Form contact form (form id in baya_footer_form).
		$form = (int) get_option( 'baya_footer_form' );
		if ( $form && shortcode_exists( 'ws_form' ) ) {
			$html = preg_replace( '#<p[^>]*>\s*\[baya_footer_form\]\s*</p>#', '<div class="baya-form">' . do_shortcode( '[ws_form id="' . $form . '"]' ) . '</div>', $html );
		}
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput -- Elementor's rendered markup and WS Form's own output.
		return;
	}
	require get_template_directory() . "/template-parts/{$slot}.php";
}

// Elementor 4 gathers each document's class and style CSS while the <head> is printed; the header and footer render
// later in the body, so announce them early or their styles never load.
add_action( 'wp_enqueue_scripts', function () {
	foreach ( [ 'header', 'footer' ] as $slot ) {
		$id = (int) get_option( "baya_part_{$slot}" );
		if ( $id && did_action( 'elementor/loaded' ) ) {
			do_action( 'elementor/post/render', $id );
		}
	}
}, 1 );

// Header behaviour: solid once the page scrolls, and the Menu button on tablet and phone.
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_script( 'baya-chrome', get_stylesheet_directory_uri() . '/assets/js/baya-chrome.js', [], filemtime( get_stylesheet_directory() . '/assets/js/baya-chrome.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
	// Video player for .c-play links and the hero's Play video cursor (works without the motion layer).
	wp_enqueue_script( 'baya-media', get_stylesheet_directory_uri() . '/assets/js/baya-media.js', [], filemtime( get_stylesheet_directory() . '/assets/js/baya-media.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
	// Band lanes (.c-lanes): the band field drawn live on a canvas (careers hero). Runs with reduced motion too, as one still.
	wp_enqueue_script( 'baya-bands', get_stylesheet_directory_uri() . '/assets/js/baya-bands.js', [], filemtime( get_stylesheet_directory() . '/assets/js/baya-bands.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
	// Live Background (.c-bg, B12): a lazy WebGL liquid gradient over a static CSS gradient; off under reduced motion and low power.
	wp_enqueue_script( 'baya-bg', get_stylesheet_directory_uri() . '/assets/js/baya-bg.js', [], filemtime( get_stylesheet_directory() . '/assets/js/baya-bg.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
}, 20 );

// Motion layer: GSAP 3.15.0 (ScrollTrigger, SplitText) and Lenis 1.3.27, self-hosted in assets/js/vendor (see its README).
// Home page and every page (filter baya_motion_enabled). Off inside the Elementor editor.
add_action( 'wp_enqueue_scripts', function () {
	$in_editor = isset( $_GET['elementor-preview'] ) || ( did_action( 'elementor/loaded' ) && \Elementor\Plugin::$instance->preview->is_preview_mode() ); // phpcs:ignore WordPress.Security.NonceVerification
	if ( $in_editor || ! apply_filters( 'baya_motion_enabled', is_front_page() || is_page() ) ) {
		return;
	}
	$v   = get_stylesheet_directory_uri() . '/assets/js/vendor/';
	$opt = [ 'strategy' => 'defer', 'in_footer' => true ];
	wp_enqueue_style( 'lenis', get_stylesheet_directory_uri() . '/assets/css/vendor/lenis.css', [], '1.3.27' );
	wp_register_script( 'gsap', $v . 'gsap.min.js', [], '3.15.0', $opt );
	wp_register_script( 'gsap-scrolltrigger', $v . 'ScrollTrigger.min.js', [ 'gsap' ], '3.15.0', $opt );
	wp_register_script( 'gsap-splittext', $v . 'SplitText.min.js', [ 'gsap' ], '3.15.0', $opt );
	wp_register_script( 'lenis', $v . 'lenis.min.js', [], '1.3.27', $opt );
	wp_enqueue_script( 'baya-motion', get_stylesheet_directory_uri() . '/assets/js/baya-motion.js', [ 'gsap', 'gsap-scrolltrigger', 'gsap-splittext', 'lenis' ], filemtime( get_stylesheet_directory() . '/assets/js/baya-motion.js' ), $opt );
	// Where the scroll-played 3D frames live (uploads/baya/rack/d and /m, 108 WebP frames each).
	wp_add_inline_script( 'baya-motion', 'window.bayaMedia = ' . wp_json_encode( [ 'rack' => wp_upload_dir()['baseurl'] . '/baya/rack' ] ) . ';', 'before' );
	// Live 2D canvases (inner-page hero field, card visuals, sticky diagram). Runs with reduced motion too, as still frames.
	$dir = get_stylesheet_directory();
	if ( file_exists( $dir . '/assets/js/baya-fields.js' ) ) {
		wp_enqueue_style( 'baya-fields', get_stylesheet_directory_uri() . '/assets/css/baya-fields.css', [ 'baya-base' ], filemtime( $dir . '/assets/css/baya-fields.css' ) );
		wp_enqueue_script( 'baya-fields', get_stylesheet_directory_uri() . '/assets/js/baya-fields.js', [ 'baya-motion' ], filemtime( $dir . '/assets/js/baya-fields.js' ), $opt );
	}
	// Live hero diagrams (full-width panel): drawn into .c-diagram by variant (c-diagram-fabric, …).
	if ( file_exists( $dir . '/assets/js/baya-diagram.js' ) ) {
		wp_enqueue_style( 'baya-diagram', get_stylesheet_directory_uri() . '/assets/css/baya-diagram.css', [ 'baya-base' ], filemtime( $dir . '/assets/css/baya-diagram.css' ) );
		wp_enqueue_script( 'baya-diagram', get_stylesheet_directory_uri() . '/assets/js/baya-diagram.js', [], filemtime( $dir . '/assets/js/baya-diagram.js' ), $opt );
	}
}, 20 );

// Benefits radar (assets/js/radar, see its README): Baya vs the alternatives, design by design. Mounted into .c-radar.
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_page( apply_filters( 'baya_radar_pages', [ 'technology' ] ) ) ) {
		return;
	}
	$u   = get_stylesheet_directory_uri() . '/assets/js/radar/';
	$d   = get_stylesheet_directory() . '/assets/js/radar/';
	$opt = [ 'strategy' => 'defer', 'in_footer' => true ];
	wp_enqueue_script( 'baya-radar', $u . 'baya-radar.js', [], filemtime( $d . 'baya-radar.js' ), $opt );
	wp_enqueue_script( 'baya-radar-data', $u . 'data.js', [ 'baya-radar' ], filemtime( $d . 'data.js' ), $opt );
	wp_enqueue_script( 'baya-portfolio', $u . 'portfolio.js', [ 'baya-radar-data' ], filemtime( $d . 'portfolio.js' ), $opt );
	wp_add_inline_script( 'baya-portfolio', "document.querySelectorAll('.c-radar').forEach((el) => window.BayaPortfolio && BayaPortfolio.mount(el));" );
}, 30 );

// Search and sharing basics (title, description, Open Graph, JSON-LD); steps aside for an SEO plugin.
require get_stylesheet_directory() . '/inc/seo.php';

// Google Analytics 4 and its key events (not on localhost).
require get_stylesheet_directory() . '/inc/analytics.php';

// Inner pages: white pages, form slots, retired URLs.
require get_stylesheet_directory() . '/inc/pages.php';

// Shared page patterns: in-page anchors for c-id-<name> sections (uplift 24 Nov 2026).
require get_stylesheet_directory() . '/inc/patterns.php';

// Posts: the editorial template's slots and assets.
require get_stylesheet_directory() . '/inc/posts.php';
// Editorial sections (14 Dec 2026): Blog, Newsroom, Press Releases, In the News, Events; URLs, listings, events, press.
require get_stylesheet_directory() . '/inc/editorial.php';

// Home option: the Chip Assembly scroll film (8 Dec 2026).
require get_stylesheet_directory() . '/inc/chipfilm.php';

// Messaging rebuild (14 Dec 2026): TrafficPattern (SPEC §2), contact form, from-path links, ResourceFilter.
require get_stylesheet_directory() . '/inc/pattern.php';
require get_stylesheet_directory() . '/inc/messaging.php';

// Home-next (16 Dec 2026): the new home as a draft-safe noindex page (setup/build-home-next.py).
require get_stylesheet_directory() . '/inc/home-next.php';
require get_stylesheet_directory() . '/inc/v5.php';
if ( is_admin() ) {
	require get_stylesheet_directory() . '/inc/v5-setup.php'; // Tools → Baya v5 setup (page plan without Local push / SSH)
}
