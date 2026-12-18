<?php
/**
 * Google Analytics 4 (G-B5R2V70Q9M) on every template, with the three key events:
 *   generate_lead  a WS Form submit completes (any form except the footer newsletter)
 *   sign_up        the footer newsletter form completes
 *   file_download  a click on a link to a .pdf or .zip file
 * The tag is printed only on a real host: never on localhost, 127.0.0.1 or ::1 (so the local build sends nothing and makes
 * no call to Google), and otherwise only when wp_get_environment_type() is production or staging. Editor previews and
 * logged-in editors are left out so internal traffic stays out of the data (Page Checklist, finding 3).
 */
defined( 'ABSPATH' ) || exit;

define( 'BAYA_GA4_ID', 'G-B5R2V70Q9M' );

function baya_ga4_enabled() {
	$host = strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	$req  = strtolower( preg_replace( '/:\d+$/', '', (string) ( $_SERVER['HTTP_HOST'] ?? '' ) ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	foreach ( [ $host, $req ] as $h ) {
		if ( in_array( $h, [ 'localhost', '127.0.0.1', '[::1]', '::1', '' ], true ) || str_ends_with( $h, '.localhost' ) ) {
			return false;
		}
	}
	if ( ! in_array( wp_get_environment_type(), [ 'production', 'staging' ], true ) || is_admin() || is_preview() || is_user_logged_in() ) {
		return false;
	}
	return (bool) apply_filters( 'baya_ga4_enabled', true );
}

add_action( 'wp_head', function () {
	if ( ! baya_ga4_enabled() ) {
		return;
	}
	$id     = esc_js( BAYA_GA4_ID );
	$footer = (int) get_option( 'baya_footer_form' ); // the newsletter form in the footer
	?>
<script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo esc_attr( BAYA_GA4_ID ); ?>"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '<?php echo $id; // phpcs:ignore WordPress.Security.EscapeOutput ?>');
(function () {
	var footerForm = <?php echo (int) $footer; ?>;
	// WS Form triggers wsf-submit-complete on the document (jQuery event): ( event, form, form_id, instance_id, form_obj )
	function onForm(form, formId, formObj) {
		var inFooter = formObj && formObj[0] && formObj[0].closest && formObj[0].closest('footer, [data-elementor-type="footer"]');
		var name = (form && form.label) || ('form-' + formId);
		if ((footerForm && +formId === footerForm) || inFooter) { gtag('event', 'sign_up', { method: 'newsletter', form_id: formId }); }
		else { gtag('event', 'generate_lead', { form_id: formId, form_name: name }); }
	}
	function bind() {
		if (window.jQuery) { window.jQuery(document).on('wsf-submit-complete', function (e, form, formId, instanceId, formObj) { onForm(form, formId, formObj); }); }
	}
	if (document.readyState !== 'loading') { bind(); } else { document.addEventListener('DOMContentLoaded', bind); }
	document.addEventListener('click', function (e) {
		var a = e.target.closest && e.target.closest('a[href]'); if (!a) { return; }
		var m = a.pathname.match(/\.(pdf|zip)$/i); if (!m) { return; }
		gtag('event', 'file_download', { file_name: a.pathname.split('/').pop(), file_extension: m[1].toLowerCase(), link_url: a.href, link_text: (a.textContent || '').trim().slice(0, 80) });
	}, true);
})();
</script>
	<?php
}, 3 );
