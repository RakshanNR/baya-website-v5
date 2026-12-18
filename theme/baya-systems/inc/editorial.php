<?php
/**
 * Editorial sections (user decisions, 2026-12-14; naming study References/editorial/naming.md, approved):
 *   Blog            /blog/                       category blog            singles /blog/<slug>/
 *   Newsroom        /newsroom/                   category newsroom        (hub: press releases, In the News, media kit)
 *   Press Releases  /newsroom/press-releases/    category press-releases  (child of newsroom) singles /newsroom/press-releases/<slug>/
 *   In the News     /newsroom/in-the-news/       category in-the-news     (child of newsroom) singles /newsroom/in-the-news/<slug>/
 *   Events          /events/                     category events          singles /events/<slug>/
 * Everything is a WordPress post in one category, as on the live site, so the permalink structure /%category%/%postname%/
 * gives the new addresses by itself (a child category puts its parent in the path) and post slugs never change. The listing
 * URLs are clean rewrites onto the category archives (no /category/ base); /category/<slug>/ answers with one 301 to them.
 * Each listing is an Elementor Pro Theme Builder archive document and each single a single-post document
 * (setup/build-post-template.py); the parts are [baya_list name] and [baya_post name] slot paragraphs filled here and in
 * inc/posts.php. Press, In the News and event fields are post meta written by setup/import-post.py (--press, --news, --events).
 * Listing copy marked DRAFT below is new wording for review (Messaging-2026-12 voice), not live copy.
 */

defined( 'ABSPATH' ) || exit;

function baya_sections() {
	return [
		'blog'     => [ 'slug' => 'blog', 'path' => 'blog', 'name' => 'Blog',
			'desc' => 'Notes from the Baya team on data movement, chiplets and system design.', // DRAFT
			'title' => 'Blog: Chiplets, Fabrics and Data Movement | Baya Systems',
			'seo_desc' => 'Articles from Baya Systems engineers and leaders on data movement, chiplet design, fabric IP and the systems that AI runs on.' ], // DRAFT
		'newsroom' => [ 'slug' => 'newsroom', 'path' => 'newsroom', 'name' => 'Newsroom',
			'desc' => 'Stay informed and inspired about the future of intelligent compute.', // the live /news/ H1, now the line under the plain name
			'title' => 'Newsroom: Press Releases and Coverage | Baya Systems',
			'seo_desc' => 'Baya Systems press releases, coverage in the industry press and the media kit: logos, company boilerplate and the media contact.' ], // DRAFT
		'press'    => [ 'slug' => 'press-releases', 'path' => 'newsroom/press-releases', 'name' => 'Press Releases', 'parent' => 'newsroom',
			'desc' => 'Announcements from Baya Systems on customers, partners and products.', // from the messaging spec's News description
			'title' => 'Press Releases | Baya Systems',
			'seo_desc' => 'Every Baya Systems press release: customers, partners, products, offices and funding, newest first.' ], // DRAFT
		'news'     => [ 'slug' => 'in-the-news', 'path' => 'newsroom/in-the-news', 'name' => 'In the News', 'parent' => 'newsroom',
			'desc' => 'Baya Systems in the industry press.', // DRAFT
			'title' => 'In the News: Press Coverage | Baya Systems',
			'seo_desc' => 'Articles, interviews and features about Baya Systems in the semiconductor and AI press, newest first.' ], // DRAFT
		'events'   => [ 'slug' => 'events', 'path' => 'events', 'name' => 'Events',
			'desc' => 'Meet Team Baya at the conferences and summits where chip teams gather.', // "Meet Team Baya" is the live H1; DRAFT line
			'title' => 'Events: Where to Meet Baya Systems',
			'seo_desc' => 'Conferences and summits where you can meet Baya Systems engineers, plus talks, slides and posts from past events.' ], // messaging spec
	];
}

function baya_section_url( $key ) {
	$s = baya_sections()[ $key ] ?? null;
	return $s ? home_url( '/' . $s['path'] . '/' ) : home_url( '/' );
}

function baya_section_by_slug( $slug ) {
	foreach ( baya_sections() as $k => $s ) {
		if ( $s['slug'] === $slug ) {
			return $k;
		}
	}
	return '';
}

// A post's section: its first category that is a section (child sections win over the newsroom parent).
function baya_section_of_post( $post ) {
	$keys = array_filter( array_map( fn( $c ) => baya_section_by_slug( $c->slug ), get_the_category( $post->ID ) ) );
	usort( $keys, fn( $a, $b ) => ( 'newsroom' === $a ) <=> ( 'newsroom' === $b ) );
	return $keys[0] ?? '';
}

