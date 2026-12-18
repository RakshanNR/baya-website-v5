<?php
/**
 * Posts: the editorial single templates' slots and assets (blog posts, press releases, In the News items, events).
 * Each single is an Elementor Pro Theme Builder single-post document (setup/build-post-template.py). Its layout lives in
 * Elementor; each part that changes per post is a paragraph that reads [baya_post name], filled here at render time with
 * semantic markup (h1, time, nav, figure). The paragraph's classes carry over, so its Elementor styling still applies.
 * Post data: title, date, content, featured image; meta _baya_subtitle (optional), _baya_hero (header image), _baya_author and
 * _baya_author_role (byline), _baya_related (cards from the live "Featured" list), all written by setup/import-post.py.
 * Sections (Blog, Newsroom, Press Releases, In the News, Events), their URLs, listings and the press and event parts live in
 * inc/editorial.php.
 *
 * Rail redesign (2026-12-14, editorial round 2, user: "the side rails are crowded"): no boxed buttons, no chips, no icons in
 * front of labels. Left rail: Contents in small muted type, the section being read turns ink (colour only). Right rail:
 * Share as three 18px icons with 40px hit areas and no drawn boxes, copy link with a "Link copied" toast; "Summarize with"
 * is one quiet line. Reading time sits in the header meta ("6 min read"). The newsletter left the rail: one calm band after
 * the article. Below 1200px the rails fold: Contents becomes a disclosure above the article, Share and Summarize one row under it.
 */

defined( 'ABSPATH' ) || exit;

// The Blog listing (2026-12-14: /blog/, the Blog category archive; inc/editorial.php).
function baya_blog_url() {
	return function_exists( 'baya_section_url' ) ? baya_section_url( 'blog' ) : home_url( '/blog/' );
}

// Reading time in minutes (about 230 words a minute, as the live site's count).
function baya_reading_minutes( $post ) {
	return max( 1, (int) round( str_word_count( wp_strip_all_tags( $post->post_content ) ) / 230 ) );
}

// The article's h2s, each with an id for the contents list: [ [ id, text ] ], plus the content with the ids added.
function baya_post_sections( $post ) {
	$toc  = [];
	$html = preg_replace_callback( '#<h2([^>]*)>(.*?)</h2>#s', function ( $m ) use ( &$toc ) {
		$text = trim( wp_strip_all_tags( $m[2] ) );
		$id   = sanitize_title( $text );
		$toc[] = [ $id, $text ];
		return '<h2 id="' . esc_attr( $id ) . '"' . $m[1] . '>' . $m[2] . '</h2>';
	}, $post->post_content );
	return [ $toc, $html ];
}

function baya_post_initials( $name ) {
	return implode( '', array_map( fn( $w ) => mb_substr( $w, 0, 1 ), array_slice( preg_split( '/\s+/', trim( $name ) ), 0, 2 ) ) );
}

// Icons. Social: the networks' own marks (Simple Icons, CC0; Brand Assets/Icons/social), filled in the text colour.
// UI: outline only, 24 grid, 1.5 stroke, round caps and joins (Visual Identity v2.1, icons), in the text colour.
function baya_icon( $name, $size = 18 ) {
	$marks = [
		'linkedin' => 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
		'x'        => 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
	];
	if ( isset( $marks[ $name ] ) ) {
		return '<svg viewBox="0 0 24 24" width="' . (int) $size . '" height="' . (int) $size . '" aria-hidden="true" focusable="false"><path fill="currentColor" d="' . $marks[ $name ] . '"/></svg>';
	}
	$line = [
		'link'     => '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 1 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 1 0 5.66 5.66l1-1"/>',
		'check'    => '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
		'arrow'    => '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
		'external' => '<path d="M8 16L16 8"/><path d="M9.5 8H16v6.5"/>',
		'download' => '<path d="M12 4v11"/><path d="M7 10.5l5 5 5-5"/><path d="M5 19.5h14"/>',
		'mail'     => '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7.5l8 6 8-6"/>',
		'calendar' => '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16"/><path d="M8.5 3.5v4"/><path d="M15.5 3.5v4"/>',
	];
	return '<svg viewBox="0 0 24 24" width="' . (int) $size . '" height="' . (int) $size . '" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' . ( $line[ $name ] ?? '' ) . '</svg>';
}

