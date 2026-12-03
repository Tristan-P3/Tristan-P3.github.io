import { Fragment } from 'react';

// Skills as chips (skills with keywords, "Frontend: React, CSS", get a row each), then languages and hobbies.
export default function Toolbox({ skills, languages = [], interests = [] }) {
	if (!skills.length && !languages.length && !interests.length) return null;
	const groups = skills.filter((s) => s.keywords.length);
	const singles = skills.filter((s) => !s.keywords.length).map((s) => s.name);

	return (
		<section className="toolbox">
			<h2 className="label">Toolbox</h2>
			{skills.length > 0 && (
				<dl className="skills">
					{groups.map((g) => (
						<div key={g.name}>
							<dt>{g.name}</dt>
							<dd><Chips items={g.keywords} /></dd>
						</div>
					))}
					{singles.length > 0 && (
						<div>
							{groups.length > 0 && <dt>Other</dt>}
							<dd><Chips items={singles} /></dd>
						</div>
					)}
				</dl>
			)}
			{(languages.length > 0 || interests.length > 0) && (
				<dl className="extras">
					{languages.length > 0 && (
						<div>
							<dt>Languages</dt>
							<dd>
								{list(languages.map((l) => ({ name: l.name, note: l.fluency.toLowerCase() })))}
							</dd>
						</div>
					)}
					{interests.length > 0 && (
						<div>
							<dt>Hobbies</dt>
							{/* "Game Development - As a creative outlet" → "Game Development" */}
							<dd>{list(interests.map((i) => ({ name: i.name.split(/\s+[-–—]\s+/)[0] })))}</dd>
						</div>
					)}
				</dl>
			)}
		</section>
	);
}

const list = (items) =>
	items.map((x, i) => (
		<Fragment key={x.name}>
			{i > 0 && <span className="muted"> · </span>}
			{x.name}
			{x.note && <span className="muted"> ({x.note})</span>}
		</Fragment>
	));

export function Chips({ items }) {
	return (
		<ul className="chips">
			{items.map((k) => (
				<li key={k}>{k}</li>
			))}
		</ul>
	);
}
