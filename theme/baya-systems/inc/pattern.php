<?php
/**
 * TrafficPattern (messaging rebuild, 14 Dec 2026; SPEC §2). One shared component: a dithered traffic lattice drawn as inline
 * SVG on the server, so the render is final (no JS, no canvas, static under reduced motion). Same geometry as the Framer
 * UP6_TrafficPattern and Brand Assets/Patterns/build_patterns.py:
 *   8px cells on the 16px mesh · 4px marks centred in their cell · tone ladder T1 trace (every 16px) · T2 flow (every cell) ·
 *   T3 busy (checker of full cells) · T4 saturated (solid) · field: d > .85 → full cell, else a mark where
 *   d > (BAYER[cy%4][cx%4] + .5) / 16 × .85 · 64px tiles · one blue (#0086FF) on the section ground.
 * Marks of one kind are written as one <path> (one sub-path per mark, crispEdges) to keep the page light.
 * Use: an empty e-div-block with class c-traffic + a preset hook (c-tp-why, c-tp-t1…t4, c-tp-before, c-tp-with,
 * c-tp-with-half), or the shortcode [baya_pattern variant="ladder" tone="T3"]. The cell size never scales: each width class
 * gets its own lattice (phone versions re-oriented), and the box crops, never stretches.
 */

defined( 'ABSPATH' ) || exit;

const BAYA_TP_BAYER = [ [ 0, 8, 2, 10 ], [ 12, 4, 14, 6 ], [ 3, 11, 1, 9 ], [ 15, 7, 13, 5 ] ];

/** Density field: sources [x, y, w, h] in cells, dir right|left|down|radial. Returns d(cx, cy). */
function baya_tp_density( $cx, $cy, array $sources, $dir, $falloff, $spread ) {
	$best = 0.0;
	foreach ( $sources as [ $x, $y, $w, $h ] ) {
		if ( $cx >= $x && $cx < $x + $w && $cy >= $y && $cy < $y + $h ) {
			return 1.0;
		}
		if ( 'radial' === $dir ) {
			$dist = hypot( $cx - ( $x + $w / 2 ), $cy - ( $y + $h / 2 ) ) - min( $w, $h ) / 2;
			$d    = exp( -max( 0, $dist ) / $falloff ) * 1.05 - 0.04;
		} else {
			switch ( $dir ) {
				case 'down':
					$dist = $cy - ( $y + $h - 1 ); $off = abs( $cx + 0.5 - ( $x + $w / 2 ) ); $half = $w / 2; break;
				case 'left':
					$dist = $x - $cx; $off = abs( $cy + 0.5 - ( $y + $h / 2 ) ); $half = $h / 2; break;
				default:
					$dist = $cx - ( $x + $w - 1 ); $off = abs( $cy + 0.5 - ( $y + $h / 2 ) ); $half = $h / 2;
			}
			if ( $dist <= 0 ) {
				continue;
			}
			$d = exp( -max( 0, $off - $half ) / $spread ) * exp( -$dist / $falloff ) * 1.05 - 0.04;
		}
		$best = max( $best, $d );
	}
	return $best;
}

/** One lattice of cols × rows cells → SVG markup. $fn( cx, cy ) returns 0 (empty), 1 (4px mark) or 2 (full 8px cell). */
function baya_tp_svg( $cols, $rows, callable $fn, $cls = '', $label = '' ) {
	$marks = ''; $full = '';
	for ( $cy = 0; $cy < $rows; $cy++ ) {
		for ( $cx = 0; $cx < $cols; $cx++ ) {
			$v = $fn( $cx, $cy );
			if ( 2 === $v ) {
				$full .= 'M' . ( $cx * 8 ) . ' ' . ( $cy * 8 ) . 'h8v8h-8z';
			} elseif ( 1 === $v ) {
				$marks .= 'M' . ( $cx * 8 + 2 ) . ' ' . ( $cy * 8 + 2 ) . 'h4v4h-4z';
			}
		}
	}
	$w = $cols * 8; $h = $rows * 8;
	$a = $label ? ' role="img" aria-label="' . esc_attr( $label ) . '"' : ' aria-hidden="true"';
	return sprintf( '<svg class="tp-svg %s" width="%d" height="%d" viewBox="0 0 %d %d" shape-rendering="crispEdges" focusable="false"%s>%s%s</svg>',
		esc_attr( $cls ), $w, $h, $w, $h, $a, $full ? '<path d="' . $full . '"/>' : '', $marks ? '<path d="' . $marks . '"/>' : '' );
}

function baya_tp_field_fn( array $sources, $dir, $falloff = 38, $spread = 6 ) {
	return function ( $cx, $cy ) use ( $sources, $dir, $falloff, $spread ) {
		$d = baya_tp_density( $cx, $cy, $sources, $dir, $falloff, $spread );
		if ( $d > 0.85 ) {
			return 2;
		}
		return $d > ( BAYA_TP_BAYER[ $cy % 4 ][ $cx % 4 ] + 0.5 ) / 16 * 0.85 ? 1 : 0;
	};
}

