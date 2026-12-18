<?php
/**
 * Baya v5 (17 Dec 2026): the agency proposal site (10 pages) rebuilt in our visual language, served by WordPress.
 *
 * Source of truth: WordPress/v5/ (src/ = proposal HTML, brand.py = our language transform, wp.py = writes the parts here).
 * A page carries post meta _baya_v5 = <proposal slug> (index, technology, products, …). For those pages this file prints the
 * whole document itself: our <head> (wp_head(): title, description, canonical, Open Graph, JSON-LD from inc/seo.php, GA4
 * from inc/analytics.php), then the proposal's nav, the page body and footer from assets/v5/parts/, and assets/v5/js/site.js.
 * No Elementor or 4.0 theme CSS/JS loads on these pages, so nothing fights the v5 layout.
 */
defined( 'ABSPATH' ) || exit;

function baya_v5_slug() {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return '';
	}
	$id = is_front_page() ? (int) get_option( 'page_on_front' ) : ( is_page() ? get_queried_object_id() : 0 );
	return $id ? (string) get_post_meta( $id, '_baya_v5', true ) : '';
}

function baya_v5_part( $name ) {
	$f = get_stylesheet_directory() . '/assets/v5/parts/' . $name . '.html';
	if ( ! is_readable( $f ) ) {
		return '';
	}
	$u = get_stylesheet_directory_uri() . '/assets/v5/';
	return str_replace( [ '{{V5}}', '{{HOME}}' ], [ esc_url( $u ), esc_url( home_url( '/' ) ) ], (string) file_get_contents( $f ) );
}

// Only our files on v5 pages: drop every other style and script (Elementor, 4.0 theme), keep what wp_head needs for SEO/GA4.
add_action( 'wp_enqueue_scripts', function () {
	if ( ! baya_v5_slug() ) {
		return;
	}
	global $wp_styles, $wp_scripts;
	foreach ( (array) $wp_styles->queue as $h ) {
		wp_dequeue_style( $h );
	}
	foreach ( (array) $wp_scripts->queue as $h ) {
		wp_dequeue_script( $h );
	}
	$u = get_stylesheet_directory_uri() . '/assets/v5/';
	$d = get_stylesheet_directory() . '/assets/v5/';
	wp_enqueue_style( 'baya-v5-site', $u . 'css/site.css', [], filemtime( $d . 'css/site.css' ) );
	wp_enqueue_style( 'baya-v5', $u . 'css/baya-v5.css', [ 'baya-v5-site' ], filemtime( $d . 'css/baya-v5.css' ) );
	wp_enqueue_script( 'baya-v5', $u . 'js/site.js', [], filemtime( $d . 'js/site.js' ), [ 'in_footer' => true ] );
	wp_add_inline_script( 'baya-v5', 'window.BAYA_V5_IMG=' . wp_json_encode( $u . 'img/' ) . ';', 'before' );
}, 9999 );

// The 4.0 pages and listings the proposal folds into sections always 301 to that section (redirects.json v5_fold, written by
// WordPress/v5/wp.py), even where WordPress would still answer (section listings such as /newsroom/ or /blog/).
add_action( 'template_redirect', function () {
	$f = get_stylesheet_directory() . '/redirects.json';
	$r = is_readable( $f ) ? json_decode( (string) file_get_contents( $f ), true ) : [];
	$path = trailingslashit( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH ) ); // phpcs:ignore
	if ( ! empty( $r['v5_fold'][ $path ] ) ) {
		wp_safe_redirect( home_url( $r['v5_fold'][ $path ] ), 301 );
		exit;
	}
}, 0 );

// Lean head on v5 pages: no emoji loader, no feed/RSD/shortlink extras.
add_action( 'template_redirect', function () {
	if ( baya_v5_slug() ) {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_action( 'wp_head', 'feed_links_extra', 3 );
		remove_action( 'wp_head', 'rsd_link' );
		remove_action( 'wp_head', 'wp_shortlink_wp_head', 10 );
	}
}, 1 );

add_filter( 'show_admin_bar', fn( $show ) => baya_v5_slug() ? false : $show );

