<?php
/**
 * Inner pages (built by setup/build-page.py from setup/pages/*.py): white pages, form slots and retired URLs.
 */

defined( 'ABSPATH' ) || exit;

// White-hero pages (paper sections from the top: News, Resources, Latest at Baya, Events, Podcasts); the header keeps its carbon
// bar there (baya-pages.css). Fix round 1 (26 Nov): Latest at Baya, Events and Podcasts were missing, so the white nav sat on white.
add_filter( 'body_class', function ( $classes ) {
	if ( is_page( apply_filters( 'baya_light_pages', [ 'news', 'resources', 'latest-at-baya', 'events', 'podcasts', 'glossary' ] ) ) ) {
		$classes[] = 'baya-light-page';
	}
	return $classes;
} );

// A paragraph that reads [baya_form 2] is a slot for that WS Form form (Elementor paragraphs don't run shortcodes).
add_filter( 'elementor/frontend/the_content', function ( $html ) {
	if ( false === strpos( $html, '[baya_form' ) || ! shortcode_exists( 'ws_form' ) ) {
		return $html;
	}
	return preg_replace_callback( '#<p[^>]*>\s*\[baya_form (\d+)\]\s*</p>#', function ( $m ) {
		return '<div class="baya-form">' . do_shortcode( '[ws_form id="' . (int) $m[1] . '"]' ) . '</div>';
	}, $html );
} );

// Redirect map: old live URLs -> their 4.0 pages, one 301 hop each (setup/redirects.json, copied into the theme as redirects.json by
// setup/apply-seo.py). Only for addresses that are a 404 here, so a post imported at the same address is served as it is.
// CacheStudio is folded into FabricStudio (decision 2026-11-17); /cachestudio/ is in the map. www, http and HSTS are WP Engine settings.
add_action( 'template_redirect', function () {
	// Also for a replaced page that is only unpublished (draft), when someone signed in would otherwise see it (messaging rebuild).
	$parked = is_page() && 'publish' !== get_post_status( get_queried_object_id() );
	// Author archives are not part of 4.0 (audit 2026-12-14): the old /author/… addresses redirect even though WordPress would serve them.
	$parked = $parked || is_author();
	if ( ! is_404() && ! $parked ) {
		return;
	}
	$file = get_stylesheet_directory() . '/redirects.json';
	$map  = is_readable( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : null; // phpcs:ignore WordPress.WP.AlternativeFunctions
	if ( ! $map ) {
		return;
	}
	$path   = '/' . trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' ) . '/'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	$exists = function ( $p ) {
		return '/' === $p || get_page_by_path( trim( $p, '/' ), OBJECT, [ 'page', 'post' ] ) || url_to_postid( home_url( $p ) );
	};
	$to = $map['exact'][ $path ] ?? $map['exact'][ rtrim( $path, '/' ) ] ?? null;
	if ( $parked && ! $to ) {
		return;
	}
	if ( ! $to ) {
		foreach ( $map['regex'] ?? [] as $r ) {
			if ( preg_match( '#' . $r['match'] . '#', $path ) ) {
				$to = preg_replace( '#' . $r['match'] . '#', $r['to'], $path );
				if ( ! empty( $r['else'] ) && ! $exists( $to ) ) {
					$to = $r['else'];
				}
				break;
			}
		}
	}
	if ( ! $to ) {
		foreach ( $map['prefix'] ?? [] as $pre => $hub ) {
			if ( str_starts_with( $path, $pre ) ) {
				$to = $hub;
				break;
			}
		}
	}
	if ( $to && $to !== $path ) {
		wp_safe_redirect( home_url( $to ), 301, 'Baya Systems' );
		exit;
	}
}, 1 );

