<?php
/**
 * Baya v5 setup (Tools → Baya v5 setup). Puts the v5 pages in place on a site that has the theme files but not the v5
 * page settings (for example WP Engine v4, where Local's push is not available without SSH). It does in WordPress what
 * WordPress/v5/wp.py --pages does locally:
 *   - the 10 v5 pages: published, slug and title set, _baya_v5 + SEO meta set (News and Company are created if missing);
 *   - the 21 4.0 pages the proposal folds into sections: set to draft (never deleted; redirects.json 301s their URLs);
 *   - the front page: the v5 home.
 * The screen lists every change before anything happens. Apply saves the previous state first; Restore puts it back
 * (pages it created go to the trash). Admins only, nonce-checked. Spec: v5-setup.json, written by wp.py.
 */
defined( 'ABSPATH' ) || exit;

const BAYA_V5_SETUP_BACKUP = 'baya_v5_setup_backup';
const BAYA_V5_SETUP_META   = [ '_baya_v5', '_baya_seo_title', '_baya_seo_desc', '_baya_noindex', '_baya_home_next', '_baya_faq' ];

function baya_v5_setup_spec() {
	$f = get_stylesheet_directory() . '/v5-setup.json';
	return is_readable( $f ) ? json_decode( (string) file_get_contents( $f ), true ) : null;
}

/** The page each v5 slug lands on: the known id if it is a page, else the page at its slug, else 0 (create). */
function baya_v5_setup_target( $s ) {
	if ( $s['id'] ) {
		$p = get_post( $s['id'] );
		if ( $p && 'page' === $p->post_type && 'trash' !== $p->post_status ) {
			return $p;
		}
	}
	$p = get_page_by_path( $s['wp_slug'], OBJECT, 'page' );
	return ( $p && 'trash' !== $p->post_status ) ? $p : null;
}

/** Rows for the preview table: what changes, page by page. */
function baya_v5_setup_plan( $spec ) {
	$rows = [];
	foreach ( $spec['pages'] as $s ) {
		$p      = baya_v5_setup_target( $s );
		$rows[] = [
			'what' => 'v5 page: ' . $s['slug'],
			'page' => $p ? sprintf( '#%d /%s/ (%s)', $p->ID, $p->post_name, $p->post_status ) : 'none',
			'do'   => $p ? ( ( 'publish' === $p->post_status && $p->post_name === $s['wp_slug'] && get_post_meta( $p->ID, '_baya_v5', true ) === $s['slug'] ) ? 'already set (SEO meta refreshed)' : 'publish as /' . $s['wp_slug'] . '/, set v5 + SEO meta' ) : 'create /' . $s['wp_slug'] . '/',
		];
	}
	foreach ( $spec['fold'] as $f ) {
		$p      = get_post( $f['id'] );
		$ok     = $p && 'page' === $p->post_type;
		$rows[] = [
			'what' => 'fold: ' . $f['path'],
			'page' => $ok ? sprintf( '#%d /%s/ (%s)', $p->ID, $p->post_name, $p->post_status ) : 'not on this site',
			'do'   => ! $ok ? 'skip' : ( 'draft' === $p->post_status ? 'already draft' : ( $p->post_name === $f['slug'] ? 'set to draft' : 'skip (slug is ' . $p->post_name . ', expected ' . $f['slug'] . ')' ) ),
		];
	}
	$home   = baya_v5_setup_target( $spec['pages'][0] );
	$rows[] = [
		'what' => 'front page',
		'page' => sprintf( '%s / #%d', get_option( 'show_on_front' ), (int) get_option( 'page_on_front' ) ),
		'do'   => $home && (int) get_option( 'page_on_front' ) === $home->ID ? 'already the v5 home' : 'set to the v5 home' . ( $home ? ' #' . $home->ID : ' (created)' ),
	];
	return $rows;
}

function baya_v5_setup_snapshot( $id ) {
	$p = get_post( $id );
	if ( ! $p ) {
		return null;
	}
	$meta = [];
	foreach ( BAYA_V5_SETUP_META as $k ) {
		$meta[ $k ] = metadata_exists( 'post', $id, $k ) ? get_post_meta( $id, $k, true ) : null;
	}
	return [ 'status' => $p->post_status, 'name' => $p->post_name, 'title' => $p->post_title, 'parent' => $p->post_parent, 'meta' => $meta ];
}

