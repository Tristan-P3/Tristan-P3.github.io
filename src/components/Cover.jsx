import { useMemo } from 'react';

// Animated cover for projects without footage: a small network of nodes with signals travelling
// along the links. The layout and its shade (--t, which styles.css turns into a hue for the current
// palette) are derived from the project name, so each project gets its own cover and it never changes.
export default function Cover({ seed }) {
	const { nodes, edges, t } = useMemo(() => network(seed), [seed]);
	return (
		<div className="cover" style={{ '--t': t }}>
			<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
				{edges.map((e, i) => (
					<line key={`e${i}`} className="cover-edge" x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} />
				))}
				{edges.map(
					(e, i) =>
						e.signal && (
							<line
								key={`s${i}`}
								className="cover-signal"
								pathLength="100"
								style={{ animationDelay: `${e.delay}s`, animationDuration: `${e.duration}s` }}
								{...(e.reverse
									? { x1: e.b.x, y1: e.b.y, x2: e.a.x, y2: e.a.y }
									: { x1: e.a.x, y1: e.a.y, x2: e.b.x, y2: e.b.y })}
							/>
						),
				)}
				{nodes.map((n, i) => (
					<circle
						key={`n${i}`}
						className={n.hub ? 'cover-node cover-hub' : 'cover-node'}
						cx={n.x}
						cy={n.y}
						r={n.r}
						style={{ animationDelay: `${n.delay}s` }}
					/>
				))}
			</svg>
		</div>
	);
}

function network(seed) {
	// Small seeded random generator (FNV-1a hash of the name → mulberry32).
	let h = 2166136261;
	for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
	const rand = () => {
		h = (h + 0x6d2b79f5) | 0;
		let t = Math.imul(h ^ (h >>> 15), h | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};

	const nodes = [];
	for (let tries = 0; nodes.length < 20 && tries < 600; tries++) {
		const x = 14 + rand() * 292;
		const y = 12 + rand() * 176;
		if (nodes.every((n) => (n.x - x) ** 2 + (n.y - y) ** 2 > 36 ** 2)) {
			nodes.push({ x, y, r: 1.4 + rand() * 1.4, delay: -rand() * 4, degree: 0 });
		}
	}

	// Link every node to its two nearest neighbours.
	const seen = new Set();
	const edges = [];
	nodes.forEach((n, i) => {
		nodes
			.map((m, j) => [j, (m.x - n.x) ** 2 + (m.y - n.y) ** 2])
			.filter(([j]) => j !== i)
			.sort((p, q) => p[1] - q[1])
			.slice(0, 2)
			.forEach(([j]) => {
				const id = i < j ? `${i}-${j}` : `${j}-${i}`;
				if (seen.has(id)) return;
				seen.add(id);
				n.degree++;
				nodes[j].degree++;
				edges.push({
					a: n,
					b: nodes[j],
					signal: rand() < 0.45,
					reverse: rand() < 0.5,
					delay: -rand() * 6,
					duration: 2.2 + rand() * 2.6,
				});
			});
	});

	// The best-connected nodes become glowing hubs.
	[...nodes].sort((p, q) => q.degree - p.degree).slice(0, 3).forEach((n) => {
		n.hub = true;
		n.r += 1.2;
	});

	return { nodes, edges, t: Math.round(rand() * 1000) / 1000 };
}
