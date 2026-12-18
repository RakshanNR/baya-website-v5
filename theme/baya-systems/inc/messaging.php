<?php
/**
 * Messaging rebuild (14 Dec 2026, Messaging-2026-12/SPEC.md): site-wide parts the Elementor atomic widgets cannot express.
 *  1. "from" on every "Talk to an architect" link: builders write `from=__PATH__`; the finished page gets the current path.
 *  2. The contact form (§1.4): one native form, [baya_contact] (slot paragraph), posting to /wp-json/baya/v1/contact, which
 *     keeps each enquiry as a private baya_lead post and mails the site admin. D28: the CRM/sales inbox is not confirmed, so
 *     this stands in for the endpoint until it is (the old WS Form 2 is no longer placed on /contact/).
 *  3. ResourceFilter (§3.27): chips + cards carry c-rf-* classes; assets/js/baya-filter.js filters them. All cards stay in the HTML.
 */

defined( 'ABSPATH' ) || exit;

// 1 · from=__PATH__ → the page's own path.
add_action( 'template_redirect', function () {
	if ( is_admin() || isset( $_GET['elementor-preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	ob_start( function ( $html ) {
		if ( false === strpos( $html, '__PATH__' ) ) {
			return $html;
		}
		$path = '/' . ltrim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH ), '/' ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		return str_replace( '__PATH__', esc_attr( rawurlencode( $path ) ), $html );
	} );
}, 1 );

// 2 · contact form.
add_action( 'init', function () {
	register_post_type( 'baya_lead', [ 'label' => 'Enquiries', 'public' => false, 'show_ui' => true, 'supports' => [ 'title', 'custom-fields' ], 'menu_icon' => 'dashicons-email' ] );
} );

function baya_contact_options() {
	return [
		'enquiry' => [ 'architect' => 'Talk to an architect', 'evaluation' => 'Request an evaluation', 'brief' => 'Get a product brief', 'partner' => 'Discuss a partnership',
			'press' => 'Press and analyst enquiry', 'support' => 'Customer support', 'general' => 'Something else', 'demo' => 'Ask for a demo' ],
		'product' => [ '' => 'Not sure yet', 'non-coherent-fabric' => 'Non-coherent fabric', 'coherent-fabric' => 'Cache-coherent fabric', 'custom-fabric' => 'Custom-protocol fabric',
			'neurascale' => 'NeuraScale', 'die-to-die-ip' => 'Die-to-die IP', 'fabricstudio' => 'FabricStudio', 'cachestudio' => 'CacheStudio', 'weaverpro' => 'WeaverPro (whole platform)' ],
	];
}

