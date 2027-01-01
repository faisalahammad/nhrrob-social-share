<?php
/**
 * What the settings add to a caption on LinkedIn, Facebook and X: the post's
 * title on top, hashtags from its tags at the end, and a link tagged with the
 * network it is shared on.
 *
 * @package NHRRob\SocialShare
 */

namespace NHRRob\SocialShare;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Caption Class
 */
class Caption {

	/**
	 * The longest post X takes without Premium.
	 */
	const X_LENGTH = 280;

	/**
	 * What X counts a link as, with the space before it.
	 */
	const X_LINK = 24;

	/**
	 * The caption with the post's title as its first line, when the setting
	 * asks for it and the caption does not start with the title already.
	 *
	 * @param string   $text    Caption.
	 * @param \WP_Post $post    Post.
	 * @param string   $network `linkedin`, `facebook` or `x`.
	 * @return string
	 */
	public static function with_title( $text, $post, $network ) {
		$title = html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' );

		if ( ! Options::get()['title'] || '' === $title || 0 === strpos( $text, $title ) ) {
			return $text;
		}

		return self::fitting( $title . "\n\n" . $text, $text, $network );
	}

	/**
	 * The caption with hashtags from the post's tags on its last line, as
	 * many as the setting allows. A caption with a hashtag of its own keeps
	 * only that.
	 *
	 * @param string   $text    Caption, with its link or the line that points to it.
	 * @param \WP_Post $post    Post.
	 * @param string   $network `linkedin`, `facebook` or `x`.
	 * @return string
	 */
	public static function with_hashtags( $text, $post, $network ) {
		$most = Options::get()['hashtags'];

		if ( ! $most || preg_match( '/(^|\s)#\p{L}/u', $text ) ) {
			return $text;
		}

		$tags     = get_the_tags( $post->ID );
		$hashtags = array_slice( array_unique( array_filter( array_map( [ __CLASS__, 'hashtag' ], is_array( $tags ) ? wp_list_pluck( $tags, 'name' ) : [] ) ) ), 0, $most );

		return $hashtags ? self::fitting( $text . "\n\n" . implode( ' ', $hashtags ), $text, $network ) : $text;
	}

	/**
	 * A tag's name as a hashtag: "Claude Code" becomes #ClaudeCode.
	 *
	 * @param string $name Tag name.
	 * @return string Empty for a name without a letter, which no network links.
	 */
	public static function hashtag( $name ) {
		$words = preg_split( '/[^\p{L}\p{M}\p{N}]+/u', html_entity_decode( $name, ENT_QUOTES, 'UTF-8' ), -1, PREG_SPLIT_NO_EMPTY );
		$word  = implode( '', array_map( 'ucfirst', (array) $words ) );

		return preg_match( '/\p{L}/u', $word ) ? '#' . $word : '';
	}

	/**
	 * The post's address as shared on a network. With the setting on it
	 * names the network, since an app often sends no referrer.
	 *
	 * @param \WP_Post $post    Post.
	 * @param string   $network `linkedin`, `facebook`, `x` or `reddit`.
	 * @return string
	 */
	public static function link( $post, $network ) {
		$url = get_permalink( $post );

		return Options::get()['utm'] ? add_query_arg(
			[
				'utm_source' => $network,
				'utm_medium' => 'social',
			],
			$url
		) : $url;
	}

	/**
	 * The longer caption, unless it is too long for X with a link added. X
	 * counts emoji, arrows and most scripts beyond U+10FF as two.
	 *
	 * @param string $longer  The caption with the addition.
	 * @param string $text    The caption without it.
	 * @param string $network `linkedin`, `facebook` or `x`.
	 * @return string
	 */
	private static function fitting( $longer, $text, $network ) {
		$length = preg_match_all( '/./us', $longer ) + preg_match_all( '/[^\x{0}-\x{10FF}\x{2000}-\x{200D}\x{2010}-\x{201F}\x{2032}-\x{2037}]/u', $longer );

		return 'x' === $network && $length + self::X_LINK > self::X_LENGTH ? $text : $longer;
	}
}
