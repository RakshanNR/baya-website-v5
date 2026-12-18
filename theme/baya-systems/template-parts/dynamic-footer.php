<?php
/**
 * Site footer without Elementor Pro: prints the "Site Footer" Elementor template (see baya_site_part in functions.php).
 * With Pro, Theme Builder prints its own footer first and Hello never loads this file.
 */
defined( 'ABSPATH' ) || exit;
baya_site_part( 'footer' );
