// Turns a Reactive Resume (rxresu.me) JSON export into the flat shape the site renders.
// Handles both the current format (v5: top-level `summary`, items use `hidden`/`period`/`website`)
// and the older v4 format (`sections.summary`, items use `visible`/`date`/`url.href`/`summary`).

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const url = (w) => str(typeof w === 'string' ? w : w?.url || w?.href);
const shown = (x) => x && x.hidden !== true && x.visible !== false;

export const hasText = (html) => str(html).replace(/<[^>]*>/g, '').trim().length > 0;

export function normalizeResume(raw = {}) {
	const s = raw.sections ?? {};
	const v4 = s.summary !== undefined;
	const body = (it) => str(v4 ? it.summary : (it.description ?? it.content));
	const period = (it) => str(it.period || it.date);
	const items = (sec) => (shown(sec) ? (sec.items ?? []).filter(shown) : []);
	const b = raw.basics ?? {};
	const summary = v4 ? s.summary : raw.summary;

	// Generic entry for the less common sections (awards, certifications, custom sections, ...).
	const entry = (it) => ({
		title: str(it.title || it.name || it.company || it.school || it.institution || it.organization || it.language),
		subtitle: str(it.position || it.degree || it.studyType || it.awarder || it.issuer || it.publisher || (v4 ? it.description : '')),
		location: str(it.location),
		period: period(it),
		url: url(it.website ?? it.url),
		description: body(it),
	});

	const extraKeys = ['certifications', 'awards', 'publications', 'volunteer'];
	const customSections = v4 ? Object.values(s.custom ?? {}) : (raw.customSections ?? []);
	const extras = [...extraKeys.map((k) => s[k]), ...customSections.filter((c) => c?.type !== 'cover-letter')]
		.map((sec) => ({ title: str(sec?.title), items: items(sec).map(entry).filter((e) => e.title) }))
		.filter((sec) => sec.title && sec.items.length);

	return {
		name: str(b.name),
		headline: str(b.headline),
		email: str(b.email),
		location: str(b.location),
		website: url(b.website ?? b.url),
		summary: shown(summary) ? str(summary.content) : '',
		profiles: profiles(items(s.profiles), b.customFields ?? []),
		experience: items(s.experience).map((it) => ({
			...entry(it),
			// "Position · Company"; with several roles the position is often blank, so lead with the company.
			title: str(it.position) || str(it.company),
			subtitle: str(it.position) ? str(it.company) : '',
			roles: (it.roles ?? []).map((r) => ({ position: str(r.position), period: period(r), description: str(r.description) })),
		})),
		education: items(s.education).map((it) => ({
			...entry(it),
			title: str(it.school || it.institution),
			subtitle: [str(it.degree || it.studyType), str(it.area)].filter(Boolean).join(', '),
			grade: str(it.grade || it.score),
		})),
		projects: items(s.projects).map((it) => ({ ...entry(it), keywords: it.keywords ?? [] })),
		skills: items(s.skills)
			.map((it) => ({ name: str(it.name), proficiency: str(it.proficiency || (v4 ? it.description : '')), keywords: (it.keywords ?? []).map(str).filter(Boolean) }))
			.filter((k) => k.name),
		languages: items(s.languages)
			.map((it) => ({ name: str(it.language || it.name), fluency: str(it.fluency || it.description) }))
			.filter((l) => l.name),
		interests: items(s.interests)
			.map((it) => ({ name: str(it.name), keywords: it.keywords ?? [] }))
			.filter((i) => i.name),
		extras,
	};
}

// Links can live in the Profiles section or in the custom fields under your name (icon + text + link).
const BRANDS = { 'github.com': 'GitHub', 'linkedin.com': 'LinkedIn', 'itch.io': 'itch.io', 'imdb.com': 'IMDb', 'x.com': 'X' };

function profiles(sectionItems, customFields) {
	const fromSection = sectionItems.map((p) => ({ network: str(p.network), url: url(p.website ?? p.url) }));
	const fromFields = customFields.map((f) => {
		const href = str(f.link) || (/^https?:\/\//.test(str(f.value)) ? str(f.value) : '');
		let host = '';
		try {
			host = new URL(href).hostname.replace(/^www\./, '');
		} catch {}
		const brand = Object.keys(BRANDS).find((d) => host === d || host.endsWith(`.${d}`));
		return { network: brand ? BRANDS[brand] : str(f.text || f.name) || host, url: href };
	});
	const seen = new Set();
	return [...fromSection, ...fromFields].filter((p) => {
		const key = p.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
		if (!p.network || !p.url || seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}

const decode = (text) =>
	text
		.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
		.replace(/&(amp|lt|gt|quot|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' })[e]);
const plain = (html) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

// Turns a Reactive Resume project into a tile: "Name (Master's Thesis)" → title + eyebrow,
// first paragraph/bullet → one-line summary, a "Stack: a, b, c" line → tags.
function fromResumeProject(p) {
	const [, name, label] = p.title.match(/^(.*?)\s*\(([^)]+)\)\s*$/) ?? [, p.title, ''];
	const stackLine = p.description.match(/<p[^>]*>\s*Stack:\s*([^<]+?)\.?\s*<\/p>/i);
	return {
		name,
		eyebrow: label || 'Software',
		period: p.period,
		summary: plain(p.description.match(/<(li|p)[^>]*>(.*?)<\/\1>/s)?.[2] ?? p.description),
		html: stackLine ? p.description.replace(stackLine[0], '') : p.description,
		tags: p.keywords?.length ? p.keywords : (stackLine?.[1].split(/\s*,\s*/) ?? []),
		link: p.url,
	};
}

// One list for the Projects tab: the clips from site.json plus any Reactive Resume projects not
// already there. The project named in site.json "featured" (any part of its name) goes first, and
// projects named in "chats" get that animated question → query → answer as their cover.
export function mergeProjects(showcase = [], fromResume = [], { featured = '', chats = {} } = {}) {
	const key = (name) => str(name).toLowerCase().replace(/[^a-z0-9]/g, '');
	const known = new Set(showcase.map((p) => key(p.name)));
	const matches = (p, name) => key(`${p.name}${p.eyebrow}`).includes(key(name));
	const all = [
		...showcase.map((p) => ({ ...p, summary: p.description })),
		...fromResume.filter((p) => p.title && !known.has(key(p.title))).map(fromResumeProject),
	].map((p) => {
		const chat = Object.entries(chats).find(([name]) => matches(p, name))?.[1];
		return chat ? { ...p, chat } : p;
	});
	const pick = featured && all.findIndex((p) => matches(p, featured));
	return pick > 0 ? [all[pick], ...all.slice(0, pick), ...all.slice(pick + 1)] : all;
}
