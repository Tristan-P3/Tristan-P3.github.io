import { useEffect, useState } from 'react';

// Two swatches beside the contact links: the site's green colours (the default) and the tp3 logo's
// violet and yellow. The choice is kept in localStorage; index.html applies it before the page is
// drawn, so a returning visitor never sees the other palette flash first.

// The palette first-time visitors get. If you make it 'tp3', also put data-palette="tp3" on <html>
// in index.html, so the page is drawn in it from the start.
const DEFAULT = 'green';
const PALETTES = [
	{ id: 'green', label: 'Green colours' },
	{ id: 'tp3', label: 'Logo colours: violet and yellow' },
];
// Browser bar colour in the dark theme (index.html has the default's).
const DARK_BAR = { green: '#121413', tp3: '#07001e' };

export default function PaletteSwitch() {
	const [palette, setPalette] = useState(() => {
		const saved = document.documentElement.dataset.palette;
		return PALETTES.some((p) => p.id === saved) ? saved : DEFAULT;
	});

	useEffect(() => {
		document.documentElement.dataset.palette = palette;
		document.querySelector('meta[name="theme-color"][media*="dark"]')?.setAttribute('content', DARK_BAR[palette]);
	}, [palette]);

	const choose = (id) => {
		setPalette(id);
		try {
			localStorage.setItem('palette', id);
		} catch {
			// Storage blocked (private mode): the choice lasts until the page is closed.
		}
	};

	return (
		<div className="palette" role="group" aria-label="Colours">
			{PALETTES.map((p) => (
				<button
					key={p.id}
					type="button"
					className={`swatch swatch-${p.id}`}
					aria-pressed={palette === p.id}
					aria-label={p.label}
					title={p.label}
					onClick={() => choose(p.id)}
				/>
			))}
		</div>
	);
}
