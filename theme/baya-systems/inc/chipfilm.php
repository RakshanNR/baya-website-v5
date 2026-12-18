<?php
/**
 * Chip film (Home option, 8 Dec 2026): the home page told as one scroll-scrubbed film (Chip Assembly v1).
 * setup/build-home.py with BAYA_HOME_FILM=1 puts an empty e-div-block .c-chipfilm where the video hero was; this file renders
 * the stage (all-intra video, so seeking is instant) and the beats into it, server side, so every claim is real HTML.
 * baya-chipfilm.js scrubs the frames with the scroll and holds the camera on each beat while its copy shows.
 * Same beats and engine as the Framer component UP4_ChipFilm.tsx. Copy reused from the 4.0 homes; DRAFT until the AI messaging.
 * Frames index the 372-frame scrub of the final render (one-take oner, look B2, black, 1080p, 128 samples, 15 Dec; every 2nd of 744 frames; 10-shot cut kept as .bak-10shot).
 * Each hold frame shows a packet in flight. Preview kept as chip-assembly-scrub-preview.mp4.
 */
defined( 'ABSPATH' ) || exit;

function baya_chipfilm_beats() {
	// Messaging rebuild (14 Dec 2026, SPEC §3.1 S4): new copy, same 7 beats and frame ranges. D29 on beat 4.
	return apply_filters( 'baya_chipfilm_beats', [
		[ 'eyebrow' => 'The platform', 'lead' => 'One platform', 'claim' => 'from system concept to tape-out.', 'body' => 'Four stages. Each has its own product and hands its result to the next.', 'from' => 18, 'to' => 82 ],
		[ 'eyebrow' => 'Stage 1 · Architecture', 'lead' => 'Size the system', 'claim' => 'on your real workloads.', 'body' => 'CacheStudio models caches, memory and chiplet splits from your own traces.', 'from' => 82, 'to' => 131,
			'links' => [ [ 'CacheStudio', '/cachestudio/' ] ] ],
		[ 'eyebrow' => 'Stage 2 · Fabric design', 'lead' => 'Generate the fabric,', 'claim' => 'correct by construction.', 'body' => 'FabricStudio turns your specification into WeaveIP fabric RTL with no deadlocks.', 'from' => 131, 'to' => 198,
			'links' => [ [ 'FabricStudio', '/fabricstudio/' ] ] ],
		[ 'eyebrow' => 'Stage 3 · Integration', 'lead' => 'Connect every IP', 'claim' => 'from one system model.', 'body' => 'Integration RTL and test benches are generated from the model, and every change is checked.', 'from' => 198, 'to' => 246,
			'links' => [ [ 'WeaverPro', '/weaverpro/' ] ] ],
		[ 'eyebrow' => 'Stage 4 · Implementation', 'lead' => 'Close it in your node', 'claim' => 'and your own flow.', 'body' => 'Tiled, floorplan-aware fabric: physical design starts from a layout that fits.', 'from' => 246, 'to' => 306 ],
		[ 'eyebrow' => 'Start anywhere', 'lead' => 'Use one stage', 'claim' => 'or all four.', 'body' => 'Every product works on its own. Together they carry one model to tape-out.', 'from' => 306, 'to' => 358,
			'links' => [ [ 'See the platform', '/platform/' ] ] ],
		[ 'eyebrow' => 'Concept to tape-out', 'lead' => 'WeaverPro designs it.', 'claim' => 'WeaveIP delivers it.', 'from' => 358, 'to' => 358,
			'links' => [ [ 'Explore WeaverPro', '/weaverpro/' ], [ 'Explore WeaveIP', '/weaveip/' ] ] ],
	] );
}