// The section of the page being viewed: a section listing, or a single post in a section.
function baya_current_section() {
	if ( is_category() ) {
		$t = get_queried_object();
		return $t instanceof WP_Term ? baya_section_by_slug( $t->slug ) : '';
	}
	if ( is_singular( 'post' ) ) {
		return baya_section_of_post( get_queried_object() );
	}
	return '';
}
function baya_is_section_archive() {
	return is_category() && '' !== baya_current_section();
}

// Breadcrumb trail above a page of this section (Home is added by the caller): [ [ label, url ], … ].
function baya_section_trail( $key, $self = true ) {
	$s = baya_sections()[ $key ] ?? null;
	if ( ! $s ) {
		return [];
	}
	$t = [];
	if ( ! empty( $s['parent'] ) ) {
		$t[] = [ baya_sections()[ $s['parent'] ]['name'], baya_section_url( $s['parent'] ) ];
	}
	if ( $self ) {
		$t[] = [ $s['name'], baya_section_url( $key ) ];
	}
	return $t;
}

// ---------- URLs: clean listing addresses, term links, one 301 from /category/… ----------
add_action( 'init', function () {
	foreach ( baya_sections() as $s ) {
		add_rewrite_rule( '^' . preg_quote( $s['path'], '#' ) . '/?$', 'index.php?category_name=' . $s['slug'], 'top' );
	}
	// rules changed: flush once (also on staging and live after a deploy)
	if ( get_option( 'baya_editorial_rw' ) !== '2026-12-14b' ) {
		flush_rewrite_rules( false );
		update_option( 'baya_editorial_rw', '2026-12-14b' );
	}
}, 20 );

add_filter( 'term_link', function ( $url, $term, $tax ) {
	if ( 'category' === $tax && ( $k = baya_section_by_slug( $term->slug ) ) ) {
		return baya_section_url( $k );
	}
	return $url;
}, 10, 3 );

