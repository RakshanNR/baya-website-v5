<?php
/**
 * Search and sharing basics, until (or unless) an SEO plugin takes over: page title, meta description, Open Graph and
 * Twitter tags, and one JSON-LD graph (Organization + WebSite on every page, WebPage, and BreadcrumbList on inner pages).
 * Titles and descriptions come from post meta (_baya_seo_title, _baya_seo_desc), written by setup/apply-seo.py.
 * WordPress already prints the canonical link. Everything here describes only what is on the page (Google's guidelines).
 *
 * This is the ONE schema source (nothing else on the site prints JSON-LD). Beyond the basics it adds:
 *  - Product (WeaveIP, Coherent / Non-Coherent / Custom Fabric IP, NeuraScale) and SoftwareApplication (WeaverPro,
 *    FabricStudio), chosen by page slug (baya_seo_products()). No price or review is claimed, so no Offer is printed.
 *  - FAQPage, from post meta `_baya_faq`: a JSON array of {"q": "Question", "a": "Answer"} objects (plain text, or the same
 *    inline HTML the visible answer uses). The FAQ pattern (setup/patterns.py faq()) writes it with update_post_meta(); the
 *    questions and answers printed here must match the visible accordion word for word.
 * Sitemap: pages and posts only (no category, tag, author or attachment sitemaps), so it lists canonical 200 URLs only.
 * Titles: a post's search title is short (45 or fewer, so 60 with the suffix) + " | Baya Systems" and never the H1 (written by setup/import-post.py,
 * with a computed fallback below); descriptions are 155 characters or fewer.
 */
defined( 'ABSPATH' ) || exit;