function baya_chipfilm_markup( $first_tag = 'h1' ) {
	$up    = wp_upload_dir()['baseurl'] . '/2026/12/';
	$beats = baya_chipfilm_beats();
	$ver   = (string) @filemtime( wp_upload_dir()['basedir'] . '/2026/12/chip-assembly-scrub.mp4' ); // cache-bust when the film is re-rendered
	$out   = '<div class="cf-stage"><video class="cf-media" muted playsinline preload="auto" aria-hidden="true" tabindex="-1" poster="' . esc_url( $up . 'chip-assembly-poster.jpg?v=' . $ver ) . '" data-src="' . esc_url( $up . 'chip-assembly-scrub.mp4?v=' . $ver ) . '"></video><div class="cf-scrim"></div>';
	foreach ( $beats as $i => $b ) {
		$tag  = 0 === $i ? $first_tag : 'h2';
		$out .= sprintf( '<div class="cf-beat%s" data-from="%d" data-to="%d"%s><div class="cf-in">', 0 === $i ? ' on' : '', $b['from'], $b['to'], 0 === $i ? '' : ' aria-hidden="true"' );
		$out .= '<p class="cf-eb">' . esc_html( $b['eyebrow'] ) . '</p>';
		$out .= sprintf( '<%1$s class="cf-h%2$s">%3$s <span>%4$s</span></%1$s>', $tag, 0 === $i && 'h1' === $first_tag ? ' h1' : '', esc_html( $b['lead'] ), esc_html( $b['claim'] ) );
		if ( ! empty( $b['body'] ) ) {
			$out .= '<p class="cf-p">' . esc_html( $b['body'] ) . '</p>';
		}
		if ( ! empty( $b['stats'] ) ) {
			$out .= '<div class="cf-stats">' . implode( '', array_map( fn( $s ) => '<div class="cf-stat"><b>' . esc_html( $s[0] ) . '</b><small>' . esc_html( $s[1] ) . '</small></div>', $b['stats'] ) ) . '</div>';
		}
		if ( ! empty( $b['links'] ) ) {
			$out .= '<div class="cf-row">';
			foreach ( $b['links'] as $k => $l ) {
				$cls  = ! empty( $b['chips'] ) ? 'cf-chip' : 'cf-link';
				$out .= sprintf( '<a class="%s" href="%s"%s>%s</a>', $cls, esc_url( home_url( $l[1] ) ), 0 === $i ? '' : ' tabindex="-1"', esc_html( $l[0] ) . ( empty( $b['chips'] ) ? '&nbsp;<span aria-hidden="true">→</span>' : '' ) );
			}
			$out .= '</div>';
		}
		$out .= '</div></div>';
	}
	return $out . '</div>';
}

// Render into the empty placeholder, and size the scroll space (110vh per beat).
add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		if ( false === strpos( $html, 'c-chipfilm' ) ) {
			return $html;
		}
		return preg_replace_callback( '#(<div[^>]*class="[^"]*\bc-chipfilm\b[^"]*"[^>]*)>\s*</div>#', function ( $m ) {
			$n = count( baya_chipfilm_beats() );
			// c-chipfilm-h2: the film sits below a hero that holds the page's H1 (new home, 14 Dec 2026), so beat 1 is an H2.
			return $m[1] . ' style="--cf-h:' . ( $n * 110 ) . 'vh">' . baya_chipfilm_markup( str_contains( $m[1], 'c-chipfilm-h2' ) ? 'h2' : 'h1' ) . '</div>';
		}, $html, 1 );
	} );
}, 3 );

add_action( 'wp_enqueue_scripts', function () {
	$id = get_queried_object_id();
	if ( ! $id || ! get_post_meta( $id, '_baya_chipfilm', true ) ) { // flag set by setup/build-home-film.sh
		return;
	}
	$u = get_stylesheet_directory_uri() . '/assets/';
	$d = get_stylesheet_directory() . '/assets/';
	wp_enqueue_style( 'baya-chipfilm', $u . 'css/baya-chipfilm.css', [], filemtime( $d . 'css/baya-chipfilm.css' ) );
	wp_enqueue_script( 'baya-chipfilm', $u . 'js/baya-chipfilm.js', [], filemtime( $d . 'js/baya-chipfilm.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
}, 25 );

// An option page, not the live home: keep it out of search until it is chosen.
add_filter( 'wp_robots', function ( $robots ) {
	$id = get_queried_object_id();
	if ( $id && ! is_front_page() && get_post_meta( $id, '_baya_chipfilm', true ) ) {
		$robots['noindex'] = true;
		unset( $robots['max-image-preview'] );
	}
	return $robots;
} );