add_action( 'template_redirect', function () {
	if ( ! is_category() ) {
		return;
	}
	$path = (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	if ( 0 === strpos( $path, '/category/' ) && ( $k = baya_current_section() ) ) {
		wp_safe_redirect( baya_section_url( $k ), 301, 'Baya Systems' );
		exit;
	}
}, 0 );

// The listings are canonical pages (not thin archives): canonical link, indexable, in the sitemap.
add_action( 'wp_head', function () {
	if ( baya_is_section_archive() ) {
		echo '<link rel="canonical" href="' . esc_url( baya_section_url( baya_current_section() ) ) . '">' . "\n";
	}
}, 3 );
add_action( 'init', function () {
	if ( ! function_exists( 'wp_register_sitemap_provider' ) ) {
		return;
	}
	wp_register_sitemap_provider( 'listings', new class() extends WP_Sitemaps_Provider {
		public function __construct() { $this->name = 'listings'; $this->object_type = 'listing'; }
		public function get_url_list( $page_num, $object_subtype = '' ) {
			return array_map( fn( $k ) => [ 'loc' => baya_section_url( $k ) ], array_keys( baya_sections() ) );
		}
		public function get_max_num_pages( $object_subtype = '' ) { return 1; }
	} );
} );

// ---------- events ----------
// Meta: _baya_event_start / _baya_event_end (Y-m-d), _baya_event_location, _baya_event_venue, _baya_event_booth,
// _baya_event_type (Conference, Exhibition, Forum, Virtual conference…), _baya_event_register (external URL),
// _baya_event_online (1 for virtual).
function baya_event( $post ) {
	$g     = fn( $k ) => (string) get_post_meta( $post->ID, '_baya_event_' . $k, true );
	$start = $g( 'start' ) ?: get_the_date( 'Y-m-d', $post );
	$end   = $g( 'end' ) ?: $start;
	return [ 'start' => $start, 'end' => $end, 'location' => $g( 'location' ), 'venue' => $g( 'venue' ), 'booth' => $g( 'booth' ), 'type' => $g( 'type' ) ?: 'Event',
		'register' => $g( 'register' ), 'online' => '1' === $g( 'online' ), 'upcoming' => $end >= wp_date( 'Y-m-d' ) ];
}

// "Nov 15–20, 2026" · "Sep 30 – Oct 2, 2026" · "Sep 22, 2026"
function baya_event_range( $e ) {
	$a = date_create( $e['start'] ); $b = date_create( $e['end'] );
	if ( ! $a || ! $b || $e['start'] === $e['end'] ) {
		return $a ? $a->format( 'M j, Y' ) : '';
	}
	if ( $a->format( 'Y-m' ) === $b->format( 'Y-m' ) ) {
		return $a->format( 'M j' ) . '–' . $b->format( 'j, Y' );
	}
	return $a->format( 'Y' ) === $b->format( 'Y' ) ? $a->format( 'M j' ) . ' – ' . $b->format( 'M j, Y' ) : $a->format( 'M j, Y' ) . ' – ' . $b->format( 'M j, Y' );
}

function baya_event_rows( $e, $full = false ) {
	$rows = [ 'Date' => '<time datetime="' . esc_attr( $e['start'] ) . '">' . esc_html( baya_event_range( $e ) ) . '</time>', 'Location' => esc_html( $e['location'] ) ];
	if ( $full && $e['venue'] ) {
		$rows['Venue'] = esc_html( $e['venue'] );
	}
	if ( $full && $e['booth'] ) {
		$rows['Booth'] = esc_html( $e['booth'] );
	}
	$rows['Type'] = esc_html( $e['type'] );
	$out = '';
	foreach ( array_filter( $rows ) as $k => $v ) {
		$out .= '<div class="c-event-row"><dt>' . esc_html( $k ) . '</dt><dd>' . $v . '</dd></div>';
	}
	return '<dl class="c-event-facts">' . $out . '</dl>';
}

// Event card: a text panel (kind, title, Date / Location / Type rows) beside a 16:9 image; the whole card is one link.
function baya_event_card( $p, $compact = false ) {
	static $n = 0;
	$e   = baya_event( $p );
	$id  = 'ev-' . $p->ID . '-' . ( ++$n );
	$img = (int) get_post_thumbnail_id( $p );
	return '<a class="c-event-card' . ( $compact ? ' is-compact' : '' ) . '" href="' . esc_url( get_permalink( $p ) ) . '" aria-labelledby="' . $id . '">'
		. '<div class="c-event-text"><p class="c-event-kind">' . esc_html( $e['upcoming'] ? 'Upcoming' : 'Past event' ) . '</p>'
		. '<h3 class="c-event-title" id="' . $id . '">' . esc_html( get_the_title( $p ) ) . '</h3>' . baya_event_rows( $e ) . baya_card_go( 'Learn more' ) . '</div>'
		. '<div class="c-event-media">' . ( $img ? wp_get_attachment_image( $img, 'large', false, [ 'loading' => 'lazy', 'decoding' => 'async', 'alt' => '', 'sizes' => $compact ? '(min-width: 1200px) 30vw, (min-width: 810px) 45vw, 100vw' : '(min-width: 1200px) 50vw, 100vw' ] ) : '' ) . '</div></a>';
}

function baya_events_split() {
	$all = baya_cat_posts( 'events' );
	$up  = array_values( array_filter( $all, fn( $p ) => baya_event( $p )['upcoming'] ) );
	$past = array_values( array_filter( $all, fn( $p ) => ! baya_event( $p )['upcoming'] ) );
	usort( $up, fn( $a, $b ) => strcmp( baya_event( $a )['start'], baya_event( $b )['start'] ) );
	usort( $past, fn( $a, $b ) => strcmp( baya_event( $b )['start'], baya_event( $a )['start'] ) );
	return [ $up, $past ];
}

// "Add to calendar": the event as an .ics file (all-day dates; DTEND is the day after the last day, as the format asks).
add_action( 'template_redirect', function () {
	if ( ! isset( $_GET['ics'] ) || ! is_singular( 'post' ) || 'events' !== baya_current_section() ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	$p   = get_queried_object();
	$e   = baya_event( $p );
	$esc = fn( $s ) => preg_replace( '/([,;\\\\])/', '\\\\$1', str_replace( [ "\r", "\n" ], ' ', html_entity_decode( wp_strip_all_tags( $s ), ENT_QUOTES, 'UTF-8' ) ) );
	$end = date_create( $e['end'] )->modify( '+1 day' )->format( 'Ymd' );
	$loc = trim( implode( ', ', array_filter( [ $e['venue'], $e['location'] ] ) ) );
	$ics = implode( "\r\n", array_filter( [ 'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Baya Systems//Events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
		'UID:event-' . $p->ID . '@bayasystems.com', 'DTSTAMP:' . gmdate( 'Ymd\THis\Z' ), 'DTSTART;VALUE=DATE:' . str_replace( '-', '', $e['start'] ), 'DTEND;VALUE=DATE:' . $end,
		'SUMMARY:' . $esc( get_the_title( $p ) ), $loc ? 'LOCATION:' . $esc( $loc ) : '', 'DESCRIPTION:' . $esc( ( $e['booth'] ? 'Baya Systems, ' . $e['booth'] . '. ' : '' ) . get_permalink( $p ) ),
		'URL:' . get_permalink( $p ), 'END:VEVENT', 'END:VCALENDAR' ] ) ) . "\r\n";
	nocache_headers();
	header( 'Content-Type: text/calendar; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename="' . $p->post_name . '.ics"' );
	header( 'X-Robots-Tag: noindex' );
	echo $ics; // phpcs:ignore WordPress.Security.EscapeOutput -- calendar text, escaped per RFC 5545 above
	exit;
}, 5 );

// ---------- press releases ----------
// Meta: _baya_dateline (city, as printed), _baya_dateline_date (date as printed), _baya_about (boilerplate HTML),
// _baya_contact (media contact HTML), _baya_pdf (optional: attachment id or URL of the release as a PDF).
function baya_press_wrap( $post, $html ) {
	if ( 'press' !== baya_section_of_post( $post ) ) {
		return $html;
	}
	$city  = get_post_meta( $post->ID, '_baya_dateline', true );
	$date  = get_post_meta( $post->ID, '_baya_dateline_date', true ) ?: get_the_date( 'F j, Y', $post );
	$about = get_post_meta( $post->ID, '_baya_about', true );
	$cont  = get_post_meta( $post->ID, '_baya_contact', true );
	$pdf   = get_post_meta( $post->ID, '_baya_pdf', true );
	$pdf   = is_numeric( $pdf ) ? wp_get_attachment_url( (int) $pdf ) : $pdf;
	$head  = ( $city && false === strpos( $html, 'c-press-dateline' ) ) ? '<p class="c-press-dateline"><span class="c-press-city">' . esc_html( $city ) . '</span><span class="c-post-sep" aria-hidden="true">—</span><time class="c-post-date" datetime="' . esc_attr( get_the_date( 'Y-m-d', $post ) ) . '">' . esc_html( $date ) . '</time></p>' : '';
	$tail  = ( $about ? '<section class="c-post-about c-press-about"><h2>About Baya Systems</h2>' . wp_kses_post( $about ) . '</section>' : '' )
		. ( $cont ? '<section class="c-press-contact"><h2>Media contact</h2>' . wp_kses_post( $cont ) . '</section>' : '' )
		. ( $pdf ? '<p class="c-press-pdf"><a class="c-btn-quiet" href="' . esc_url( $pdf ) . '" download>' . baya_icon( 'download', 16 ) . 'Download the release (PDF)</a></p>' : '' );
	// The announcement picture (only when the release sets _baya_hero): a wide 21:9 figure above the dateline; art that
	// carries logos or text (_baya_hero_uncropped on the image) is never cropped to 16:9 on small screens.
	$hero = '';
	$hid  = (int) get_post_meta( $post->ID, '_baya_hero', true );
	if ( $hid ) {
		$wide = get_post_meta( $hid, '_baya_hero_uncropped', true ) ? ' c-post-hero--wide' : '';
		$hero = '<figure class="alignwide c-press-hero"><span class="c-post-hero' . $wide . '">' . wp_get_attachment_image( $hid, 'full', false, [ 'loading' => 'eager', 'fetchpriority' => 'high', 'decoding' => 'async', 'sizes' => '(min-width: 1024px) 976px, calc(100vw - 32px)' ] ) . '</span></figure>';
	}
	return $hero . $head . $html . $tail;
}

// ---------- In the News ----------
// Meta: _baya_outlet (publication name), _baya_outlet_url (the article on the publication's site).
function baya_coverage_row( $p ) {
	$url    = get_post_meta( $p->ID, '_baya_outlet_url', true ) ?: get_permalink( $p );
	$out    = get_post_meta( $p->ID, '_baya_outlet', true );
	$ext    = 0 !== strpos( $url, home_url() );
	return '<li><a class="c-cov" href="' . esc_url( $url ) . '"' . ( $ext ? ' target="_blank" rel="noopener"' : '' ) . '>'
		. '<span class="c-cov-outlet">' . esc_html( $out ) . '</span><span class="c-cov-title">' . esc_html( get_the_title( $p ) ) . ( $ext ? '<span class="screen-reader-text"> (opens ' . esc_html( $out ?: 'the publication' ) . ' in a new tab)</span>' : '' ) . '</span>'
		. '<time class="c-cov-date" datetime="' . esc_attr( get_the_date( 'Y-m-d', $p ) ) . '">' . esc_html( get_the_date( 'M j, Y', $p ) ) . '</time>'
		. '<span class="c-cov-go">' . baya_icon( $ext ? 'external' : 'arrow', 16 ) . '</span></a></li>';
}

// ---------- media kit ----------
function baya_media_kit() {
	$up    = wp_upload_dir();
	$files = [ [ 'Logo pack', 'baya-systems-logo-pack.zip', 'ZIP' ], [ 'Colour logo', 'baya-systems-logo-colour.svg', 'SVG' ], [ 'Colour logo', 'baya-systems-logo-colour.png', 'PNG' ],
		[ 'White logo', 'baya-systems-logo-white.svg', 'SVG' ], [ 'White logo', 'baya-systems-logo-white.png', 'PNG' ] ];
	$li = '';
	foreach ( $files as [ $label, $file, $type ] ) {
		$path = $up['basedir'] . '/2026/11/' . $file;
		if ( ! file_exists( $path ) ) {
			continue;
		}
		$li .= '<li><a class="c-kit-file" href="' . esc_url( $up['baseurl'] . '/2026/11/' . $file ) . '" download><span class="c-kit-name">' . esc_html( $label ) . '</span><span class="c-kit-type">' . esc_html( $type . ' · ' . size_format( filesize( $path ), 0 ) ) . '</span>' . baya_icon( 'download', 16 ) . '</a></li>';
	}
	// the boilerplate of the newest press release that has one (word for word), and its Baya media contact
	$about = ''; $contact = '';
	foreach ( baya_cat_posts( 'press-releases', 0, 6 ) as $p ) {
		$about = $about ?: (string) get_post_meta( $p->ID, '_baya_about', true );
		$contact = $contact ?: (string) get_post_meta( $p->ID, '_baya_kit_contact', true );
	}
	return '<div class="c-kit">'
		. '<div class="c-kit-cell"><h3 class="c-kit-h">Logos</h3><ul class="c-kit-files">' . $li . '</ul><p class="c-kit-note">Use the logo as supplied: never recoloured, outlined or stretched.</p></div>'
		. '<div class="c-kit-cell"><h3 class="c-kit-h">About Baya Systems</h3><div class="c-kit-about" id="kit-about">' . wp_kses_post( $about ) . '</div>'
		. '<button type="button" class="c-btn-quiet c-copy-text" data-copy="#kit-about">' . baya_icon( 'link', 16 ) . 'Copy boilerplate</button></div>'
		. '<div class="c-kit-cell"><h3 class="c-kit-h">Media contact</h3><div class="c-kit-contact">' . ( $contact ? wp_kses_post( $contact ) : '' ) . '</div></div></div>';
}

// ---------- listing slots: [baya_list head|lead|grid|press|coverage|kit|news|upcoming|past] ----------
function baya_lead_card( $p ) {
	$img  = (int) get_post_thumbnail_id( $p ) ?: baya_post_image_id( $p );
	$lede = baya_post_lede( $p );
	$by   = get_post_meta( $p->ID, '_baya_author', true );
	$id   = 'lead-' . $p->ID;
	return '<a class="c-blog-lead" href="' . esc_url( get_permalink( $p ) ) . '" aria-labelledby="' . $id . '"><div class="c-blog-lead-media c-blog-media">'
		. ( $img ? wp_get_attachment_image( $img, 'full', false, [ 'loading' => 'eager', 'fetchpriority' => 'high', 'decoding' => 'async', 'sizes' => '(min-width: 1200px) 66vw, 100vw', 'alt' => '' ] ) : '' ) . '</div>'
		. '<div class="c-blog-lead-text">' . baya_post_meta_line( $p, 'c-post-eyebrow-line' )
		. '<h2 class="c-blog-lead-title" id="' . $id . '">' . esc_html( get_the_title( $p ) ) . '</h2>'
		. ( $lede ? '<p class="c-blog-lead-lede">' . esc_html( wp_trim_words( $lede, 32, '…' ) ) . '</p>' : '' )
		. ( $by ? '<p class="c-blog-lead-by">' . esc_html( $by ) . '</p>' : '' ) . baya_card_go() . '</div></a>';
}

function baya_list_sec_head( $title, $link = '', $label = '', $id = '' ) {
	return '<div class="c-list-sec-head"' . ( $id ? ' id="' . esc_attr( $id ) . '"' : '' ) . '><h2 class="c-list-h2">' . esc_html( $title ) . '</h2>'
		. ( $link ? '<a class="c-list-all" href="' . esc_url( $link ) . '">' . esc_html( $label ) . baya_icon( 'arrow', 16 ) . '</a>' : '' ) . '</div>';
}

function baya_list_slot( $name, $cls ) {
	$key = baya_current_section();
	$s   = baya_sections()[ $key ];
	$c   = ' class="' . esc_attr( $cls ) . '"';
	switch ( $name ) {
		case 'head': // plain section name as the H1, the marketing line under it; a breadcrumb for nested sections
			$trail = baya_section_trail( $key, false );
			$crumb = '';
			if ( $trail ) {
				$crumb = '<nav aria-label="Breadcrumb"><ol class="c-post-crumbs c-list-crumbs"><li><a href="' . esc_url( home_url( '/' ) ) . '">Home</a></li>'
					. implode( '', array_map( fn( $t ) => '<li><a href="' . esc_url( $t[1] ) . '">' . esc_html( $t[0] ) . '</a></li>', $trail ) ) . '<li aria-current="page">' . esc_html( $s['name'] ) . '</li></ol></nav>';
			}
			return '<div' . $c . '><div class="c-blog-head">' . $crumb . '<h1 class="c-blog-title">' . esc_html( $s['name'] ) . '</h1><p class="c-blog-lede">' . esc_html( $s['desc'] ) . '</p></div></div>';
		case 'lead':
			$p = baya_cat_posts( $s['slug'], 0, 1 )[0] ?? null;
			return $p ? '<div' . $c . '>' . baya_lead_card( $p ) . '</div>' : '';
		case 'grid':
			$rest = array_slice( baya_cat_posts( $s['slug'] ), 1 );
			return $rest ? '<div' . $c . '><div class="c-blog-grid">' . implode( '', array_map( 'baya_post_card', $rest ) ) . '</div></div>' : '';
		case 'press': // Newsroom: the latest press release as the lead card, the next three as a grid
			$ps = baya_cat_posts( 'press-releases', 0, 4 );
			if ( ! $ps ) {
				return '';
			}
			return '<section' . $c . ' aria-labelledby="nr-press">' . str_replace( '<h2 class="c-list-h2">', '<h2 class="c-list-h2" id="nr-press">', baya_list_sec_head( 'Press releases', baya_section_url( 'press' ), 'All press releases' ) )
				. baya_lead_card( $ps[0] ) . ( count( $ps ) > 1 ? '<div class="c-blog-grid">' . implode( '', array_map( 'baya_post_card', array_slice( $ps, 1 ) ) ) . '</div>' : '' ) . '</section>';
		case 'coverage': // Newsroom: In the News, outlet + headline + date, each linking out
			$ns = baya_cat_posts( 'in-the-news', 0, 5 );
			return $ns ? '<section' . $c . ' aria-labelledby="nr-news">' . str_replace( '<h2 class="c-list-h2">', '<h2 class="c-list-h2" id="nr-news">', baya_list_sec_head( 'In the News', baya_section_url( 'news' ), 'All coverage' ) )
				. '<ul class="c-cov-list">' . implode( '', array_map( 'baya_coverage_row', $ns ) ) . '</ul></section>' : '';
		case 'kit':
			return '<section' . $c . ' aria-labelledby="media-kit-h">' . str_replace( '<h2 class="c-list-h2">', '<h2 class="c-list-h2" id="media-kit-h">', baya_list_sec_head( 'Media kit', '', '', 'media-kit' ) ) . baya_media_kit() . '</section>';
		case 'news': // In the News listing: every item
			$ns = baya_cat_posts( 'in-the-news' );
			return $ns ? '<div' . $c . '><ul class="c-cov-list">' . implode( '', array_map( 'baya_coverage_row', $ns ) ) . '</ul></div>' : '';
		case 'upcoming':
			[ $up ] = baya_events_split();
			$body = $up ? '<div class="c-event-list">' . implode( '', array_map( 'baya_event_card', $up ) ) . '</div>'
				: '<p class="c-event-empty">Our 2027 dates are being confirmed. Want to meet at an event? <a href="' . esc_url( home_url( '/contact/?enquiry=general&from=/events/' ) ) . '">Talk to an architect</a></p>';
			return '<section' . $c . ' aria-labelledby="ev-up">' . str_replace( '<h2 class="c-list-h2">', '<h2 class="c-list-h2" id="ev-up">', baya_list_sec_head( 'Upcoming' ) ) . $body . '</section>';
		case 'past':
			[ , $past ] = baya_events_split();
			return $past ? '<section' . $c . ' aria-labelledby="ev-past">' . str_replace( '<h2 class="c-list-h2">', '<h2 class="c-list-h2" id="ev-past">', baya_list_sec_head( 'Past events' ) )
				. '<div class="c-event-list c-event-list-past">' . implode( '', array_map( fn( $p ) => baya_event_card( $p, true ), $past ) ) . '</div></section>' : '';
	}
	return '';
}

// ---------- single slots that only some sections use: [baya_post event|outlet] ----------
function baya_editorial_post_slot( $name, $c, $post ) {
	switch ( $name ) {
		case 'event': // facts (hairline rows), Register and Add to calendar beside the 16:9 image
			$e   = baya_event( $post );
			$img = (int) get_post_thumbnail_id( $post );
			$cta = $e['upcoming']
				? ( $e['register'] ? '<a class="c-btn" href="' . esc_url( $e['register'] ) . '" target="_blank" rel="noopener">Register' . baya_icon( 'external', 16 ) . '<span class="screen-reader-text"> (opens the organiser’s site in a new tab)</span></a>' : '' )
					. '<a class="c-btn-quiet" href="' . esc_url( add_query_arg( 'ics', '1', get_permalink( $post ) ) ) . '" download>' . baya_icon( 'calendar', 16 ) . 'Add to calendar</a>'
				: '<p class="c-event-over">This event has ended.' . ( $e['register'] ? ' <a href="' . esc_url( $e['register'] ) . '" target="_blank" rel="noopener">Event website<span class="screen-reader-text"> (opens in a new tab)</span></a>' : '' ) . '</p>';
			return '<div' . $c . '><div class="c-event-panel"><div class="c-event-text">' . baya_event_rows( $e, true ) . '<div class="c-event-cta">' . $cta . '</div></div>'
				. '<div class="c-event-media">' . ( $img ? wp_get_attachment_image( $img, 'large', false, [ 'loading' => 'eager', 'decoding' => 'async', 'sizes' => '(min-width: 1200px) 50vw, 100vw' ] ) : '' ) . '</div></div></div>';
		case 'outlet': // In the News single: where it ran, and the way out to it
			$out = get_post_meta( $post->ID, '_baya_outlet', true );
			$url = get_post_meta( $post->ID, '_baya_outlet_url', true );
			return $url ? '<p' . $c . '><a class="c-btn" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">Read on ' . esc_html( $out ?: 'the publication' ) . baya_icon( 'external', 16 ) . '<span class="screen-reader-text"> (opens in a new tab)</span></a></p>' : '';
	}
	return '';
}

// Events and press singles: the eyebrow. Events show their dates, not the post date.
function baya_event_eyebrow( $post ) {
	$e = baya_event( $post );
	return '<span class="c-post-eyebrow-line"><span class="c-post-cat">' . esc_html( $e['upcoming'] ? 'Upcoming event' : 'Past event' ) . '</span><span class="c-post-sep" aria-hidden="true">·</span>'
		. '<time class="c-post-date" datetime="' . esc_attr( $e['start'] ) . '">' . esc_html( baya_event_range( $e ) ) . '</time></span>';
}

// ---------- search and sharing: section titles, structured data (inc/seo.php calls these) ----------
function baya_section_seo( $what ) {
	$k = baya_is_section_archive() ? baya_current_section() : '';
	return $k ? ( baya_sections()[ $k ][ 'title' === $what ? 'title' : 'seo_desc' ] ?? '' ) : '';
}

// The JSON-LD graph, adjusted per section: press and coverage are NewsArticle, an event is an Event (not an article),
// a listing is a CollectionPage with its breadcrumb.
add_filter( 'baya_seo_graph', function ( $graph, $url ) {
	$home = home_url( '/' );
	if ( baya_is_section_archive() ) {
		$k = baya_current_section();
		foreach ( $graph as &$n ) {
			if ( 'WebPage' === ( $n['@type'] ?? '' ) ) {
				$n['@type'] = 'CollectionPage';
				$n['@id'] = $url . '#webpage'; $n['url'] = $url;
				$n['breadcrumb'] = [ '@id' => $url . '#breadcrumb' ];
			}
		}
		unset( $n );
		$crumbs = array_merge( [ [ 'Home', $home ] ], baya_section_trail( $k ) );
		$graph[] = [ '@type' => 'BreadcrumbList', '@id' => $url . '#breadcrumb', 'itemListElement' => array_map( fn( $c, $i ) => [ '@type' => 'ListItem', 'position' => $i + 1, 'name' => $c[0], 'item' => $c[1] ], $crumbs, array_keys( $crumbs ) ) ];
		return $graph;
	}
	if ( ! is_singular( 'post' ) ) {
		return $graph;
	}
	$post = get_queried_object();
	$sec  = baya_section_of_post( $post );
	foreach ( $graph as $i => &$n ) {
		if ( 'BlogPosting' !== ( $n['@type'] ?? '' ) ) {
			continue;
		}
		if ( in_array( $sec, [ 'press', 'news' ], true ) ) {
			$n['@type'] = 'NewsArticle';
			unset( $n['speakable'] );
			$n['speakable'] = [ '@type' => 'SpeakableSpecification', 'cssSelector' => [ '.c-post-title', '.c-post-subtitle' ] ];
			if ( 'press' === $sec ) {
				$city = get_post_meta( $post->ID, '_baya_dateline', true );
				if ( $city ) {
					$n['dateline'] = $city;
				}
			}
			if ( 'news' === $sec ) {
				$n['publisher'] = [ '@type' => 'Organization', 'name' => get_post_meta( $post->ID, '_baya_outlet', true ) ?: 'Unknown' ];
				$n['sameAs'] = get_post_meta( $post->ID, '_baya_outlet_url', true ) ?: null;
				$n['about'] = [ '@id' => $home . '#organization' ];
				unset( $n['copyrightHolder'], $n['copyrightYear'], $n['wordCount'], $n['timeRequired'], $n['hasPart'] );
			}
		}
		if ( 'events' === $sec ) {
			$e   = baya_event( $post );
			$loc = $e['online'] ? [ '@type' => 'VirtualLocation', 'url' => $e['register'] ?: get_permalink( $post ) ]
				: [ '@type' => 'Place', 'name' => $e['venue'] ?: $e['location'], 'address' => $e['location'] ];
			$graph[ $i ] = array_filter( [ '@type' => 'Event', '@id' => $url . '#event', 'name' => get_the_title( $post ), 'url' => $url,
				'description' => $n['description'] ?? null, 'image' => [ '@id' => $url . '#primaryimage' ], 'startDate' => $e['start'], 'endDate' => $e['end'],
				'eventStatus' => 'https://schema.org/EventScheduled',
				'eventAttendanceMode' => $e['online'] ? 'https://schema.org/OnlineEventAttendanceMode' : 'https://schema.org/OfflineEventAttendanceMode',
				'location' => $loc, 'mainEntityOfPage' => [ '@id' => $url . '#webpage' ],
				'sponsor' => [ '@id' => $home . '#organization' ], 'inLanguage' => 'en-US' ], fn( $v ) => null !== $v && '' !== $v );
			continue;
		}
		$n = array_filter( $n, fn( $v ) => null !== $v );
	}
	unset( $n );
	return $graph;
}, 10, 2 );

// ---------- internal links: never through a redirect (Page Checklist). Pages built before the rename still link to the old
// listing addresses; the finished HTML is corrected here, so every page links to the final URL whoever built it. ----------
add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		$map = [ '/resources/#blog' => '/blog/', '/category/blog/' => '/blog/', '/news/#press-releases' => '/newsroom/press-releases/', '/news/#press' => '/newsroom/press-releases/',
			'/news/#coverage' => '/newsroom/in-the-news/', '/news/#news' => '/newsroom/in-the-news/', '/news/#newsletters' => '/newsroom/', '/news/' => '/newsroom/', '/latest-at-baya/' => '/newsroom/' ];
		return preg_replace_callback( '#href="(' . preg_quote( home_url(), '#' ) . '|https?://(?:www\.)?bayasystems\.com)?(/(?:resources/\#blog|category/blog/|news/(?:\#[a-z-]+)?|latest-at-baya/))"#', function ( $m ) use ( $map ) {
			return 'href="' . ( $m[1] && false === strpos( $m[1], 'bayasystems.com' ) ? $m[1] : '' ) . ( $map[ $m[2] ] ?? $m[2] ) . '"';
		}, $html );
	} );
}, 3 );