add_action( 'wp_head', function () {
	if ( baya_v5_slug() ) {
		$u = get_stylesheet_directory_uri() . '/assets/v5/fonts/';
		$d = get_stylesheet_directory() . '/assets/v5/fonts/';
		// 18 Dec (type round): Inter is no longer used; preload the hero H1 (Poppins 600), Body (Manrope 500) and Eyebrow (Manrope 700)
		foreach ( [ 'poppins-latin-600-normal', 'manrope-latin-500-normal', 'manrope-latin-700-normal' ] as $f ) {
			if ( ! file_exists( $d . $f . '.woff2' ) ) { continue; } // preload only the faces the current build ships
			printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( $u . $f . '.woff2' ) );
		}
		// 18 Dec: the Baya mark (was the WeaveIP product icon ic-weave.webp). Files made by v5/brand.py favicon().
		$i = get_stylesheet_directory_uri() . '/assets/v5/img/';
		printf( '<link rel="icon" href="%s" type="image/svg+xml">' . "\n", esc_url( $i . 'favicon.svg' ) );
		printf( '<link rel="icon" href="%s" sizes="32x32" type="image/png">' . "\n", esc_url( $i . 'favicon-32.png' ) );
		printf( '<link rel="apple-touch-icon" href="%s">' . "\n", esc_url( $i . 'apple-touch-icon.png' ) );
	}
}, 1 );

add_action( 'template_redirect', function () {
	$slug = baya_v5_slug();
	if ( ! $slug ) {
		return;
	}
	$body = baya_v5_part( 'page-' . $slug );
	if ( '' === $body ) {
		return; // part missing: fall back to the normal template
	}
	// The 4.0 theme's output buffers (link maps, Elementor markup swaps) must not touch v5 markup: drop them all.
	while ( ob_get_level() > 0 ) {
		ob_end_clean();
	}
	status_header( 200 );
	?><!DOCTYPE html>
<html <?php language_attributes(); ?>><head>
<meta charset="<?php bloginfo( 'charset' ); ?>"><meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head><body data-page="<?php echo esc_attr( $slug ); ?>">
<?php
	echo baya_v5_part( 'nav-' . $slug ); // phpcs:ignore WordPress.Security.EscapeOutput -- our own built markup
	echo '<main>' . $body . '</main>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo baya_v5_part( 'footer' ); // phpcs:ignore WordPress.Security.EscapeOutput
	wp_footer();
	echo "\n</body></html>";
	exit;
}, 4 );

// Products on /products/ (one section each, from the proposal's own menu wording): JSON-LD nodes and the llms.txt product
// list read this (inc/seo.php), so each product keeps a citable URL (/products/#anchor) now that it has no page of its own.
function baya_v5_products() {
	return [
		'weaveip'      => [ 'Product', 'WeaveIP', 'Silicon-proven system IP for the best PPA.' ],
		'calico'       => [ 'Product', 'Calico', 'Non-coherent fabric IP: a high-bandwidth SoC backbone.' ],
		'cashmere'     => [ 'Product', 'Cashmere', 'Cache-coherent fabric IP: multi-level coherency at scale.' ],
		'chiffon-ai'   => [ 'Product', 'Chiffon-AI', 'Custom-protocol AI fabric IP: your protocol, AI multicast built in.' ],
		'neurascale'   => [ 'Product', 'NeuraScale', 'Scale-up/out switch fabric: non-blocking AI switching.' ],
		'd2d-ip'       => [ 'Product', 'D2D IP', 'Die-to-die chiplet IP: every protocol over one UCIe link.' ],
		'hardened'     => [ 'Product', 'Hardened Fabric', 'Hardened fabric solution, hardened in your node and flow.' ],
		'weaverpro'    => [ 'SoftwareApplication', 'WeaverPro', 'AI-first system software for the fastest time to market.' ],
		'fabricstudio' => [ 'SoftwareApplication', 'FabricStudio', 'Fabric architecture and design: spec to WeaveIP, deadlock-free.' ],
		'cachestudio'  => [ 'SoftwareApplication', 'CacheStudio', 'Cache and memory architecture from real workloads.' ],
		'systemstudio' => [ 'SoftwareApplication', 'SystemStudio', 'AI-first SoC integration: specs to a verified SoC at AI speed.' ],
	];
}
