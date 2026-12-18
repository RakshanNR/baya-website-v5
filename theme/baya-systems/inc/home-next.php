<?php
/**
 * Home-next (16 Dec 2026): the new home page with the user's seven approved patterns, built as a draft-safe page next to the
 * live front page (slug home-next, published, noindex and out of the sitemap through _baya_noindex, read by inc/seo.php).
 * Ops swaps it in later; nothing here touches the front page.
 *
 * setup/build-home-next.py writes the markup (assets/home-next/home-next.html: every claim is real HTML) and leaves one empty
 * e-div-block on the page; this file renders the markup into it, server side, fills <!--hn:latest--> with the
 * three newest posts, and loads assets/css/baya-home-next.css + assets/js/baya-home-next.js on this page only.
 * The chip film is the same file and poster as inc/chipfilm.php (uploads/2026/12/chip-assembly-scrub.mp4), unchanged.
 */
defined( 'ABSPATH' ) || exit;

function baya_hn_is_page() {
	$id = is_page() ? get_queried_object_id() : 0;
	return $id && get_post_meta( $id, '_baya_home_next', true ); // flag set by setup/build-home-next.py
}

// The three newest posts (press releases, blog, podcasts; SPEC §3.1 S11): not coverage that links out, not event listings and
// not local placeholders.
function baya_hn_latest() {
	$skip  = array_values( array_filter( array_map( fn( $s ) => ( $t = get_category_by_slug( $s ) ) ? (int) $t->term_id : 0, [ 'in-the-news', 'events' ] ) ) );
	$posts = get_posts( [ 'post_type' => 'post', 'post_status' => 'publish', 'numberposts' => 3, 'orderby' => 'date', 'order' => 'DESC',
		'category__not_in' => $skip, 'meta_query' => [ [ 'key' => '_baya_placeholder', 'compare' => 'NOT EXISTS' ] ] ] );
	$out = '';
	foreach ( $posts as $i => $p ) {
		$img  = function_exists( 'baya_post_image_id' ) ? ( (int) get_post_thumbnail_id( $p ) ?: baya_post_image_id( $p ) ) : (int) get_post_thumbnail_id( $p );
		$kind = function_exists( 'baya_post_kind' ) ? baya_post_kind( $p ) : '';
		$id   = 'hn-n' . ( $i + 1 );
		$out .= '<a class="hn-cell hn-news" href="' . esc_url( get_permalink( $p ) ) . '" aria-labelledby="' . $id . '"><div class="hn-news-media">'
			. ( $img ? wp_get_attachment_image( $img, 'medium_large', false, [ 'loading' => 'lazy', 'decoding' => 'async', 'alt' => '', 'sizes' => '(min-width: 1200px) 31vw, (min-width: 810px) 50vw, 100vw' ] ) : '' )
			. '</div><div class="hn-news-text"><p class="hn-news-meta">' . ( $kind ? '<span class="hn-cap">' . esc_html( $kind ) . '</span>' : '' )
			. '<span class="hn-label"><time datetime="' . esc_attr( get_the_date( 'c', $p ) ) . '">' . esc_html( get_the_date( 'M j, Y', $p ) ) . '</time></span></p>'
			. '<h3 class="hn-h4 hn-news-t" id="' . $id . '">' . esc_html( get_the_title( $p ) ) . '</h3>'
			. '<span class="hn-link">Read more<span aria-hidden="true">&nbsp;→</span></span></div></a>';
	}
	return $out;
}

add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) || ! baya_hn_is_page() ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		$file = get_stylesheet_directory() . '/assets/home-next/home-next.html';
		if ( ! is_readable( $file ) ) {
			return $html;
		}
		$part = str_replace( '<!--hn:latest-->', baya_hn_latest(), (string) file_get_contents( $file ) );
		$part = str_replace( '="/wp-content/', '="' . esc_url( content_url() ) . '/', $part );
		// the page's one empty Elementor block becomes the home (setup/build-home-next.py leaves nothing else in the document)
		return preg_replace_callback( '#(<div data-elementor-type="wp-page"[^>]*>)\s*<div[^>]*>\s*</div>#', fn( $m ) => $m[1] . '<div class="c-homenext">' . $part . '</div>', $html, 1 );
	} );
}, 3 );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! baya_hn_is_page() ) {
		return;
	}
	$u = get_stylesheet_directory_uri() . '/assets/';
	$d = get_stylesheet_directory() . '/assets/';
	wp_enqueue_style( 'baya-home-next', $u . 'css/baya-home-next.css', [ 'baya-pages' ], filemtime( $d . 'css/baya-home-next.css' ) );
	wp_enqueue_script( 'baya-home-next', $u . 'js/baya-home-next.js', [], filemtime( $d . 'js/baya-home-next.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
}, 25 );

// The hero's first paint is the film poster: fetch it early.
add_action( 'wp_head', function () {
	if ( baya_hn_is_page() ) {
		printf( '<link rel="preload" as="image" href="%s" fetchpriority="high">' . "\n", esc_url( wp_upload_dir()['baseurl'] . '/2026/12/chip-assembly-poster.jpg' ) );
	}
}, 2 );

add_filter( 'body_class', function ( $c ) {
	return baya_hn_is_page() ? array_merge( $c, [ 'baya-home-next' ] ) : $c;
} );
