import { Fragment } from 'react';
import { Icon } from './Icons.jsx';
import PaletteSwitch from './PaletteSwitch.jsx';
import Shuriken from './Shuriken.jsx';

export default function Sidebar({ resume, site }) {
	const parts = resume.headline.split('|').map((p) => p.trim()).filter(Boolean);
	const links = [
		resume.email && { label: 'Email', href: `mailto:${resume.email}`, icon: 'email' },
		...resume.profiles.map((p) => ({ label: p.network, href: p.url, icon: p.network.toLowerCase() })),
		site.cv && { label: 'CV (PDF)', href: site.cv, icon: 'link' },
	].filter(Boolean);

	return (
		<header className="side">
			<div className="intro">
				{site.photo && <img className="avatar" src={site.photo} alt="" width="88" height="88" />}
				<div>
					<h1 className="name">{resume.name}</h1>
					{/* "Role | Focus | Stack" headlines wrap only between parts, never mid-phrase. */}
					<p className="headline">
						{parts.map((part, i) => (
							<Fragment key={i}>
								{i > 0 && ' '}
								<span className="part">
									{part}
									{i < parts.length - 1 && <span className="muted"> ·</span>}
								</span>
							</Fragment>
						))}
					</p>
					{resume.location && <p className="place muted">{resume.location}</p>}
				</div>
				{site.tagline && <p className="tagline">{site.tagline}</p>}
			</div>

			<Timeline resume={resume} />

			<Shuriken />

			<div className="side-foot">
				<ul className="links">
					{links.map((l) => (
						<li key={l.label}>
							<a href={l.href} target={l.href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
								<Icon name={l.icon} />
								{l.label}
							</a>
						</li>
					))}
				</ul>
				<PaletteSwitch />
			</div>
		</header>
	);
}

// Latest jobs and degree ("2026 – now  Software Engineer · miThings"), then the button that opens the CV.
function Timeline({ resume }) {
	const years = (period) => period.replace(/\b[A-Za-z]{3,9}\.?\s+(?=\d{4})/g, '').replace(/present/i, 'now');
	const rows = [
		...resume.experience.slice(0, 2).map((e) => ({ when: years(e.period), what: e.title, where: e.subtitle })),
		...resume.education.slice(0, 1).map((e) => {
			// "MSc in Engineering, Information and ..." → "MSc"
			const degree = e.subtitle.split(/,|\s+in\s+/)[0].trim();
			return { when: years(e.period), what: degree || e.title, where: degree ? e.title : '' };
		}),
	];

	return (
		<div className="timeline">
			{rows.length > 0 && (
				<dl>
					{rows.map((r) => (
						<div key={`${r.when}${r.what}`}>
							<dt className={r.when.endsWith('now') ? 'now' : undefined}>{r.when}</dt>
							<dd>
								{r.what}
								{r.where && <span className="muted"> · {r.where}</span>}
							</dd>
						</div>
					))}
				</dl>
			)}
			<a className="cv-button" href="#cv" aria-haspopup="dialog">
				<Icon name="document" />
				View full CV
			</a>
		</div>
	);
}