function baya_contact_form() {
	$o = baya_contact_options();
	$countries = [ 'United States', 'Canada', 'Mexico', 'Brazil', 'United Kingdom', 'Ireland', 'France', 'Germany', 'Netherlands', 'Belgium', 'Switzerland', 'Austria', 'Italy', 'Spain', 'Portugal',
		'Sweden', 'Norway', 'Denmark', 'Finland', 'Poland', 'Czechia', 'Israel', 'United Arab Emirates', 'Saudi Arabia', 'India', 'China', 'Hong Kong', 'Taiwan', 'Japan', 'South Korea',
		'Singapore', 'Malaysia', 'Vietnam', 'Australia', 'New Zealand', 'Other' ];
	$opt = fn( $list ) => implode( '', array_map( fn( $v, $l ) => sprintf( '<option value="%s">%s</option>', esc_attr( $v ), esc_html( $l ) ), array_keys( $list ), $list ) );
	$enq = $o['enquiry']; unset( $enq['demo'] ); // "Ask for a demo" is added by the script only when ?enquiry=demo (SystemStudio draft)
	$f   = fn( $id, $label, $input, $req = true ) => sprintf( '<div class="bf-field"><label for="bf-%1$s">%2$s%3$s</label>%4$s</div>', $id, esc_html( $label ), $req ? '' : ' <span class="bf-opt">(optional)</span>', $input );
	ob_start(); ?>
<div class="bf" data-baya-contact>
	<div class="bf-tabs" role="group" aria-label="Type of enquiry">
		<button type="button" class="bf-tab is-on" data-tab="architect" aria-pressed="true">Talk to an architect</button>
		<button type="button" class="bf-tab" data-tab="general" aria-pressed="false">Press, partners and general</button>
	</div>
	<form class="bf-form" novalidate>
		<div class="bf-grid">
			<?php
			echo $f( 'first', 'First name', '<input id="bf-first" name="first_name" type="text" autocomplete="given-name" required>' ); // phpcs:ignore WordPress.Security.EscapeOutput
			echo $f( 'last', 'Last name', '<input id="bf-last" name="last_name" type="text" autocomplete="family-name" required>' ); // phpcs:ignore
			echo $f( 'email', 'Work email', '<input id="bf-email" name="email" type="email" autocomplete="email" required>' ); // phpcs:ignore
			echo $f( 'company', 'Company', '<input id="bf-company" name="company" type="text" autocomplete="organization" required>' ); // phpcs:ignore
			echo $f( 'job', 'Job title', '<input id="bf-job" name="job_title" type="text" autocomplete="organization-title">', false ); // phpcs:ignore
			echo $f( 'country', 'Country', '<select id="bf-country" name="country" autocomplete="country-name" required><option value="">Select</option>' . $opt( array_combine( $countries, $countries ) ) . '</select>' ); // phpcs:ignore
			echo $f( 'enquiry', 'I want to', '<select id="bf-enquiry" name="enquiry" required>' . $opt( $enq ) . '</select>' ); // phpcs:ignore
			echo $f( 'product', 'Product', '<select id="bf-product" name="product">' . $opt( $o['product'] ) . '</select>', false ); // phpcs:ignore
			?>
		</div>
		<p class="bf-note" hidden>Existing customers get the fastest answer at the help desk: <a href="mailto:helpdesk@bayasystems.com">helpdesk@bayasystems.com</a>.</p>
		<?php echo $f( 'message', 'What are you building?', '<textarea id="bf-message" name="message" rows="4" placeholder="Protocols, number of chiplets, process node, schedule. Whatever helps us prepare."></textarea>', false ); // phpcs:ignore ?>
		<label class="bf-consent"><input type="checkbox" name="consent" value="1" required> <span>I agree to the <a href="/privacy-policy/">Privacy Policy</a>.</span></label>
		<input type="hidden" name="source_page"><input type="hidden" name="submitted_at"><input type="hidden" name="utm_source"><input type="hidden" name="utm_medium"><input type="hidden" name="utm_campaign">
		<div class="bf-hp" aria-hidden="true"><label>Leave empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
		<p class="bf-error" role="alert" hidden></p>
		<button type="submit" class="bf-submit">Send</button>
	</form>
	<p class="bf-done" role="status" hidden>Thank you. An architect will reply within two working days.</p>
</div>
	<?php
	return ob_get_clean();
}
add_shortcode( 'baya_contact', 'baya_contact_form' );

// The paragraph slot [baya_contact] (Elementor paragraphs do not run shortcodes).
add_filter( 'elementor/frontend/the_content', function ( $html ) {
	return false === strpos( $html, '[baya_contact]' ) ? $html : preg_replace( '#<p[^>]*>\s*\[baya_contact\]\s*</p>#', baya_contact_form(), $html );
} );

