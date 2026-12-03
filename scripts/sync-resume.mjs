// Pulls your public resume from Reactive Resume (rxresu.me) into src/data/resume.json.
//
//   1. On rxresu.me, open your resume → Share → make it public, and copy the link.
//   2. Put that link in src/data/site.json as "rxresume", e.g. "https://rxresu.me/<username>/<slug>".
//   3. Run `npm run sync` (builds run it automatically).
//
// With --optional (used by `npm run build`), problems are warnings and the committed
// resume.json is used, so a hiccup at rxresu.me never breaks a deploy.

import { readFile, writeFile } from 'node:fs/promises';

const optional = process.argv.includes('--optional');
const root = new URL('../', import.meta.url);
const target = new URL('src/data/resume.json', root);

// Thrown for expected problems and reported below. (No process.exit(): on Windows it can crash
// Node while the fetch connection is still closing.)
class Stop extends Error {}
const stop = (message) => {
	throw new Stop(message);
};

try {
	await sync();
} catch (err) {
	if (!(err instanceof Stop)) throw err;
	if (optional) {
		console.warn(`[sync] ${err.message} Keeping the existing src/data/resume.json.`);
	} else {
		console.error(`[sync] ${err.message}`);
		process.exitCode = 1;
	}
}

async function sync() {
	const site = JSON.parse(await readFile(new URL('src/data/site.json', root), 'utf8'));
	const link = (site.rxresume ?? '').trim();
	if (!link) stop('No "rxresume" link in src/data/site.json.');

	let origin, username, slug;
	try {
		const url = new URL(link);
		[username, slug] = url.pathname.split('/').filter(Boolean);
		if (!username) throw new Error();
		// rx.cv is rxresu.me's short domain; a self-hosted instance serves the API on its own origin.
		origin = url.hostname === 'rx.cv' ? 'https://rxresu.me' : url.origin;
	} catch {
		stop(`"${link}" doesn't look like https://rx.cv/<username> or https://rxresu.me/<username>/<slug>.`);
	}
	if (!slug) slug = await primarySlug(origin, username);
	const api = `${origin}/api/openapi/resumes/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`;

	let res;
	try {
		// The public API can take half a minute to answer, so be patient.
		res = await fetch(api, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(60_000) });
	} catch (err) {
		stop(`Couldn't reach ${new URL(api).host} (${err.message}).`);
	}
	if (!res.ok) await res.body?.cancel();
	if (res.status === 401) stop('That resume is password-protected. Remove the password in Share so it can be read.');
	if (res.status === 404) stop('Resume not found. Check the link, and that the resume is set to public in Share.');
	if (!res.ok) stop(`rxresu.me answered ${res.status} ${res.statusText}.`);

	const { data } = await res.json();
	if (!data?.basics || !data?.sections) stop('The response had no resume data in it.');

	// Keep only what the site shows. This file is committed to a public repo and bundled into the
	// site's JavaScript, so leave out the phone number and references (other people's details).
	// Layout/typography metadata and the picture are for rxresu.me's own templates.
	const { basics, summary, sections, customSections = [] } = data;
	const { references, ...shownSections } = sections;
	const next = `${JSON.stringify({ basics: { ...basics, phone: '' }, summary, sections: shownSections, customSections }, null, '\t')}\n`;
	const current = await readFile(target, 'utf8').catch(() => '');

	if (next === current) {
		console.log(`[sync] Resume already up to date (${username}/${slug}).`);
	} else {
		await writeFile(target, next);
		console.log(`[sync] Updated src/data/resume.json from ${username}/${slug}.`);
	}
}

// A short link (rx.cv/<username>) opens whichever resume is marked Primary in Share. The API has no
// endpoint for that, so read the slug from the page itself (its preview image and PDF link carry it).
async function primarySlug(origin, username) {
	let html = '';
	try {
		const res = await fetch(`${origin}/${encodeURIComponent(username)}`, { signal: AbortSignal.timeout(20_000) });
		html = res.ok ? await res.text() : (await res.body?.cancel(), '');
	} catch (err) {
		stop(`Couldn't reach ${new URL(origin).host} (${err.message}).`);
	}
	const user = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const match = html.match(new RegExp(`/(?:cards|api/resumes)/${user}/([\\w-]+)`, 'i'));
	if (!match) stop(`Couldn't find a primary resume at ${origin}/${username}. Use the full link from Share instead.`);
	return match[1];
}
