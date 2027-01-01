/**
 * Share by hand: the networks whose own page opens from the Posts list with
 * the post filled in, the default Reddit targets, the categories that go to
 * dev.to, the layouts that take turns, and what is added to a caption.
 */
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import { Button, Field, Note, Panel, ScreenHeader } from '../components/ui';

const P = 'nhrrob-social-share-';

const NETWORKS = [
	[
		'x',
		__( 'X', 'nhrrob-social-share' ),
		__(
			'Opens the post box with the X text (or the title) and the link. Without X Premium a post can have at most 280 characters, a link counting as 23.',
			'nhrrob-social-share'
		),
	],
	[
		'facebook',
		__( 'Facebook', 'nhrrob-social-share' ),
		__(
			'Facebook lets no link fill in a post’s text, so the click copies the LinkedIn text; paste it in. It shares to your personal profile.',
			'nhrrob-social-share'
		),
	],
	[
		'reddit',
		__( 'Reddit', 'nhrrob-social-share' ),
		__(
			'One link per subreddit or profile below (or the post’s own list), each opening its submit page with the link and title filled in.',
			'nhrrob-social-share'
		),
	],
	[
		'medium',
		__( 'Medium', 'nhrrob-social-share' ),
		__(
			'Opens “Import a story”, which copies the whole post and names this site as the original. The click copies the link to paste in. Works on Medium’s desktop site only.',
			'nhrrob-social-share'
		),
	],
	[
		'devto',
		__( 'dev.to', 'nhrrob-social-share' ),
		__(
			'Opens dev.to’s editor and copies the whole post in Markdown: paste it into the text box, not the title. Its first lines carry the title, tags, cover image and canonical URL, so search engines credit your site. It is a draft until you change “published: false” to “true”.',
			'nhrrob-social-share'
		),
	],
];

const LAYOUTS = [
	[
		'a',
		__( 'Link card', 'nhrrob-social-share' ),
		__( 'The network draws a card from the link.', 'nhrrob-social-share' ),
	],
	[
		'b',
		__( 'Picture, link in the text', 'nhrrob-social-share' ),
		__( 'The link ends the caption.', 'nhrrob-social-share' ),
	],
	[
		'c',
		__( 'Picture, link in the first comment', 'nhrrob-social-share' ),
		__(
			'On X: text only, with the link in a reply.',
			'nhrrob-social-share'
		),
	],
];