add_action( 'rest_api_init', function () {
	register_rest_route( 'baya/v1', '/contact', [ 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => function ( WP_REST_Request $r ) {
		$p = array_map( fn( $v ) => is_string( $v ) ? sanitize_textarea_field( $v ) : '', (array) $r->get_params() );
		if ( ! empty( $p['website'] ) ) {
			return [ 'ok' => true ]; // honeypot
		}
		$o = baya_contact_options();
		foreach ( [ 'first_name', 'last_name', 'email', 'company', 'country', 'enquiry', 'consent' ] as $req ) {
			if ( empty( $p[ $req ] ) ) {
				return new WP_Error( 'missing', 'Missing ' . $req, [ 'status' => 400 ] );
			}
		}
		if ( ! is_email( $p['email'] ) || ! isset( $o['enquiry'][ $p['enquiry'] ] ) ) {
			return new WP_Error( 'invalid', 'Invalid', [ 'status' => 400 ] );
		}
		$route = 'press' === $p['enquiry'] ? 'pr' : ( 'support' === $p['enquiry'] ? 'support' : 'sales' );
		$id    = wp_insert_post( [ 'post_type' => 'baya_lead', 'post_status' => 'private', 'post_title' => sprintf( '%s %s · %s · %s', $p['first_name'], $p['last_name'], $p['company'], $p['enquiry'] ) ] );
		foreach ( [ 'first_name', 'last_name', 'email', 'company', 'job_title', 'country', 'enquiry', 'product', 'message', 'source_page', 'submitted_at', 'utm_source', 'utm_medium', 'utm_campaign' ] as $k ) {
			update_post_meta( $id, $k, $p[ $k ] ?? '' );
		}
		update_post_meta( $id, 'route', $route );
		wp_mail( get_option( 'admin_email' ), '[Baya ' . $route . '] ' . get_the_title( $id ), print_r( $p, true ) ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions
		return [ 'ok' => true ];
	} ] );
} );

// 3 · scripts for the form and the filter, only where they are used.
add_action( 'wp_enqueue_scripts', function () {
	$u = get_stylesheet_directory_uri() . '/assets/js/';
	$d = get_stylesheet_directory() . '/assets/js/';
	if ( is_page( 'contact' ) ) {
		wp_enqueue_script( 'baya-forms', $u . 'baya-forms.js', [], filemtime( $d . 'baya-forms.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
		wp_add_inline_script( 'baya-forms', 'window.bayaContact=' . wp_json_encode( [ 'url' => rest_url( 'baya/v1/contact' ) ] ) . ';', 'before' );
	}
	if ( is_page( [ 'resources', 'news' ] ) ) {
		wp_enqueue_script( 'baya-filter', $u . 'baya-filter.js', [], filemtime( $d . 'baya-filter.js' ), [ 'strategy' => 'defer', 'in_footer' => true ] );
	}
}, 30 );

// 4 · Isometric hero art (audit 2026-12-14, parity with Framer): the paragraph slot [baya_hero_art <name>] (setup/pagekit.py
// page_hero_art) becomes an art-directed <picture>: desktop 600×480, tablet 800×500, phone 400×444 crops, 2× and 3× WebP each
// (assets/img/hero/, from Brand Assets/Illustrations/isometric/export/). Hero image: eager, high priority, width/height set (no CLS).
function baya_hero_art( $name ) {
	$alt = [
		'weaveip-fabric-stack'       => 'Isometric drawing: a blue WeaveIP fabric layer, a mesh of routers and links, lifted above a bare die of IP blocks. One transport for every protocol.',
		'weaverpro-studio-pipeline'  => 'Isometric drawing: three WeaverPro studio planes in pipeline order, with FabricStudio pulled out in blue between architecture and integration.',
	];
	if ( ! isset( $alt[ $name ] ) ) {
		return '';
	}
	$u   = get_stylesheet_directory_uri() . '/assets/img/hero/' . $name;
	$set = fn( $crop, $w ) => sprintf( '%1$s-%2$s-2x.webp %3$dw, %1$s-%2$s-3x.webp %4$dw', esc_url( $u ), $crop, $w * 2, $w * 3 );
	return '<div class="c-hero-art"><picture>'
		. sprintf( '<source media="(min-width: 1200px)" type="image/webp" srcset="%s" sizes="(min-width: 1840px) 840px, 45vw" width="600" height="480">', $set( 'desktop', 600 ) )
		. sprintf( '<source media="(min-width: 600px)" type="image/webp" srcset="%s" sizes="calc(100vw - 80px)" width="800" height="500">', $set( 'tablet', 800 ) )
		. sprintf( '<img src="%s-phone-2x.webp" srcset="%s" sizes="calc(100vw - 40px)" width="400" height="444" alt="%s" loading="eager" fetchpriority="high" decoding="async">', esc_url( $u ), $set( 'phone', 400 ), esc_attr( $alt[ $name ] ) )
		. '</picture></div>';
}
add_filter( 'elementor/frontend/the_content', function ( $html ) {
	return false === strpos( $html, '[baya_hero_art ' ) ? $html : preg_replace_callback( '#<p[^>]*>\s*\[baya_hero_art ([a-z0-9-]+)\]\s*</p>#', fn( $m ) => baya_hero_art( $m[1] ), $html );
} );
