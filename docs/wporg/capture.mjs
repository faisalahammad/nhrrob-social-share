// Takes the listing's screens on the sample site into docs/wporg/screens/
// (not in git), at 2x. render.mjs then frames them.
// Usage: PORT=8899 node docs/wporg/capture.mjs, while `php -S localhost:8899`
// serves the WordPress that sample/setup.sh filled.
// The admin's name and password are both "admin". CHROME may name a browser to use.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname( fileURLToPath( import.meta.url ) );
const out = path.join( here, 'screens' );
const { PORT = 8899, CHROME } = process.env;
const SITE = 'http://harbour-kitchen.example';
const APP = SITE + '/wp-admin/options-general.php?page=nhrrob-social-share&tab=';
// The part of a 1440px wide screen that fills the frame's window.
const ADMIN = { x: 160, y: 32, width: 1280, height: 668 };

mkdirSync( out, { recursive: true } );
const browser = await chromium.launch( {
	executablePath: CHROME,
	args: [
		`--host-resolver-rules=MAP harbour-kitchen.example 127.0.0.1:${ PORT }`,
		// The "Copy link" button shows only where the clipboard works.
		`--unsafely-treat-insecure-origin-as-secure=${ SITE }`,
	],
} );
const open = async () =>
	( await browser.newContext( {
		viewport: { width: 1440, height: 752 },
		deviceScaleFactor: 2,
		colorScheme: 'light',
	} ) ).newPage();

const errors = [];
const admin = await open();
admin.on( 'pageerror', ( e ) => errors.push( e.message ) );
admin.on( 'console', ( m ) => m.type() === 'error' && errors.push( m.text() ) );
await admin.goto( SITE + '/wp-login.php' );
await admin.fill( '#user_login', 'admin' );
await admin.fill( '#user_pass', 'admin' );
await Promise.all( [ admin.waitForURL( /wp-admin/ ), admin.click( '#wp-submit' ) ] );

// The listing shows the free plugin only: stop when a Pro add-on is active.
await admin.goto( SITE + '/wp-admin/plugins.php' );
const pro = await admin
	.locator( 'tr.active[data-plugin]' )
	.evaluateAll( ( rows ) =>
		rows
			.map( ( row ) => row.dataset.plugin )
			.filter( ( file ) => /-pro\//.test( file ) )
	);
if ( pro.length ) {
	throw new Error( 'Deactivate first: ' + pro.join( ', ' ) );
}

async function save( page, name, clip ) {
	// Fonts, then the hover and theme transitions.
	await page.evaluate( async () => {
		await document.fonts.ready;
		await new Promise( requestAnimationFrame );
		await Promise.allSettled(
			document
				.getAnimations()
				.filter( ( a ) => a.effect.getComputedTiming().endTime < Infinity )
				.map( ( a ) => a.finished )
		);
	} );
	await page.screenshot( { path: path.join( out, name ), clip } );
}
async function tab( id ) {
	await admin.goto( APP + id );
	await admin.locator( '.nhrrob-social-share-panel' ).first().waitFor();
	await admin
		.locator( '.nhrrob-social-share-app img' )
		.evaluateAll( ( all ) => Promise.all( all.map( ( i ) => i.decode() ) ) );
}

// 1: what a visitor sees under a post.
const visitor = await open();
await visitor.goto( SITE + '/why-we-bake-our-bread-overnight/' );
await visitor.locator( '.nhrrob-social-share button' ).waitFor();
await visitor
	.locator( '.nhrrob-social-share' )
	.evaluate( ( el ) =>
		window.scrollTo( 0, el.getBoundingClientRect().top + window.scrollY - 480 )
	);
await save( visitor, '1.png' );

// 2 to 5: the settings screens.
for ( const [ number, id ] of [ [ 2, 'buttons' ], [ 3, 'previews' ], [ 4, 'linkedin' ], [ 5, 'hand' ] ] ) {
	await tab( id );
	await save( admin, `${ number }.png`, ADMIN );
}

// 6: the links under a post in the Posts list.
await admin.goto( SITE + '/wp-admin/edit.php' );
await admin.locator( '#the-list tr' ).first().hover();
await save( admin, '6.png', ADMIN );

// 7: the dark theme.
await tab( 'previews' );
await admin.getByRole( 'button', { name: /dark theme/i } ).click();
await save( admin, '7.png', ADMIN );

await browser.close();
if ( errors.length ) {
	throw new Error( 'The browser reported: ' + errors.join( '\n' ) );
}
