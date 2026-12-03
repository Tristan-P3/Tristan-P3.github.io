// A dim, foggy cover for a project that isn't ready to show yet ("cover": "tower" in site.json):
// a stepped tower disappearing into mist, a few lit windows, and letters from different scripts
// drifting up and fading out.
const CX = 212; // tower centre in the 320 × 200 viewBox, right of the tile's text
const TIERS = Array.from({ length: 12 }, (_, i) => {
	const h = 15;
	const y = 200 - i * h;
	const w = 156 - i * 11;
	const windows = Array.from({ length: Math.max(0, Math.floor((w - 14) / 10)) }, (_, j) => ({
		x: CX - w / 2 + 9 + j * 10,
		lit: (i * 7 + j * 13) % 11 === 0,
		delay: ((i * 3 + j) % 7) * -1.1,
	}));
	return { i, y, h, w, windows };
});

// [glyph, left %, top %, delay s, duration s, size px]
const GLYPHS = [
	['Ω', 16, 30, 0, 11, 13],
	['ж', 33, 52, 2.5, 13, 11],
	['ب', 74, 24, 1, 12, 12],
	['Ա', 88, 46, 4, 10, 11],
	['ξ', 56, 12, 6, 14, 10],
	['ქ', 42, 34, 3.5, 12, 12],
	['ñ', 8, 56, 5, 11, 10],
	['Я', 93, 16, 7, 13, 12],
	['λ', 63, 42, 8.5, 12, 10],
	['ß', 26, 14, 9.5, 14, 11],
];

export default function TowerCover() {
	return (
		<div className="tower-cover" aria-hidden="true">
			<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMax slice">
				<defs>
					{/* The top of the tower fades into the mist. */}
					<linearGradient id="tower-fade" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0.12" stopColor="#fff" stopOpacity="0" />
						<stop offset="0.55" stopColor="#fff" stopOpacity="1" />
					</linearGradient>
					<mask id="tower-mask">
						<rect width="320" height="200" fill="url(#tower-fade)" />
					</mask>
				</defs>
				<g mask="url(#tower-mask)">
					{TIERS.map((t) => (
						<g key={t.i}>
							<polygon
								className={t.i % 2 ? 'tower-tier tower-tier-alt' : 'tower-tier'}
								points={`${CX - t.w / 2},${t.y} ${CX + t.w / 2},${t.y} ${CX + t.w / 2 - 3},${t.y - t.h} ${CX - t.w / 2 + 3},${t.y - t.h}`}
							/>
							<line className="tower-ledge" x1={CX - t.w / 2 + 3} y1={t.y - t.h} x2={CX + t.w / 2 - 3} y2={t.y - t.h} />
							{/* A ramp winding up the tower, alternating direction per tier. */}
							<line
								className="tower-ramp"
								x1={CX + (t.i % 2 ? 1 : -1) * (t.w / 2 - 5)}
								y1={t.y - 2}
								x2={CX + (t.i % 2 ? -1 : 1) * (t.w / 2 - 6)}
								y2={t.y - t.h + 3}
							/>
							{t.windows.map((win) => (
								<rect
									key={win.x}
									className={win.lit ? 'tower-window tower-light' : 'tower-window'}
									x={win.x}
									y={t.y - t.h + 6}
									width="2.2"
									height="4"
									rx="1.1"
									style={win.lit ? { animationDelay: `${win.delay}s` } : undefined}
								/>
							))}
						</g>
					))}
				</g>
			</svg>
			<div className="tower-fog" />
			<div className="tower-fog tower-fog-2" />
			{GLYPHS.map(([g, left, top, delay, duration, size]) => (
				<span
					key={g}
					className="tower-glyph"
					style={{ left: `${left}%`, top: `${top}%`, fontSize: size, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
				>
					{g}
				</span>
			))}
		</div>
	);
}
