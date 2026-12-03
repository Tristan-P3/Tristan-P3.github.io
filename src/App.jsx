import { useEffect } from 'react';
import rawResume from './data/resume.json';
import site from './data/site.json';
import { normalizeResume, mergeProjects } from './lib/resume.js';
import { useHashFlag } from './lib/hash.js';
import Sidebar from './components/Sidebar.jsx';
import Projects from './components/Projects.jsx';
import Toolbox from './components/Toolbox.jsx';
import Cv from './components/Cv.jsx';
import Modal from './components/Modal.jsx';

const resume = normalizeResume(rawResume);
const projects = mergeProjects(site.projects, resume.projects, { featured: site.featured, chats: site.chats });

// Everything on one screen: who you are on the left, the work and toolbox on the right.
// The full CV opens on top (/#cv links straight to it).
export default function App() {
	const [cvOpen, closeCv] = useHashFlag('cv');

	useEffect(() => {
		document.title = cvOpen ? `CV · ${resume.name}` : resume.name;
	}, [cvOpen]);

	return (
		<div className="shell">
			<Sidebar resume={resume} site={site} />
			<main className="main">
				<Projects projects={projects} />
				<Toolbox skills={resume.skills} languages={resume.languages} interests={resume.interests} />
			</main>
			<Modal open={cvOpen} onClose={closeCv} labelledBy="cv-title" className="modal-cv">
				<Cv resume={resume} cvUrl={site.cv} titleId="cv-title" />
			</Modal>
		</div>
	);
}