// Link hygiene (SEO and accessibility), applied to the finished page: a link to a .pdf or .zip file gets the `download`
// attribute (its visible label also says "(PDF)"); a link with no text (an icon link) gets an accessible name from where it goes;
// links that open a new tab get rel="noopener". Skipped in the Elementor editor.
add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		if ( false === stripos( $html, '<a ' ) ) {
			return $html;
		}
		$names = [ 'linkedin.com' => 'LinkedIn', 'youtube.com' => 'YouTube', 'x.com' => 'X', 'twitter.com' => 'X', 'spotify.com' => 'Spotify',
			'podcasts.apple.com' => 'Apple Podcasts', 'music.amazon.com' => 'Amazon Music', 'facebook.com' => 'Facebook', 'instagram.com' => 'Instagram' ];
		return preg_replace_callback( '#<a\s([^>]*)>(.*?)</a>#is', function ( $m ) use ( $names ) {
			[ , $attrs, $inner ] = $m;
			if ( ! preg_match( '#href="([^"]*)"#i', $attrs, $h ) ) {
				return $m[0];
			}
			$href = html_entity_decode( $h[1] );
			if ( preg_match( '#\.(pdf|zip)(\?|\#|$)#i', $href ) && ! preg_match( '#\sdownload[\s=>]|^download[\s=]#i', $attrs . ' ' ) ) {
				$attrs .= ' download';
			}
			if ( '' === trim( wp_strip_all_tags( $inner ) ) && ! preg_match( '#aria-label=|aria-labelledby=#i', $attrs ) && ( false !== stripos( $inner, '<svg' ) || false !== stripos( $inner, '<img' ) ) && ! preg_match( '#<img[^>]+alt="[^"]+"#i', $inner ) ) {
				$host = preg_replace( '#^www\.#', '', (string) wp_parse_url( $href, PHP_URL_HOST ) );
				$attrs .= ' aria-label="' . esc_attr( $names[ $host ] ?? ( $host ?: 'Link' ) ) . '"';
			}
			if ( preg_match( '#target="_blank"#i', $attrs ) && ! preg_match( '#\srel=#i', ' ' . $attrs ) ) {
				$attrs .= ' rel="noopener"';
			}
			// Old http:// links to sites that serve https (from the live-copy snapshot) are upgraded (live fix C10, 7 Dec 2026).
			$attrs = preg_replace( '#href="http://((?:www\.)?frost\.com/)#i', 'href="https://$1', $attrs );
			return '<a ' . $attrs . '>' . $inner . '</a>';
		}, $html );
	} );
}, 2 );

// Background videos (live fix A1, 7 Dec 2026): Elementor prints each e-background-video with autoplay and preload="auto", so the
// home page fetched the 9.5 MB loop twice before anything else. Here every one gets the matching still as its poster
// (<name>-poster-1536x864.jpg, else <name>-poster.jpg), preload="none" and its source parked in data-src; baya-media.js
// loads it only when it nears the screen, and never on phones, with reduced motion or with Save-Data (the still stays).
add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		if ( false === strpos( $html, 'e-background-video__media' ) ) {
			return $html;
		}
		$up = wp_upload_dir();
		return preg_replace_callback( '#<video class="e-background-video__media"([^>]*)>(\s*)<source src="([^"]+)"#i', function ( $m ) use ( $up ) {
			[ , $attrs, $ws, $src ] = $m;
			$attrs  = preg_replace( '#\s(autoplay|preload="[^"]*")#i', '', $attrs );
			$poster = '';
			$path   = preg_replace( '#[?\#].*$#', '', (string) wp_parse_url( $src, PHP_URL_PATH ) );
			$rel    = 0 === strpos( $path, wp_parse_url( $up['baseurl'], PHP_URL_PATH ) ) ? substr( $path, strlen( wp_parse_url( $up['baseurl'], PHP_URL_PATH ) ) ) : '';
			if ( $rel ) {
				$base = preg_replace( '#\.[a-z0-9]+$#i', '', $rel );
				foreach ( [ '-poster-1536x864.jpg', '-poster.jpg' ] as $suffix ) {
					if ( file_exists( $up['basedir'] . $base . $suffix ) ) {
						$poster = ' poster="' . esc_url( $up['baseurl'] . $base . $suffix ) . '"';
						break;
					}
				}
			}
			return '<video class="e-background-video__media"' . $attrs . ' preload="none"' . $poster . ' data-baya-lazy>' . $ws . '<source data-src="' . $src . '"';
		}, $html );
	} );
}, 2 );
