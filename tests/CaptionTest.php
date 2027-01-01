<?php
namespace NHRRob\SocialShare\Tests;

use NHRRob\SocialShare\Caption;
use NHRRob\SocialShare\Hand\Links;
use NHRRob\SocialShare\Keys;
use PHPUnit\Framework\TestCase;
use WP_Mock;

/**
 * The title, the hashtags and the tagged link are added only when asked for, and only when they fit on X.
 */
class CaptionTest extends TestCase {

	private $settings = [];

	private $tags = [ 'Claude Code', 'wordpress', 'CI/CD', '2026' ];

	protected function setUp(): void {
		WP_Mock::setUp();
		WP_Mock::userFunction( 'get_permalink' )->andReturn( 'https://example.com/a-post/' );
		WP_Mock::userFunction( 'get_the_title' )->andReturn( 'A post &amp; more' );
		WP_Mock::userFunction( 'sanitize_hex_color' )->andReturnArg( 0 );
		WP_Mock::userFunction( 'get_posts' )->andReturn( [] );
		WP_Mock::userFunction( 'get_option' )->andReturnUsing(
			function () {
				return $this->settings;
			}
		);
		WP_Mock::userFunction( 'get_the_tags' )->andReturnUsing(
			function () {
				return $this->tags ? array_map(
					function ( $name ) {
						return (object) [ 'name' => $name ];
					},
					$this->tags
				) : false;
			}
		);
		WP_Mock::userFunction( 'wp_list_pluck' )->andReturnUsing( 'array_column' );
		WP_Mock::userFunction( 'add_query_arg' )->andReturnUsing(
			function ( $args, $url ) {
				return $url . '?' . http_build_query( $args );
			}
		);
	}

	protected function tearDown(): void {
		WP_Mock::tearDown();
	}

	private function post() {
		return (object) [ 'ID' => 1 ];
	}

	public function test_nothing_is_added_until_it_is_asked_for() {
		$this->assertSame( 'Hello', Caption::with_title( 'Hello', $this->post(), 'linkedin' ) );
		$this->assertSame( 'Hello', Caption::with_hashtags( 'Hello', $this->post(), 'linkedin' ) );
		$this->assertSame( 'https://example.com/a-post/', Caption::link( $this->post(), 'linkedin' ) );
	}

	public function test_the_title_goes_on_top_once() {
		$this->settings = [ 'title' => true ];

		$this->assertSame( "A post & more\n\nHello", Caption::with_title( 'Hello', $this->post(), 'linkedin' ) );
		$this->assertSame( "A post & more\n\nHi", Caption::with_title( "A post & more\n\nHi", $this->post(), 'facebook' ) );
	}

	public function test_hashtags_come_from_the_tags_up_to_the_limit() {
		$this->settings = [ 'hashtags' => 2 ];
		$this->assertSame( "Hello\n\n#ClaudeCode #Wordpress", Caption::with_hashtags( 'Hello', $this->post(), 'linkedin' ) );

		$this->settings = [ 'hashtags' => 3 ];
		$this->tags     = [ '2026', 'CI/CD', 'বাংলা লেখা' ];
		$this->assertSame( "Hello\n\n#CICD #বাংলালেখা", Caption::with_hashtags( 'Hello', $this->post(), 'linkedin' ) );

		$this->tags = [];
		$this->assertSame( 'Hello', Caption::with_hashtags( 'Hello', $this->post(), 'linkedin' ) );
	}

	public function test_a_caption_with_its_own_hashtag_gets_no_more() {
		$this->settings = [ 'hashtags' => 3 ];

		$this->assertSame( 'Hello #there', Caption::with_hashtags( 'Hello #there', $this->post(), 'linkedin' ) );
		$this->assertStringContainsString( '#ClaudeCode', Caption::with_hashtags( 'Fixed in #43', $this->post(), 'linkedin' ) );
	}

	public function test_x_gets_an_addition_only_when_it_fits() {
		$this->settings = [ 'title' => true, 'hashtags' => 1 ];

		// "A post & more" and two line breaks are 15, and a link 24: 241 is the longest text that fits.
		$this->assertStringStartsWith( 'A post', Caption::with_title( str_repeat( 'a', 241 ), $this->post(), 'x' ) );
		$this->assertStringStartsWith( 'aaa', Caption::with_title( str_repeat( 'a', 242 ), $this->post(), 'x' ) );
		$this->assertStringStartsWith( '→', Caption::with_title( str_repeat( '→', 121 ), $this->post(), 'x' ) );
		$this->assertStringStartsWith( 'A post', Caption::with_title( str_repeat( 'a', 900 ), $this->post(), 'linkedin' ) );
		$this->assertStringNotContainsString( '#', Caption::with_hashtags( str_repeat( 'a', 250 ), $this->post(), 'x' ) );
	}

	public function test_shared_links_name_their_network_and_copies_of_the_article_do_not() {
		$this->settings = [ 'utm' => true, 'title' => true, 'hashtags' => 1, 'hand' => [ 'x', 'facebook', 'reddit', 'medium' ] ];

		WP_Mock::userFunction( 'get_post_meta' )->andReturnUsing(
			function ( $id, $key ) {
				if ( Keys::HAND_LAYOUT === $key ) {
					return [
						'x'        => [ 'b', 1 ],
						'facebook' => [ 'b', 1 ],
					];
				}

				return Keys::LINKEDIN_TEXT === $key ? 'Hello' : '';
			}
		);

		$links = Links::all( $this->post() );

		$this->assertSame( "A post & more\n\nHello\n\nhttps://example.com/a-post/?utm_source=facebook&utm_medium=social\n\n#ClaudeCode", $links['facebook']['copy'] );
		$this->assertStringEndsWith( '&url=' . rawurlencode( 'https://example.com/a-post/?utm_source=x&utm_medium=social' ), $links['x']['url'] );
		$this->assertStringContainsString( rawurlencode( 'utm_source=reddit' ), $links['reddit']['url'] );
		$this->assertSame( 'https://example.com/a-post/', $links['medium']['copy'] );
	}
}