// The kind label of a post (Caption on cards, eyebrow on singles): its section's singular name, else its category.
function baya_post_kind( $post ) {
	$key = function_exists( 'baya_section_of_post' ) ? baya_section_of_post( $post ) : '';
	$map = [ 'blog' => 'Blog', 'press' => 'Press release', 'news' => 'In the News', 'events' => 'Event' ];
	if ( isset( $map[ $key ] ) ) {
		return $map[ $key ];
	}
	$cat = get_the_category( $post->ID )[0] ?? null;
	return $cat ? $cat->name : '';
}

// Eyebrow and card meta: kind (Manrope caption, blue data dot) · date (Plex Mono) [· reading time (Plex Mono)].
function baya_post_meta_line( $post, $cls = 'c-post-eyebrow-line', $read = false ) {
	$kind = baya_post_kind( $post );
	$sep  = '<span class="c-post-sep" aria-hidden="true">·</span>';
	$m    = baya_reading_minutes( $post );
	return '<span class="' . esc_attr( $cls ) . '">' . ( $kind ? '<span class="c-post-cat">' . esc_html( $kind ) . '</span>' . $sep : '' )
		. '<time class="c-post-date" datetime="' . esc_attr( get_the_date( 'c', $post ) ) . '">' . esc_html( get_the_date( 'M j, Y', $post ) ) . '</time>'
		. ( $read ? $sep . '<span class="c-post-date c-post-read">' . esc_html( sprintf( '%d min read', $m ) ) . '</span>' : '' ) . '</span>';
}

// The lede: the post's own subtitle, else its excerpt, else its search description (all existing copy, never written here).
function baya_post_lede( $post ) {
	return get_post_meta( $post->ID, '_baya_subtitle', true ) ?: ( has_excerpt( $post ) ? get_the_excerpt( $post ) : (string) get_post_meta( $post->ID, '_baya_seo_desc', true ) );
}

// The post's image: the header image meta, else the featured image.
function baya_post_image_id( $post ) {
	return (int) get_post_meta( $post->ID, '_baya_hero', true ) ?: (int) get_post_thumbnail_id( $post );
}

// "Read more" (cards) / "Learn more" (event cards): text plus a small arrow; the whole card is the link (user, 2026-12-14).
function baya_card_go( $label = 'Read more' ) {
	return '<span class="c-card-go">' . esc_html( $label ) . baya_icon( 'arrow', 16 ) . '</span>';
}

// One 16:9 card (related posts and the listing grids): image, kind · date, title, "Read more". The whole card is one link,
// named by its title (aria-labelledby), so a screen reader hears the headline, not "Read more".
function baya_post_card( $post, $tag = 'h3' ) {
	static $n = 0;
	$id  = 'card-' . $post->ID . '-' . ( ++$n );
	$img = (int) get_post_thumbnail_id( $post ) ?: baya_post_image_id( $post );
	return '<a class="c-post-card" href="' . esc_url( get_permalink( $post ) ) . '" aria-labelledby="' . $id . '"><div class="c-post-card-media">'
		. ( $img ? wp_get_attachment_image( $img, 'large', false, [ 'loading' => 'lazy', 'decoding' => 'async', 'sizes' => '(min-width: 1200px) 34vw, (min-width: 810px) 50vw, 100vw', 'alt' => '' ] ) : '' ) . '</div>'
		. '<div class="c-post-card-text">' . baya_post_meta_line( $post, 'c-post-card-meta' )
		. '<' . $tag . ' class="c-post-card-title" id="' . $id . '">' . esc_html( get_the_title( $post ) ) . '</' . $tag . '>' . baya_card_go() . '</div></a>';
}

// Published posts in one category, newest first.
function baya_cat_posts( $slug, $exclude = 0, $n = -1 ) {
	return get_posts( [ 'category_name' => $slug, 'numberposts' => $n, 'post__not_in' => $exclude ? [ $exclude ] : [], 'orderby' => 'date', 'order' => 'DESC' ] );
}
function baya_blog_posts( $exclude = 0, $n = -1 ) {
	return baya_cat_posts( 'blog', $exclude, $n );
}