function baya_v5_setup_apply( $spec ) {
	$backup = [ 'time' => current_time( 'mysql' ), 'show_on_front' => get_option( 'show_on_front' ), 'page_on_front' => (int) get_option( 'page_on_front' ), 'posts' => [], 'created' => [] ];
	$log    = [];
	foreach ( $spec['fold'] as $f ) {
		$p = get_post( $f['id'] );
		if ( $p && 'page' === $p->post_type && $p->post_name === $f['slug'] && 'draft' !== $p->post_status ) {
			$backup['posts'][ $p->ID ] = baya_v5_setup_snapshot( $p->ID );
			wp_update_post( [ 'ID' => $p->ID, 'post_status' => 'draft' ] );
			$log[] = 'draft #' . $p->ID . ' ' . $f['path'];
		}
	}
	foreach ( $spec['pages'] as $s ) {
		$p = baya_v5_setup_target( $s );
		if ( $p ) {
			$id                     = $p->ID;
			$backup['posts'][ $id ] = baya_v5_setup_snapshot( $id );
		} else {
			$id = wp_insert_post( [ 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $s['name'], 'post_name' => $s['wp_slug'], 'post_content' => '' ] );
			if ( is_wp_error( $id ) || ! $id ) {
				$log[] = 'FAILED to create ' . $s['wp_slug'];
				continue;
			}
			$backup['created'][] = $id;
		}
		wp_update_post( [ 'ID' => $id, 'post_status' => 'publish', 'post_name' => $s['wp_slug'], 'post_title' => $s['name'], 'post_parent' => 0 ] );
		update_post_meta( $id, '_baya_v5', $s['slug'] );
		update_post_meta( $id, '_baya_seo_title', $s['seo_title'] );
		update_post_meta( $id, '_baya_seo_desc', $s['seo_desc'] );
		delete_post_meta( $id, '_baya_noindex' );
		delete_post_meta( $id, '_baya_home_next' );
		delete_post_meta( $id, '_baya_faq' );
		if ( 'index' === $s['slug'] ) {
			update_option( 'show_on_front', 'page' );
			update_option( 'page_on_front', $id );
		}
		$log[] = $s['slug'] . ' → #' . $id . ' ' . get_permalink( $id );
	}
	if ( ! get_option( BAYA_V5_SETUP_BACKUP ) ) { // keep the first backup: it is the state before v5 ever went on
		update_option( BAYA_V5_SETUP_BACKUP, $backup, false );
	}
	flush_rewrite_rules();
	return $log;
}

function baya_v5_setup_restore() {
	$b = get_option( BAYA_V5_SETUP_BACKUP );
	if ( ! $b ) {
		return [ 'No saved state to restore.' ];
	}
	$log = [];
	foreach ( $b['posts'] as $id => $s ) {
		if ( ! $s ) {
			continue;
		}
		wp_update_post( [ 'ID' => $id, 'post_status' => $s['status'], 'post_name' => $s['name'], 'post_title' => $s['title'], 'post_parent' => $s['parent'] ] );
		foreach ( $s['meta'] as $k => $v ) {
			null === $v ? delete_post_meta( $id, $k ) : update_post_meta( $id, $k, $v );
		}
		$log[] = 'restored #' . $id . ' (' . $s['status'] . ')';
	}
	foreach ( $b['created'] as $id ) {
		wp_trash_post( $id );
		$log[] = 'trashed created page #' . $id;
	}
	update_option( 'show_on_front', $b['show_on_front'] );
	update_option( 'page_on_front', $b['page_on_front'] );
	delete_option( BAYA_V5_SETUP_BACKUP );
	flush_rewrite_rules();
	return $log;
}

add_action( 'admin_menu', function () {
	add_management_page( 'Baya v5 setup', 'Baya v5 setup', 'manage_options', 'baya-v5-setup', 'baya_v5_setup_screen' );
} );

function baya_v5_setup_screen() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$spec = baya_v5_setup_spec();
	echo '<div class="wrap"><h1>Baya v5 setup</h1>';
	if ( ! $spec ) {
		echo '<p>v5-setup.json is missing from the theme.</p></div>';
		return;
	}
	$log = null;
	if ( isset( $_POST['baya_v5_do'] ) && check_admin_referer( 'baya_v5_setup' ) ) {
		$log = 'apply' === $_POST['baya_v5_do'] ? baya_v5_setup_apply( $spec ) : baya_v5_setup_restore();
	}
	if ( $log ) {
		echo '<div class="notice notice-success"><p><strong>Done.</strong></p><ul style="font-family:monospace">';
		foreach ( $log as $l ) {
			echo '<li>' . esc_html( $l ) . '</li>';
		}
		echo '</ul></div>';
	}
	echo '<p>Puts the v5 pages in place (10 pages published, 21 4.0 pages drafted, front page = v5 home). Nothing is deleted. Review the list, then Apply. Restore puts back the state saved on the first Apply.</p>';
	echo '<table class="widefat striped"><thead><tr><th>What</th><th>Page on this site now</th><th>Apply will</th></tr></thead><tbody>';
	foreach ( baya_v5_setup_plan( $spec ) as $r ) {
		printf( '<tr><td>%s</td><td><code>%s</code></td><td>%s</td></tr>', esc_html( $r['what'] ), esc_html( $r['page'] ), esc_html( $r['do'] ) );
	}
	echo '</tbody></table><form method="post" style="margin-top:16px;display:flex;gap:8px">';
	wp_nonce_field( 'baya_v5_setup' );
	echo '<button class="button button-primary" name="baya_v5_do" value="apply">Apply</button>';
	$b = get_option( BAYA_V5_SETUP_BACKUP );
	if ( $b ) {
		echo '<button class="button" name="baya_v5_do" value="restore" onclick="return confirm(\'Restore the pages and front page to the state saved on ' . esc_js( $b['time'] ) . '?\')">Restore state from ' . esc_html( $b['time'] ) . '</button>';
	}
	echo '</form></div>';
}
