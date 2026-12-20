// Renders the WordPress.org icon, banners and framed screenshots into
// .wordpress-org/. Needs Playwright: node docs/wporg/render.mjs
// The screens come from capture.mjs. CHROME may name a browser to use.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname( fileURLToPath( import.meta.url ) );
const out = path.join( here, '..', '..', '.wordpress-org' );
const browser = await chromium.launch( { executablePath: process.env.CHROME } );

for ( const [ file, selector, sizes ] of [
	[ 'icon.html', '.icon', [ [ 'icon-128x128.png', 0.5 ], [ 'icon-256x256.png', 1 ] ] ],
	[ 'banner.html', '.banner', [ [ 'banner-772x250.png', 1 ], [ 'banner-1544x500.png', 2 ] ] ],
] ) {
	for ( const [ name, scale ] of sizes ) {
		const page = await browser.newPage( { deviceScaleFactor: scale } );
		await page.goto( 'file://' + path.join( here, file ) );
		await page.locator( selector ).screenshot( { path: path.join( out, name ), omitBackground: true } );
		await page.close();
	}
}

// In the order of == Screenshots == in readme.txt.
const ADMIN = 'wp-admin › Social Share';
const SCREENS = [
	[ 'Share Buttons That Track No One', 'Plain links under every post. No network scripts, no cookies.', 'harbour-kitchen.example' ],
	[ 'Your Buttons, Your Order', 'Tick the networks you want and move them up or down.', ADMIN ],
	[ 'A Picture for Every Shared Link', 'No featured image? A card is drawn from the title, in your colours.', ADMIN ],
	[ 'LinkedIn, Through Your Own App', 'Each new post is shared by itself, or when you click.', ADMIN ],
	[ 'Filled In, Ready to Post', 'X, Facebook, Reddit, Medium and dev.to open with your post.', ADMIN ],
	[ 'Share from the Posts List', 'One link for each network, and you see what you have shared.', 'wp-admin › Posts' ],
	[ 'Light or Dark', 'The whole screen has a dark theme, one click away.', ADMIN ],
];

for ( const [ index, [ title, line, address ] ] of SCREENS.entries() ) {
	const screen = path.join( here, 'screens', `${ index + 1 }.png` );
	if ( ! existsSync( screen ) ) {
		console.warn( `No ${ screen }: run capture.mjs first. Its screenshot is unchanged.` );
		continue;
	}
	const page = await browser.newPage( { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 } );
	await page.goto( pathToFileURL( path.join( here, 'frame.html' ) ).href );
	await page.evaluate( async ( text ) => {
		document.querySelector( 'h1' ).textContent = text.title;
		document.querySelector( 'p' ).textContent = text.line;
		document.querySelector( '.bar span' ).textContent = text.address;
		const img = document.querySelector( 'img' );
		img.src = text.src;
		await img.decode();
	}, { title, line, address, src: pathToFileURL( screen ).href } );
	await page.locator( '.frame' ).screenshot( { path: path.join( out, `screenshot-${ index + 1 }.png` ) } );
	await page.close();
}

await browser.close();