function baya_seo_active() {
	// Step aside if a dedicated SEO plugin is present, so nothing is printed twice.
	return ! ( defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' ) || class_exists( 'The_SEO_Framework\Load' ) );
}

function baya_seo_meta( $key ) {
	$id = is_singular() ? get_queried_object_id() : 0;
	if ( ! $id && function_exists( 'baya_section_seo' ) ) { // section listings: /blog/, /newsroom/, /events/ … (inc/editorial.php)
		return baya_section_seo( $key );
	}
	return $id ? (string) get_post_meta( $id, '_baya_seo_' . $key, true ) : '';
}

// The search title: written meta first; a post with none gets its H1 cut at a word boundary (45 or fewer, so 60 with the suffix) + " | Baya Systems".
function baya_seo_title() {
	$t = baya_seo_meta( 'title' );
	if ( ! $t && is_singular( 'post' ) ) {
		$h = html_entity_decode( get_the_title(), ENT_QUOTES, 'UTF-8' );
		$h = mb_strlen( $h ) > 45 ? rtrim( preg_replace( '/\s+\S*$/u', '', mb_substr( $h, 0, 46 ) ), ' :,;-' ) : $h;
		$t = $h . ' | Baya Systems';
	}
	return $t;
}

// Descriptions are 155 characters or fewer, cut at a word boundary.
function baya_seo_cap( $d ) {
	return mb_strlen( $d ) > 155 ? rtrim( preg_replace( '/\s+\S*$/u', '', mb_substr( $d, 0, 154 ) ), ' ,;:' ) . '…' : $d;
}

// Product and SoftwareApplication pages: slug => [ schema type, name ].
function baya_seo_products() {
	return apply_filters( 'baya_seo_products', [
		'weaveip' => [ 'Product', 'WeaveIP' ], 'coherent-fabric' => [ 'Product', 'Cache-coherent fabric IP' ], 'non-coherent-fabric' => [ 'Product', 'Non-coherent fabric IP' ],
		'custom-fabric' => [ 'Product', 'Custom-protocol fabric IP' ], 'neurascale' => [ 'Product', 'NeuraScale' ], 'die-to-die-ip' => [ 'Product', 'Die-to-die IP' ],
		'weaverpro' => [ 'SoftwareApplication', 'WeaverPro' ], 'fabricstudio' => [ 'SoftwareApplication', 'FabricStudio' ], 'cachestudio' => [ 'SoftwareApplication', 'CacheStudio' ],
	] );
}

add_filter( 'pre_get_document_title', function ( $title ) {
	return baya_seo_active() && baya_seo_title() ? baya_seo_title() : $title;
} );

// Sitemap: canonical pages and posts only. Drop the category/tag (taxonomies) and author (users) sitemaps; attachments are never listed.
add_filter( 'wp_sitemaps_add_provider', function ( $provider, $name ) {
	return in_array( $name, [ 'taxonomies', 'users' ], true ) ? false : $provider;
}, 10, 2 );
add_filter( 'wp_sitemaps_post_types', function ( $types ) {
	unset( $types['attachment'] );
	return $types;
} );
// Option and stale pages stay out of the sitemap and search (audit 2026-12-10): the chip-film home option (noindex in
// inc/chipfilm.php) and the pre-4.0 "home" page, a duplicate of the front page with the same title.
function baya_seo_hidden_page_ids() {
	$ids = get_posts( [ 'post_type' => 'page', 'fields' => 'ids', 'numberposts' => -1, 'meta_key' => '_baya_chipfilm' ] );
	foreach ( [ 'home', 'home-legacy' ] as $slug ) { // the pre-4.0 "home" and the parked previous front page (messaging rebuild)
		$old = get_page_by_path( $slug );
		if ( $old ) {
			$ids[] = $old->ID;
		}
	}
	// Draft-noindex pages (SystemStudio, the implementation shell): setup/build-page.py NOINDEX → _baya_noindex.
	$ids = array_merge( $ids, get_posts( [ 'post_type' => 'page', 'post_status' => 'any', 'fields' => 'ids', 'numberposts' => -1, 'meta_key' => '_baya_noindex' ] ) );
	$front = (int) get_option( 'page_on_front' );
	return array_values( array_diff( array_map( 'intval', $ids ), [ $front ] ) );
}
add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'page' === $post_type ) {
		$args['post__not_in'] = array_merge( $args['post__not_in'] ?? [], baya_seo_hidden_page_ids() );
	}
	return $args;
}, 10, 2 );
add_filter( 'wp_robots', function ( $robots ) {
	if ( is_page() && in_array( get_queried_object_id(), baya_seo_hidden_page_ids(), true ) ) {
		$robots['noindex'] = true;
		unset( $robots['max-image-preview'] );
	}
	return $robots;
} );
// Editorial Image Standard v0.1 (DRAFT): every post shares the centred 1.91:1 crop of its 16:9 master, generated by WordPress
// as the hard-cropped 'baya-og' size (1200 × 630). Older images that have no such crop share their full size.
add_action( 'after_setup_theme', function () {
	add_image_size( 'baya-og', 1200, 630, true );
} );
function baya_seo_og_image( $id ) {
	$og = wp_get_attachment_image_src( $id, 'baya-og' );
	if ( $og && 1200 === (int) $og[1] && 630 === (int) $og[2] ) {
		return [ $og[0], 1200, 630 ];
	}
	return array_slice( (array) wp_get_attachment_image_src( $id, 'full' ), 0, 3 );
}

// Local review placeholders (setup/editorial-draft.py, meta _baya_placeholder) never reach search or the sitemap.
add_filter( 'wp_robots', function ( $robots ) {
	if ( is_singular( 'post' ) && get_post_meta( get_queried_object_id(), '_baya_placeholder', true ) ) {
		$robots['noindex'] = true;
		unset( $robots['max-image-preview'] );
	}
	return $robots;
} );
add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'post' === $post_type ) {
		$args['meta_query'] = [ [ 'key' => '_baya_placeholder', 'compare' => 'NOT EXISTS' ] ];
	}
	return $args;
}, 10, 2 );

