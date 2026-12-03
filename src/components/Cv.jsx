import Html from './Html.jsx';

// The full CV, shown in a dialog over the page (Sidebar → "Full CV", or a /#cv link).
export default function Cv({ resume, cvUrl, titleId }) {
	const sections = [
		{ title: 'Experience', items: resume.experience },
		{ title: 'Education', items: resume.education },
		...resume.extras,
	].filter((s) => s.items.length);

	return (
		<div className="cv">
			<header className="cv-head">
				<p className="eyebrow">Curriculum vitae</p>
				<h2 id={titleId}>{resume.name}</h2>
				<Html html={resume.summary} className="lead" />
			</header>
			{sections.map((s) => (
				<section key={s.title}>
					<h3 className="label">{s.title}</h3>
					<ol className="entries">
						{s.items.map((e, i) => (
							<Entry key={`${e.title}-${i}`} e={e} />
						))}
					</ol>
				</section>
			))}
			{(resume.languages.length > 0 || resume.interests.length > 0) && (
				<div className="cv-more">
					{resume.languages.length > 0 && (
						<section>
							<h3 className="label">Languages</h3>
							<ul className="plain">
								{resume.languages.map((l) => (
									<li key={l.name}>
										{l.name}
										{l.fluency && <span className="muted"> · {l.fluency}</span>}
									</li>
								))}
							</ul>
						</section>
					)}
					{resume.interests.length > 0 && (
						<section>
							<h3 className="label">Outside work</h3>
							<ul className="plain">
								{resume.interests.map((i) => (
									<li key={i.name}>{i.name}</li>
								))}
							</ul>
						</section>
					)}
				</div>
			)}
			{cvUrl && (
				<a className="button" href={cvUrl} target="_blank" rel="noreferrer">
					Download as PDF <span aria-hidden="true">↗</span>
				</a>
			)}
		</div>
	);
}

function Entry({ e }) {
	const meta = [e.location, e.grade && `Grade: ${e.grade}`].filter(Boolean).join(' · ');

	return (
		<li className="entry">
			<p className="entry-period">{e.period}</p>
			<div className="entry-body">
				<h4>
					{e.url ? (
						<a href={e.url} target="_blank" rel="noreferrer">
							{e.title}
						</a>
					) : (
						e.title
					)}
					{e.subtitle && <span className="entry-org"> · {e.subtitle}</span>}
				</h4>
				{meta && <p className="entry-meta">{meta}</p>}
				<Html html={e.description} />
				{e.roles?.length > 0 && (
					<ul className="roles">
						{e.roles.map((r, i) => (
							<li key={i}>
								<strong>{r.position}</strong>
								{r.period && <span className="entry-meta"> · {r.period}</span>}
								<Html html={r.description} />
							</li>
						))}
					</ul>
				)}
			</div>
		</li>
	);
}
