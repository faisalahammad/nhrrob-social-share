<?php
/**
 * Sample posts, settings and a made-up LinkedIn connection for the listing's
 * screenshots. Run by setup.sh with `wp eval-file`, on a throwaway site only:
 * it deletes every post.
 *
 * @package NHRRob\SocialShare
 */

use NHRRob\SocialShare\Keys;
use NHRRob\SocialShare\Linkedin\Settings;
use NHRRob\SocialShare\Options;

defined( 'ABSPATH' ) || exit;

// A connection left by an earlier run would share the posts below.
delete_option( Settings::OPTION );

foreach ( get_posts(
	[
		'numberposts' => -1,
		'post_status' => 'any',
	]
) as $nhrrob_social_share_post ) {
	wp_delete_post( $nhrrob_social_share_post->ID, true );
}

Options::update(
	[
		'hand'   => Options::HAND,
		'reddit' => [ 'r/Breadit', 'u/harbourkitchen' ],
	]
);

$nhrrob_social_share_posts = [
	'A short guide to choosing fresh fish' => 'Guides',
	'What we cook when it rains'           => 'Recipes',
	'Meet the farm behind our vegetables'  => 'Stories',
	'Why we bake our bread overnight'      => 'Recipes',
];
$nhrrob_social_share_day   = count( $nhrrob_social_share_posts );
$nhrrob_social_share_body  = '<!-- wp:paragraph --><p>Our dough rests for sixteen hours before it sees the oven. Slow bread keeps longer, tastes better and needs only flour, water and salt.</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>Here is how we do it, and how you can do the same at home with one bowl and no mixer.</p><!-- /wp:paragraph -->';

foreach ( $nhrrob_social_share_posts as $nhrrob_social_share_title => $nhrrob_social_share_category ) {
	$nhrrob_social_share_term = term_exists( $nhrrob_social_share_category, 'category' );
	$nhrrob_social_share_term = $nhrrob_social_share_term ? $nhrrob_social_share_term : wp_insert_term( $nhrrob_social_share_category, 'category' );

	$nhrrob_social_share_id = wp_insert_post(
		[
			'post_title'    => $nhrrob_social_share_title,
			'post_content'  => $nhrrob_social_share_body,
			'post_status'   => 'publish',
			'post_author'   => 1,
			'post_category' => [ (int) $nhrrob_social_share_term['term_id'] ],
			'post_date'     => gmdate( 'Y-m-d 09:00:00', time() - DAY_IN_SECONDS * $nhrrob_social_share_day-- ),
		]
	);
}

// The newest post has been shared on two networks; one was posted and pasted back.
update_post_meta(
	$nhrrob_social_share_id,
	Keys::HAND_USED,
	[
		'x'      => time(),
		'medium' => time(),
	]
);
update_post_meta( $nhrrob_social_share_id, Keys::HAND_URL, [ 'x' => 'https://x.com/harbourkitchen/status/1' ] );

// Last, so publishing the posts above shares nothing.
Settings::update(
	[
		'client_id'     => '86sampleclientid',
		'client_secret' => 'sample',
		'mode'          => 'auto',
		'access_token'  => 'sample',
		'expires_at'    => time() + 55 * DAY_IN_SECONDS,
		'person_id'     => 'sample',
		'person_name'   => 'Sara Lind',
	]
);
