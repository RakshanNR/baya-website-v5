<?php
/**
 * Shared page patterns (uplift 24 Nov 2026): what the Elementor atomic widgets cannot express on their own.
 * In-page anchors: Elementor 4 containers take no id, so a section carries a c-id-<name> hook (setup/patterns.py sec(anchor=…))
 * and this filter gives that element id="<name>" (e.g. /careers/#open-positions, /technology/#faq).
 */

defined( 'ABSPATH' ) || exit;

add_filter( 'elementor/frontend/the_content', function ( $html ) {
	return preg_replace_callback( '#<(section|div|a)\b([^>]*\bclass="[^"]*\bc-id-([a-z0-9-]+)\b[^"]*"[^>]*)>#', function ( $m ) {
		return str_contains( $m[2], ' id=' ) ? $m[0] : '<' . $m[1] . ' id="' . esc_attr( $m[3] ) . '"' . $m[2] . '>';
	}, $html );
} );

// Benefits radar (Technology T4b): print the static all-designs view (assets/js/radar/fallback.html, written by
// setup/pages/technology.py from data.js) into the empty .c-radar mount, so the radar reads without JS. baya-radar.js
// replaces it with the live, interactive one.
add_filter( 'elementor/frontend/the_content', function ( $html ) {
	$file = get_stylesheet_directory() . '/assets/js/radar/fallback.html';
	if ( ! str_contains( $html, 'c-radar' ) || ! is_readable( $file ) ) {
		return $html;
	}
	$fallback = file_get_contents( $file );
	return preg_replace( '#(<div\b[^>]*\bclass="[^"]*\bc-radar\b[^"]*"[^>]*>)\s*(</div>)#', '$1' . str_replace( [ '\\', '$' ], [ '\\\\', '\\$' ], $fallback ) . '$2', $html, 1 );
} );

// Privacy policy: the CCPA heading carries id="do-not-sell" for the footer link (messaging rebuild, 14 Dec 2026, SPEC §1.3).
add_filter( 'elementor/frontend/the_content', function ( $html ) {
	return str_contains( $html, 'California Privacy Rights' ) ? preg_replace( '#<(h[23])((?![^>]*\sid=)[^>]*)>(\s*Your California Privacy Rights)#', '<$1 id="do-not-sell"$2>$3', $html, 1 ) : $html;
} );

// Audit fix 16 Dec 2026 (P5): the privacy policy's tracker and cookie tables arrive as one paragraph each (rows split by <br>,
// cells by " | ", the first row the header; setup/patterns.py prose()). Here they become real tables: column headers with scope,
// each cell labelled for the stacked phone layout (baya-pages.css .c-prose-table).
add_filter( 'elementor/frontend/the_content', function ( $html ) {
	if ( ! str_contains( $html, 'c-prose-table' ) ) return $html;
	return preg_replace_callback( '#<p\b[^>]*\bc-prose-table\b[^>]*>(.*?)</p>#s', function ( $m ) {
		$rows = array_values( array_filter( array_map( 'trim', preg_split( '#<br\s*/?>#i', $m[1] ) ) ) );
		if ( count( $rows ) < 2 ) return $m[0];
		$head = array_map( 'trim', explode( ' | ', array_shift( $rows ) ) );
		$out  = '<div class="c-prose-table-wrap"><table class="c-prose-table"><thead><tr>';
		foreach ( $head as $h ) $out .= '<th scope="col">' . $h . '</th>';
		$out .= '</tr></thead><tbody>';
		foreach ( $rows as $r ) {
			$out .= '<tr>';
			foreach ( array_map( 'trim', explode( ' | ', $r ) ) as $i => $c ) $out .= '<td data-label="' . esc_attr( wp_strip_all_tags( $head[ $i ] ?? '' ) ) . '">' . $c . '</td>';
			$out .= '</tr>';
		}
		return $out . '</tbody></table></div>';
	}, $html );
} );