// Thin archives stay out of search results too.
add_filter( 'wp_robots', function ( $robots ) {
	if ( is_author() || ( is_category() && ! ( function_exists( 'baya_is_section_archive' ) && baya_is_section_archive() ) ) || is_tag() || is_attachment() || is_date() ) {
		$robots['noindex'] = true;
		unset( $robots['max-image-preview'] );
	}
	return $robots;
} );

add_action( 'wp_head', function () {
	if ( ! baya_seo_active() ) {
		return;
	}
	$title = baya_seo_title() ?: wp_get_document_title();
	$desc  = baya_seo_meta( 'desc' );
	$url   = is_front_page() ? home_url( '/' ) : ( is_singular() ? get_permalink() : ( function_exists( 'baya_is_section_archive' ) && baya_is_section_archive() ? baya_section_url( baya_current_section() ) : home_url( add_query_arg( [] ) ) ) );
	$image = wp_upload_dir()['baseurl'] . '/2026/11/data-movement-fast.jpg'; // brand 3D render, 2400 × 1350
	$iw    = 2400; $ih = 1350;
	$name  = 'Baya Systems';
	$post  = is_singular( 'post' ) ? get_queried_object() : null;
	if ( $post && has_post_thumbnail( $post ) ) { // a post shares its own image: the centred 1200 × 630 crop of its master (Editorial Image Standard v0.1, DRAFT)
		[ $image, $iw, $ih ] = baya_seo_og_image( get_post_thumbnail_id( $post ) );
	}
	if ( $post && ! $desc ) {
		$desc = wp_trim_words( wp_strip_all_tags( $post->post_excerpt ?: $post->post_content ), 28, '…' );
	}
	$desc = baya_seo_cap( $desc );

	if ( $desc ) {
		printf( '<meta name="description" content="%s">' . "\n", esc_attr( $desc ) );
	}
	$author = $post ? get_post_meta( $post->ID, '_baya_author', true ) : '';
	$cat    = $post ? ( get_the_category( $post->ID )[0]->name ?? '' ) : '';
	$og     = [ 'og:type' => $post ? 'article' : 'website', 'og:site_name' => $name, 'og:title' => $title, 'og:description' => $desc, 'og:url' => $url, 'og:image' => $image,
		'og:image:width' => (string) $iw, 'og:image:height' => (string) $ih,
		'og:image:alt' => $post && has_post_thumbnail( $post ) ? (string) get_post_meta( get_post_thumbnail_id( $post ), '_wp_attachment_image_alt', true ) : '', 'og:locale' => 'en_US' ];
	if ( $post ) {
		$og += [ 'article:published_time' => get_the_date( 'c', $post ), 'article:modified_time' => get_the_modified_date( 'c', $post ), 'article:section' => $cat, 'article:author' => $author ];
	}
	foreach ( $og as $p => $v ) {
		if ( $v ) {
			printf( '<meta property="%s" content="%s">' . "\n", esc_attr( $p ), esc_attr( $v ) );
		}
	}
	$tw = [ 'twitter:card' => 'summary_large_image', 'twitter:site' => '@bayasystems', 'twitter:title' => $title, 'twitter:description' => $desc, 'twitter:image' => $image ];
	if ( $post ) {
		$tw += [ 'twitter:label1' => 'Written by', 'twitter:data1' => $author ?: $name, 'twitter:label2' => 'Reading time', 'twitter:data2' => baya_reading_minutes( $post ) . ' min' ];
	}
	foreach ( $tw as $p => $v ) {
		if ( $v ) {
			printf( '<meta name="%s" content="%s">' . "\n", esc_attr( $p ), esc_attr( $v ) );
		}
	}

	$home  = home_url( '/' );
	$graph = [
		[ '@type' => 'Organization', '@id' => $home . '#organization', 'name' => $name, 'url' => $home,
			// colour PNG (1200 × 468, rendered from Brand Assets/baya-logo-fullcolour-trim.svg) for search results
			'logo' => [ '@type' => 'ImageObject', '@id' => $home . '#logo', 'url' => get_stylesheet_directory_uri() . '/assets/baya-logo-colour.png', 'contentUrl' => get_stylesheet_directory_uri() . '/assets/baya-logo-colour.png', 'width' => 1200, 'height' => 468, 'caption' => $name ],
			'image' => [ '@id' => $home . '#logo' ],
			'address' => [ '@type' => 'PostalAddress', 'addressLocality' => 'Santa Clara', 'addressRegion' => 'CA', 'postalCode' => '95054', 'addressCountry' => 'US' ],
			'sameAs' => [ 'https://www.linkedin.com/company/bayasystems', 'https://www.youtube.com/@BayaSystems', 'https://x.com/bayasystems' ] ],
		[ '@type' => 'WebSite', '@id' => $home . '#website', 'url' => $home, 'name' => $name, 'publisher' => [ '@id' => $home . '#organization' ] ],
		[ '@type' => 'WebPage', '@id' => $url . '#webpage', 'url' => $url, 'name' => $title, 'description' => $desc ?: null, 'inLanguage' => 'en-US',
			'isPartOf' => [ '@id' => $home . '#website' ], 'about' => [ '@id' => $home . '#organization' ], 'primaryImageOfPage' => [ '@type' => 'ImageObject', 'url' => $image ] ],
	];
	if ( is_singular() && ! is_front_page() ) {
		$graph[2]['breadcrumb'] = [ '@id' => $url . '#breadcrumb' ];
		$crumbs = [ [ 'Home', $home ] ];
		if ( $post ) { // the visible breadcrumb: Home / Blog / title, Home / Newsroom / Press Releases / title, Home / Events / title
			$crumbs = array_merge( $crumbs, function_exists( 'baya_section_trail' ) ? baya_section_trail( baya_section_of_post( $post ) ) : [ [ 'Blog', home_url( '/blog/' ) ] ] );
		}
		foreach ( array_reverse( get_post_ancestors( get_queried_object_id() ) ) as $anc ) { // /platform/build-or-buy/, /solutions/…
			$crumbs[] = [ get_the_title( $anc ), get_permalink( $anc ) ];
		}
		if ( is_page( 'news' ) ) {
			$crumbs[] = [ 'Company', home_url( '/about/' ) ]; // Home / Company / News (SPEC §3.28)
		}
		$crumbs[] = [ get_the_title(), $url ];
		$graph[] = [ '@type' => 'BreadcrumbList', '@id' => $url . '#breadcrumb', 'itemListElement' => array_map( fn( $c, $i ) => [ '@type' => 'ListItem', 'position' => $i + 1, 'name' => $c[0], 'item' => $c[1] ], $crumbs, array_keys( $crumbs ) ) ];
	}
	// A post is an article: who wrote it, when, for whom, how long; its sections and image. All of it is on the page.
	if ( $post ) {
		[ $toc ] = baya_post_sections( $post );
		$words   = str_word_count( wp_strip_all_tags( $post->post_content ) );
		$person  = $author ? [ '@type' => 'Person', '@id' => $home . '#/person/' . sanitize_title( $author ), 'name' => $author,
			'jobTitle' => get_post_meta( $post->ID, '_baya_author_role', true ) ?: null, 'worksFor' => [ '@id' => $home . '#organization' ] ] : null;
		$graph[2]['@type'] = 'WebPage';
		$graph[2]['datePublished'] = get_the_date( 'c', $post );
		$graph[2]['dateModified']  = get_the_modified_date( 'c', $post );
		$graph[2]['primaryImageOfPage'] = [ '@id' => $url . '#primaryimage' ];
		$graph[] = [ '@type' => 'ImageObject', '@id' => $url . '#primaryimage', 'url' => $image, 'contentUrl' => $image, 'width' => (int) $iw, 'height' => (int) $ih,
			'caption' => get_post_meta( get_post_thumbnail_id( $post ), '_wp_attachment_image_alt', true ) ?: null ];
		if ( $person ) {
			$graph[] = array_filter( $person, fn( $v ) => null !== $v );
		}
		$graph[] = [ '@type' => 'BlogPosting', '@id' => $url . '#article', 'headline' => get_the_title( $post ), 'description' => $desc ?: null, 'url' => $url,
			'mainEntityOfPage' => [ '@id' => $url . '#webpage' ], 'isPartOf' => [ '@id' => $home . '#website' ], 'image' => [ '@id' => $url . '#primaryimage' ],
			'datePublished' => get_the_date( 'c', $post ), 'dateModified' => get_the_modified_date( 'c', $post ),
			'author' => $person ? [ '@id' => $person['@id'] ] : [ '@id' => $home . '#organization' ], 'publisher' => [ '@id' => $home . '#organization' ],
			'articleSection' => $cat ?: null, 'inLanguage' => 'en-US', 'wordCount' => $words, 'timeRequired' => 'PT' . baya_reading_minutes( $post ) . 'M',
			'isAccessibleForFree' => true, 'copyrightHolder' => [ '@id' => $home . '#organization' ], 'copyrightYear' => (int) get_the_date( 'Y', $post ),
			'hasPart' => $toc ? array_map( fn( $s ) => [ '@type' => 'WebPageElement', 'name' => $s[1], 'url' => $url . '#' . $s[0] ], $toc ) : null,
			// the parts an assistant or a voice reader should quote: the title and the opening of the article
			'speakable' => [ '@type' => 'SpeakableSpecification', 'cssSelector' => [ '.c-post-title', '.c-prose > p:first-of-type' ] ] ];
	}
	// Product / SoftwareApplication on the product pages.
	$slug = is_page() ? get_post_field( 'post_name', get_queried_object_id() ) : '';
	$prod = baya_seo_products()[ $slug ] ?? null;
	if ( $prod ) {
		$node = [ '@type' => $prod[0], '@id' => $url . '#product', 'name' => $prod[1], 'description' => $desc ?: null, 'url' => $url,
			'image' => $image, 'brand' => [ '@id' => $home . '#organization' ], 'publisher' => 'SoftwareApplication' === $prod[0] ? [ '@id' => $home . '#organization' ] : null,
			'mainEntityOfPage' => [ '@id' => $url . '#webpage' ] ];
		if ( 'SoftwareApplication' === $prod[0] ) {
			$node['applicationCategory'] = 'DeveloperApplication';
		} else {
			$node['category'] = 'Semiconductor IP';
			$node['manufacturer'] = [ '@id' => $home . '#organization' ];
		}
		$graph[] = $node;
	}
	// v5: /products/ carries every product as a section (inc/v5.php baya_v5_products()).
	if ( 'products' === $slug && function_exists( 'baya_v5_products' ) ) {
		foreach ( baya_v5_products() as $a => $pr ) {
			$n = [ '@type' => $pr[0], '@id' => $url . '#' . $a, 'name' => $pr[1], 'description' => $pr[2], 'url' => $url . '#' . $a,
				'brand' => [ '@id' => $home . '#organization' ], 'mainEntityOfPage' => [ '@id' => $url . '#webpage' ] ];
			if ( 'SoftwareApplication' === $pr[0] ) {
				$n['applicationCategory'] = 'DeveloperApplication';
				$n['publisher'] = [ '@id' => $home . '#organization' ];
			} else {
				$n['category'] = 'Semiconductor IP';
				$n['manufacturer'] = [ '@id' => $home . '#organization' ];
			}
			$graph[] = $n;
		}
	}
	// FAQPage from post meta _baya_faq: [ { "q": "…", "a": "…" }, … ].
	if ( is_singular() ) {
		$faq = get_post_meta( get_queried_object_id(), '_baya_faq', true );
		$faq = is_string( $faq ) ? json_decode( $faq, true ) : $faq;
		$qa  = [];
		foreach ( is_array( $faq ) ? $faq : [] as $f ) {
			if ( ! empty( $f['q'] ) && ! empty( $f['a'] ) ) {
				$qa[] = [ '@type' => 'Question', 'name' => wp_strip_all_tags( $f['q'] ), 'acceptedAnswer' => [ '@type' => 'Answer', 'text' => wp_kses( $f['a'], [ 'a' => [ 'href' => true ], 'p' => [], 'br' => [], 'strong' => [], 'em' => [], 'ul' => [], 'ol' => [], 'li' => [] ] ) ] ];
			}
		}
		if ( $qa ) {
			$graph[] = [ '@type' => 'FAQPage', '@id' => $url . '#faq', 'url' => $url, 'isPartOf' => [ '@id' => $url . '#webpage' ], 'mainEntity' => $qa ];
		}
	}
	$graph = apply_filters( 'baya_seo_graph', $graph, $url ); // per-section types: NewsArticle, Event, CollectionPage (inc/editorial.php)
	$graph = array_map( fn( $n ) => array_filter( $n, fn( $v ) => null !== $v ), $graph );
	echo '<script type="application/ld+json">' . wp_json_encode( [ '@context' => 'https://schema.org', '@graph' => $graph ], JSON_UNESCAPED_SLASHES ) . "</script>\n";
}, 2 );

