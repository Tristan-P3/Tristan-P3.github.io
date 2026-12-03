import { useEffect, useRef, useState } from 'react';
import Html from './Html.jsx';
import Cover from './Cover.jsx';
import ChatCover from './ChatCover.jsx';
import TowerCover from './TowerCover.jsx';
import Modal from './Modal.jsx';
import { Chips } from './Toolbox.jsx';

// All projects at once as visual tiles (gameplay clip or a generated cover). The first one is
// featured and larger. Clicking a tile opens the full write-up in a dialog.
export default function Projects({ projects }) {
	const [open, setOpen] = useState(null);
	return (
		<section className="projects" aria-labelledby="projects-title">
			<h2 id="projects-title" className="label">Projects</h2>
			<ul className="bento">
				{projects.map((p, i) => (
					<Tile key={p.name} p={p} i={i} featured={i === 0 && projects.length > 2} onOpen={() => setOpen(p)} />
				))}
			</ul>
			<Details project={open} onClose={() => setOpen(null)} />
		</section>
	);
}

function Tile({ p, i, featured, onOpen }) {
	return (
		<li className={featured ? 'tile tile-featured' : 'tile'} style={{ '--i': i }}>
			{p.video ? (
				<Clip src={p.video} poster={p.poster} pixelArt={p.pixelArt} />
			) : (
				<ProjectCover p={p} />
			)}
			<div className="tile-text">
				{p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
				<h3>
					<button type="button" className="tile-open" onClick={onOpen} aria-haspopup="dialog">
						{p.name}
					</button>
				</h3>
				{p.summary && <p className="tile-summary">{p.summary}</p>}
				{featured && p.tags?.length > 0 && <Chips items={p.tags} />}
			</div>
		</li>
	);
}

function Details({ project, onClose }) {
	return (
		<Modal open={Boolean(project)} onClose={onClose} labelledBy="details-title">
			{project && (
				<>
					<div className={project.pixelArt ? 'details-media pixel-art' : 'details-media'}>
						{project.video ? (
							<video src={project.video} poster={project.poster} autoPlay muted loop playsInline aria-hidden="true" />
						) : (
							<ProjectCover p={project} />
						)}
					</div>
					<div className="details-body">
						<p className="eyebrow">{[project.eyebrow, project.period].filter(Boolean).join(' · ')}</p>
						<h2 id="details-title">{project.name}</h2>
						{project.html ? <Html html={project.html} /> : <p className="details-text">{project.description}</p>}
						{project.tags?.length > 0 && <Chips items={project.tags} />}
						{project.link && (
							<a className="button" href={project.link} target="_blank" rel="noreferrer">
								{project.cta || 'View project'} <span aria-hidden="true">↗</span>
							</a>
						)}
					</div>
				</>
			)}
		</Modal>
	);
}

// Projects without footage: the chat animation, the tower, or a generated network.
function ProjectCover({ p }) {
	if (p.chat) return <ChatCover {...p.chat} />;
	if (p.cover === 'tower') return <TowerCover />;
	return <Cover seed={p.name} />;
}

// Short looping gameplay clip (muted). Plays only while it's on screen.
function Clip({ src, poster, pixelArt }) {
	const ref = useRef(null);

	useEffect(() => {
		const video = ref.current;
		const observer = new IntersectionObserver(
			([entry]) => {
				// If the browser refuses to autoplay, the poster frame stays.
				if (entry.isIntersecting) video.play().catch(() => {});
				else video.pause();
			},
			{ threshold: 0.25 },
		);
		observer.observe(video);
		return () => observer.disconnect();
	}, []);

	return (
		<div className={pixelArt ? 'tile-media pixel-art' : 'tile-media'}>
			<video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" />
		</div>
	);
}