// Share: three quiet icon links (LinkedIn, X, copy link), 18px marks in 40px hit areas, no drawn boxes.
function baya_share_markup( $post ) {
	$url = get_permalink( $post );
	$t   = rawurlencode( html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' ) );
	$u   = rawurlencode( $url );
	return '<div class="c-post-share"><p class="c-rail-label" id="share-' . $post->ID . '">Share</p><ul class="c-share-list" aria-labelledby="share-' . $post->ID . '">'
		. '<li><a class="c-share" href="https://www.linkedin.com/sharing/share-offsite/?url=' . $u . '" target="_blank" rel="noopener" aria-label="Share on LinkedIn (opens in a new tab)">' . baya_icon( 'linkedin' ) . '</a></li>'
		. '<li><a class="c-share" href="https://x.com/intent/post?url=' . $u . '&amp;text=' . $t . '" target="_blank" rel="noopener" aria-label="Share on X (opens in a new tab)">' . baya_icon( 'x' ) . '</a></li>'
		. '<li><button type="button" class="c-share c-post-copy" data-url="' . esc_url( $url ) . '" aria-label="Copy link">' . baya_icon( 'link' ) . baya_icon( 'check' ) . '</button></li></ul></div>';
}

// "Summarize with ChatGPT · Claude · Perplexity": one quiet line. Opens the reader's own assistant with the article's
// address; nothing is sent until they choose one.
function baya_summarize_markup( $post ) {
	$q  = rawurlencode( 'Summarize this article from Baya Systems and list its key points: ' . get_permalink( $post ) );
	$ai = [ 'ChatGPT' => 'https://chatgpt.com/?q=' . $q, 'Claude' => 'https://claude.ai/new?q=' . $q, 'Perplexity' => 'https://www.perplexity.ai/search?q=' . $q ];
	$links = array_map( fn( $k, $v ) => '<a href="' . esc_url( $v ) . '" target="_blank" rel="noopener nofollow">' . esc_html( $k ) . '<span class="screen-reader-text"> (opens in a new tab)</span></a>', array_keys( $ai ), $ai );
	return '<p class="c-post-ai"><span class="c-post-ai-lead">Summarize with</span> ' . implode( '<span class="c-post-sep" aria-hidden="true"> · </span>', $links ) . '</p>';
}

// Subscribe: one quiet row (mail icon + label, a muted line on the wide rail). A plain link to the newsletter band, so it works
// without script; baya-post.js smooth-scrolls (jump under reduced motion) and focuses the email field.
function baya_subscribe_markup() {
	return '<p class="c-post-sub"><a class="c-sub" href="#newsletter" data-sub>' . baya_icon( 'mail', 18 ) . '<span class="c-sub-text"><span class="c-sub-label">Subscribe</span><span class="c-sub-note">New posts by email</span></span></a></p>';
}

function baya_post_slot( $name, $cls ) {
	$post = get_queried_object();
	if ( ! $post instanceof WP_Post ) {
		return '';
	}
	$c   = ' class="' . esc_attr( $cls ) . '"';
	$sec = function_exists( 'baya_section_of_post' ) ? baya_section_of_post( $post ) : 'blog';
	switch ( $name ) {
		case 'title':
			return '<h1' . $c . '>' . esc_html( get_the_title( $post ) ) . '</h1>';
		case 'subtitle': // the lede
			$sub = baya_post_lede( $post );
			return $sub ? '<p' . $c . '>' . esc_html( $sub ) . '</p>' : '';
		case 'eyebrow': // kind · date · N min read (blog); kind · date (press, news); events show their own dates
			if ( 'events' === $sec && function_exists( 'baya_event_eyebrow' ) ) {
				return '<p' . $c . '>' . baya_event_eyebrow( $post ) . '</p>';
			}
			return '<p' . $c . '>' . baya_post_meta_line( $post, 'c-post-eyebrow-line', 'blog' === $sec ) . '</p>';
		case 'date':
			return '<p' . $c . '><time datetime="' . esc_attr( get_the_date( 'c', $post ) ) . '">' . esc_html( get_the_date( 'F j, Y', $post ) ) . '</time></p>';
		case 'crumbs':
			$trail = function_exists( 'baya_section_trail' ) ? baya_section_trail( $sec ) : [ [ 'Blog', baya_blog_url() ] ];
			$li    = '<li><a href="' . esc_url( home_url( '/' ) ) . '">Home</a></li>';
			foreach ( $trail as [ $label, $href ] ) {
				$li .= '<li><a href="' . esc_url( $href ) . '">' . esc_html( $label ) . '</a></li>';
			}
			return '<nav' . $c . ' aria-label="Breadcrumb"><ol class="c-post-crumbs">' . $li . '<li aria-current="page">' . esc_html( get_the_title( $post ) ) . '</li></ol></nav>';
		case 'byline':
			$name = get_post_meta( $post->ID, '_baya_author', true );
			if ( ! $name ) {
				return '';
			}
			$role = get_post_meta( $post->ID, '_baya_author_role', true );
			return '<p' . $c . '><span class="c-post-byline"><span class="c-post-avatar" aria-hidden="true">' . esc_html( baya_post_initials( $name ) ) . '</span><span class="c-post-who"><span class="c-post-name">' . esc_html( $name ) . '</span>' . ( $role ? '<span class="c-post-role">' . esc_html( $role ) . '</span>' : '' ) . '</span></span></p>';
		case 'share': // the right rail: share, then the one summarize line
			return '<div' . $c . '>' . baya_share_markup( $post ) . baya_summarize_markup( $post ) . ( 'blog' === $sec ? baya_subscribe_markup() : '' ) . '</div>';
		case 'hero':
			// one 16:9 master: 21:9 crop at 1024px and up, full 16:9 below (baya-post.css); the caption is the image's own
			$id  = baya_post_image_id( $post );
			$cap = $id ? wp_get_attachment_caption( $id ) : '';
			$wide = $id && get_post_meta( $id, '_baya_hero_uncropped', true ) ? ' c-post-hero--wide' : ''; // banners that carry logos or text stay 21:9 at every width (never cropped to 16:9)
			return $id ? '<figure' . $c . '><span class="c-post-hero' . $wide . '">' . wp_get_attachment_image( $id, 'full', false, [ 'loading' => 'eager', 'fetchpriority' => 'high', 'decoding' => 'async', 'sizes' => '(min-width: 1440px) 1296px, (min-width: 1200px) calc(100vw - 176px), (min-width: 810px) calc(100vw - 128px), calc(100vw - 32px)' ] ) . '</span>'
				. ( $cap ? '<figcaption class="c-post-hero-cap">' . wp_kses_post( $cap ) . '</figcaption>' : '' ) . '</figure>' : '';
		case 'content':
			$html = baya_post_sections( $post )[1];
			if ( function_exists( 'baya_press_wrap' ) ) {
				$html = baya_press_wrap( $post, $html ); // press: dateline first; boilerplate, media contact and PDF after (inc/editorial.php)
			}
			return '<div' . $c . '><div class="c-prose">' . $html . '</div></div>';
		case 'toc': // left rail, 1200px and up; two sections or more
			$toc = baya_post_sections( $post )[0];
			if ( count( $toc ) < 2 ) {
				return '';
			}
			return '<nav' . $c . ' aria-labelledby="toc-' . $post->ID . '"><p class="c-rail-label" id="toc-' . $post->ID . '">Contents</p><ol class="c-post-toc">'
				. implode( '', array_map( fn( $s ) => '<li><a href="#' . esc_attr( $s[0] ) . '">' . esc_html( $s[1] ) . '</a></li>', $toc ) ) . '</ol></nav>';
		case 'tocfold': // the same list as a disclosure above the article, below 1200px
			$toc = baya_post_sections( $post )[0];
			if ( count( $toc ) < 2 ) {
				return '';
			}
			return '<details' . $c . '><summary class="c-fold-sum"><span>Contents</span><span class="c-fold-n">' . count( $toc ) . '</span></summary><ol class="c-post-toc">'
				. implode( '', array_map( fn( $s ) => '<li><a href="#' . esc_attr( $s[0] ) . '">' . esc_html( $s[1] ) . '</a></li>', $toc ) ) . '</ol></details>';
		case 'related':
			// three 16:9 cards from the same section first; blog posts then fill from the live "Featured" list the importer saved
			$slug = function_exists( 'baya_sections' ) ? ( baya_sections()[ $sec ]['slug'] ?? 'blog' ) : 'blog';
			if ( 'events' === $sec && function_exists( 'baya_event_card' ) ) {
				$evs = baya_cat_posts( 'events', $post->ID, 2 );
				return $evs ? '<div' . $c . '><div class="c-event-list c-event-list-past">' . implode( '', array_map( fn( $p ) => baya_event_card( $p, true ), $evs ) ) . '</div></div>' : '';
			}
			$own = array_map( fn( $p ) => baya_post_card( $p ), baya_cat_posts( $slug, $post->ID, 3 ) );
			$rel = 'blog' === $sec ? ( json_decode( (string) get_post_meta( $post->ID, '_baya_related', true ), true ) ?: [] ) : [];
			foreach ( array_slice( $rel, 0, max( 0, 3 - count( $own ) ) ) as $r ) {
				$own[] = '<a class="c-post-card" href="' . esc_url( $r['link'] ) . '"><div class="c-post-card-media">' . wp_get_attachment_image( (int) $r['img'], 'medium_large', false, [ 'loading' => 'lazy', 'sizes' => '(min-width: 1200px) 34vw, 100vw', 'alt' => '' ] ) . '</div>'
					. '<div class="c-post-card-text"><span class="c-post-card-meta"><span class="c-post-cat">' . esc_html( $r['cat'] ) . '</span><span class="c-post-sep" aria-hidden="true">·</span><time class="c-post-date" datetime="' . esc_attr( mysql2date( 'c', $r['date'] ) ) . '">' . esc_html( mysql2date( 'M j, Y', $r['date'] ) ) . '</time></span>'
					. '<h3 class="c-post-card-title">' . esc_html( $r['title'] ) . '</h3>' . baya_card_go() . '</div></a>';
			}
			return $own ? '<div' . $c . '><div class="c-post-cards">' . implode( '', $own ) . '</div></div>' : '';
		default:
			return function_exists( 'baya_editorial_post_slot' ) ? baya_editorial_post_slot( $name, $c, $post ) : '';
	}
}

add_filter( 'elementor/frontend/the_content', function ( $html ) {
	if ( false !== strpos( $html, '[baya_list ' ) && function_exists( 'baya_list_slot' ) && baya_current_section() ) {
		$html = preg_replace_callback( '#<p([^>]*)>\s*\[baya_list (\w+)\]\s*</p>#', function ( $m ) {
			preg_match( '#class="([^"]*)"#', $m[1], $c );
			return baya_list_slot( $m[2], $c[1] ?? '' );
		}, $html );
	}
	if ( false === strpos( $html, '[baya_post ' ) || ! is_singular( 'post' ) ) {
		return $html;
	}
	return preg_replace_callback( '#<p([^>]*)>\s*\[baya_post (\w+)\]\s*</p>#', function ( $m ) {
		preg_match( '#class="([^"]*)"#', $m[1], $c );
		return baya_post_slot( $m[2], $c[1] ?? '' );
	}, $html );
} );

// Editorial pages are paper pages like News and Resources: the header keeps its carbon bar.
function baya_is_editorial() {
	return is_singular( 'post' ) || ( function_exists( 'baya_current_section' ) && is_category() && baya_current_section() );
}
add_filter( 'body_class', function ( $classes ) {
	if ( baya_is_editorial() ) {
		array_push( $classes, 'baya-light-page', 'baya-post' );
		$sec = function_exists( 'baya_current_section' ) ? baya_current_section() : '';
		if ( $sec ) {
			$classes[] = 'baya-sec-' . $sec;
		}
		if ( is_category() ) {
			$classes[] = 'baya-blog'; // listing pages share the Blog archive's frame
		}
	}
	return $classes;
} );

// The motion layer (reveals, grid hairlines) runs on editorial pages too.
add_filter( 'baya_motion_enabled', fn( $on ) => $on || baya_is_editorial() );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! baya_is_editorial() ) {
		return;
	}
	$dir = get_stylesheet_directory(); $uri = get_stylesheet_directory_uri();
	wp_enqueue_style( 'baya-post', $uri . '/assets/css/baya-post.css', [ 'baya-pages' ], filemtime( $dir . '/assets/css/baya-post.css' ) );
	wp_enqueue_script( 'baya-post', $uri . '/assets/js/baya-post.js', [], filemtime( $dir . '/assets/js/baya-post.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
}, 25 );
