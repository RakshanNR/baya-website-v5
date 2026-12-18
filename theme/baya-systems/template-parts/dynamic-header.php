<?php
/**
 * Site header without Elementor Pro: prints the "Site Header" Elementor template (see baya_site_part in functions.php).
 * With Pro, Theme Builder prints its own header first and Hello never loads this file.
 */
defined( 'ABSPATH' ) || exit;
baya_site_part( 'header' );