function baya_tp_tone_fn( $tone ) {
	return function ( $cx, $cy ) use ( $tone ) {
		switch ( strtoupper( $tone ) ) {
			case 'T1': return ( 0 === $cx % 2 && 0 === $cy % 2 ) ? 1 : 0;
			case 'T3': return 0 === ( $cx + $cy ) % 2 ? 2 : 0;
			case 'T4': return 2;
			default: return 1; // T2 flow
		}
	};
}

/** Renders one TrafficPattern. args: variant ladder|field|blocks|preset, tone, label, preset. */
function baya_traffic_pattern( array $args ) {
	$a = wp_parse_args( $args, [ 'variant' => 'ladder', 'tone' => 'T2', 'label' => '', 'preset' => '' ] );
	switch ( $a['preset'] ?: $a['variant'] ) {
		case 'why': // Home "Why now": one 24 × 24 source die at the left edge, vertically centred, dir right, falloff 38, spread 6.
			$desk = baya_tp_svg( 150, 96, baya_tp_field_fn( [ [ 0, 36, 24, 24 ] ], 'right', 38, 6 ), 'tp-wide', 'Traffic leaving one die and thinning with distance' );
			$tab  = baya_tp_svg( 100, 96, baya_tp_field_fn( [ [ 0, 36, 24, 24 ] ], 'right', 38 * 900 / 1440, 6 ), 'tp-mid', 'Traffic leaving one die and thinning with distance' );
			$ph   = baya_tp_svg( 60, 30, baya_tp_field_fn( [ [ 22, 0, 16, 8 ] ], 'down', 16, 6 ), 'tp-narrow', 'Traffic leaving one die and thinning with distance' );
			return '<div class="tp tp-field tp-why">' . $desk . $tab . $ph . '</div>';
		case 'before': // concept diagram, before: five separate saturated blocks, wide gaps, no shared lattice.
			$out = '';
			foreach ( [ 'Non-coherent', 'Coherent', 'Custom', 'I/O', 'Multi-socket' ] as $name ) {
				$out .= '<div class="tp-block">' . baya_tp_svg( 8, 8, baya_tp_tone_fn( 'T4' ) ) . '<span class="tp-cap">' . esc_html( $name ) . '</span></div>';
			}
			return '<div class="tp tp-blocks tp-before" role="img" aria-label="Five separate interconnects, one per protocol">' . $out . '</div>';
		case 'with':
		case 'with-half': // with: one continuous field across the same footprint, five weak sources along the top, dir down.
			$rows = 'with-half' === $a['preset'] ? 10 : 16;
			$src  = fn( $cols ) => array_map( fn( $i ) => [ (int) round( ( $i + 0.5 ) * $cols / 5 ) - 2, 0, 4, 2 ], range( 0, 4 ) );
			$wide = baya_tp_svg( 72, $rows, baya_tp_field_fn( $src( 72 ), 'down', $rows * 0.9, 6 ), 'tp-wide' );
			$nar  = baya_tp_svg( 36, $rows, baya_tp_field_fn( $src( 36 ), 'down', $rows * 0.9, 3 ), 'tp-narrow' );
			return '<div class="tp tp-blocks tp-with" role="img" aria-label="One fabric: every protocol on one transport">' . $wide . $nar . '<span class="tp-cap">One transport</span></div>';
		case 'field':
			return '<div class="tp tp-field">' . baya_tp_svg( 96, 48, baya_tp_field_fn( [ [ 0, 18, 12, 12 ] ], 'right', 38, 6 ), '', $a['label'] ) . '</div>';
		default: // ladder: one 64px tile of one tone
			return '<div class="tp tp-ladder">' . baya_tp_svg( 8, 8, baya_tp_tone_fn( $a['tone'] ), 'tp-tile tp-' . strtolower( $a['tone'] ), $a['label'] ) . '</div>';
	}
}

add_shortcode( 'baya_pattern', fn( $atts ) => baya_traffic_pattern( (array) $atts ) );

// Render into the empty .c-traffic placeholders the page builders leave (setup/patterns.py traffic()), on the finished page.
add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		if ( false === strpos( $html, 'c-traffic' ) ) {
			return $html;
		}
		return preg_replace_callback( '#(<div[^>]*class="[^"]*\bc-traffic\b[^"]*")([^>]*)>\s*</div>#', function ( $m ) {
			if ( ! preg_match( '#\bc-tp-([a-z0-9-]+)#', $m[1], $p ) ) {
				return $m[0];
			}
			$key  = $p[1];
			$args = preg_match( '#^t([1-4])$#', $key, $t ) ? [ 'variant' => 'ladder', 'tone' => 'T' . $t[1] ] : [ 'preset' => $key ];
			return $m[1] . $m[2] . '>' . baya_traffic_pattern( $args ) . '</div>';
		}, $html );
	} );
}, 3 );