// /llms.txt: a plain map of the site for AI assistants and answer engines (llmstxt.org): what Baya Systems is, then every
// page and post with its search description. Built from the same titles and descriptions as the pages' own meta.
add_action( 'parse_request', function ( $wp ) {
	if ( ! baya_seo_active() || 'llms.txt' !== trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		return;
	}
	$front = (int) get_option( 'page_on_front' );
	$line  = function ( $p ) {
		$t = get_post_meta( $p->ID, '_baya_seo_title', true ) ?: get_the_title( $p );
		$d = get_post_meta( $p->ID, '_baya_seo_desc', true );
		return '- [' . preg_replace( '/\s*\|\s*Baya Systems$/', '', $t ) . '](' . get_permalink( $p ) . ')' . ( $d ? ': ' . $d : '' );
	};
	$pages = get_posts( [ 'post_type' => 'page', 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'menu_order title', 'order' => 'ASC', 'exclude' => array_merge( [ $front ], baya_seo_hidden_page_ids() ) ] );
	$prods = function_exists( 'baya_v5_products' ) && ( $pp = get_page_by_path( 'products' ) ) ? baya_v5_products() : [];
	$posts = get_posts( [ 'post_type' => 'post', 'post_status' => 'publish', 'numberposts' => 50 ] );
	$out   = "# Baya Systems\n\n> " . ( get_post_meta( $front, '_baya_seo_desc', true ) ?: get_bloginfo( 'description' ) ) . "\n\n"
		. "Baya Systems is headquartered in Santa Clara, California. Website: " . home_url( '/' ) . "\n\n"
		. "## Pages\n\n" . implode( "\n", array_map( $line, $pages ) ) . "\n"
		. ( $prods ? "\n## Products\n\n" . implode( "\n", array_map( fn( $a, $pr ) => '- [' . $pr[1] . '](' . get_permalink( $pp ) . '#' . $a . '): ' . $pr[2], array_keys( $prods ), $prods ) ) . "\n" : '' )
		. ( $posts ? "\n## Blog and news\n\n" . implode( "\n", array_map( $line, $posts ) ) . "\n" : '' );
	header( 'Content-Type: text/plain; charset=utf-8' );
	header( 'X-Robots-Tag: noindex' );
	echo $out; // phpcs:ignore WordPress.Security.EscapeOutput -- plain text
	exit;
}, 1 );
