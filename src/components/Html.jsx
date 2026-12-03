import { hasText } from '../lib/resume.js';

// Renders the rich-text (HTML) fields from the Reactive Resume export. That file is your own
// content, so it's trusted; links inside it open in a new tab.
const tidy = (html) =>
	html
		.replace(/<p[^>]*>\s*<\/p>/g, '') // the editor leaves empty paragraphs behind
		.replace(/<a (?![^>]*target=)/g, '<a target="_blank" rel="noreferrer" ');

export default function Html({ html, className = '' }) {
	if (!hasText(html)) return null;
	return <div className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: tidy(html) }} />;
}