export default function Hand( { state, save, saving } ) {
	const [ hand, setHand ] = useState( state.settings.hand );
	const [ reddit, setReddit ] = useState(
		state.settings.reddit.join( ', ' )
	);
	const [ layouts, setLayouts ] = useState( state.settings.layouts );
	const [ title, setTitle ] = useState( state.settings.title );
	const [ hashtags, setHashtags ] = useState( state.settings.hashtags );
	const [ utm, setUtm ] = useState( state.settings.utm );
	const [ devto, setDevto ] = useState( state.settings.devto );

	const toggleCategory = ( id ) =>
		setDevto(
			devto.includes( id )
				? devto.filter( ( n ) => n !== id )
				: [ ...devto, id ]
		);

	const toggleLayout = ( name ) =>
		setLayouts(
			layouts.includes( name )
				? layouts.filter( ( n ) => n !== name )
				: [ ...layouts, name ]
		);

	const toggle = ( name ) =>
		setHand(
			hand.includes( name )
				? hand.filter( ( n ) => n !== name )
				: [ ...hand, name ]
		);

	return (
		<>
			<ScreenHeader
				title={ __( 'Share by hand', 'nhrrob-social-share' ) }
				lede={ __(
					'Where an API costs money, is not allowed or removes links, the Posts list opens the network’s own page with the post filled in, and you press Post. Once used, a link reads “again”; paste where it was posted into the post’s “Shared on” box to link to it.',
					'nhrrob-social-share'
				) }
			/>
			<Panel
				title={ __(
					'Networks in the Posts list',
					'nhrrob-social-share'
				) }
				icon="hand"
			>
				<div className={ P + 'choices' }>
					{ NETWORKS.map( ( [ name, label, help ] ) => (
						<label key={ name } htmlFor={ P + 'hand-' + name }>
							<input
								id={ P + 'hand-' + name }
								type="checkbox"
								checked={ hand.includes( name ) }
								onChange={ () => toggle( name ) }
							/>
							<span>
								{ label }
								<small>{ help }</small>
							</span>
						</label>
					) ) }
				</div>
			</Panel>
			<div className={ P + 'two' }>
				<Panel
					title={ __( 'Reddit targets', 'nhrrob-social-share' ) }
					icon="hand"
				>
					<Field
						id={ P + 'reddit' }
						label={ __(
							'Subreddits and profiles for every post',
							'nhrrob-social-share'
						) }
						help={ __(
							'Comma separated: r/Wordpress for a subreddit, u/yourname for your own profile. A post can name its own in the editor. Empty: one link to Reddit’s submit page, where you pick.',
							'nhrrob-social-share'
						) }
					>
						<input
							id={ P + 'reddit' }
							className={ P + 'input is-mono' }
							value={ reddit }
							placeholder="u/yourname, r/Wordpress"
							onChange={ ( e ) => setReddit( e.target.value ) }
						/>
					</Field>
					<Note>
						{ __(
							'Most subreddits remove links from accounts that only post their own. A profile post reaches your followers.',
							'nhrrob-social-share'
						) }
					</Note>
				</Panel>
				<Panel
					title={ __( 'Layouts', 'nhrrob-social-share' ) }
					icon="results"
				>
					<div className={ P + 'choices' }>
						{ LAYOUTS.map( ( [ name, label, help ] ) => (
							<label
								key={ name }
								htmlFor={ P + 'layout-' + name }
							>
								<input
									id={ P + 'layout-' + name }
									type="checkbox"
									checked={ layouts.includes( name ) }
									onChange={ () => toggleLayout( name ) }
								/>
								<span>
									{ label }
									<small>{ help }</small>
								</span>
							</label>
						) ) }
					</div>
					<Note>
						{ __(
							'For LinkedIn, X and Facebook. The ones ticked take turns; tick one to use it every time. Results shows which brings readers. None ticked: link card.',
							'nhrrob-social-share'
						) }
					</Note>
				</Panel>
			</div>
			<Panel
				title={ __( 'Captions', 'nhrrob-social-share' ) }
				icon="share"
			>
				<div className={ P + 'choices' }>
					<label htmlFor={ P + 'title' }>
						<input
							id={ P + 'title' }
							type="checkbox"
							checked={ title }
							onChange={ () => setTitle( ! title ) }
						/>
						<span>
							{ __(
								'Start with the post’s title',
								'nhrrob-social-share'
							) }
							<small>
								{ __(
									'So people see what the post is about. On X only when it fits.',
									'nhrrob-social-share'
								) }
							</small>
						</span>
					</label>
					<label htmlFor={ P + 'utm' }>
						<input
							id={ P + 'utm' }
							type="checkbox"
							checked={ utm }
							onChange={ () => setUtm( ! utm ) }
						/>
						<span>
							{ __(
								'Add the network’s name to the link',
								'nhrrob-social-share'
							) }
							<small>
								{ __(
									'Adds utm_source and utm_medium, so visits from phone apps are counted for the right network. Needs NHR Post Insights 0.7.0 or another analytics tool that reads them.',
									'nhrrob-social-share'
								) }
							</small>
						</span>
					</label>
				</div>
				<Field
					id={ P + 'hashtags' }
					label={ __(
						'Hashtags from the post’s tags',
						'nhrrob-social-share'
					) }
					help={ __(
						'At the end of the caption. A caption with hashtags of its own keeps only those.',
						'nhrrob-social-share'
					) }
				>
					<select
						id={ P + 'hashtags' }
						className={ P + 'input' }
						value={ hashtags }
						onChange={ ( e ) =>
							setHashtags( Number( e.target.value ) )
						}
					>
						<option value={ 0 }>
							{ __( 'None', 'nhrrob-social-share' ) }
						</option>
						<option value={ 1 }>
							{ __( '1 at most', 'nhrrob-social-share' ) }
						</option>
						<option value={ 2 }>
							{ __( '2 at most', 'nhrrob-social-share' ) }
						</option>
						<option value={ 3 }>
							{ __( '3 at most', 'nhrrob-social-share' ) }
						</option>
					</select>
				</Field>
			</Panel>
			{ hand.includes( 'devto' ) && (
				<Panel
					title={ __( 'Posts for dev.to', 'nhrrob-social-share' ) }
					icon="hand"
				>
					<div className={ P + 'choices' }>
						{ ( state.categories || [] ).map( ( { id, name } ) => (
							<label key={ id } htmlFor={ P + 'devto-' + id }>
								<input
									id={ P + 'devto-' + id }
									type="checkbox"
									checked={ devto.includes( id ) }
									onChange={ () => toggleCategory( id ) }
								/>
								<span>{ name }</span>
							</label>
						) ) }
					</div>
					<Note>
						{ __(
							'Only posts in the categories ticked here get the dev.to link, so posts that are not for developers stay off it. None ticked: every post.',
							'nhrrob-social-share'
						) }
					</Note>
				</Panel>
			) }
			<div className={ P + 'actions' }>
				<Button
					variant="primary"
					disabled={ saving }
					onClick={ () =>
						save( {
							hand,
							reddit: reddit
								.split( ',' )
								.map( ( s ) => s.trim() )
								.filter( Boolean ),
							layouts,
							title,
							hashtags,
							utm,
							devto,
						} ).then( ( next ) =>
							next
								? setReddit( next.settings.reddit.join( ', ' ) )
								: null
						)
					}
				>
					{ __( 'Save', 'nhrrob-social-share' ) }
				</Button>
			</div>
		</>
	);
}
