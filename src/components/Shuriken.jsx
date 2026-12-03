import { useEffect, useRef, useState } from 'react';

// A tiny keepy-uppy under the CV button. The shuriken rests in the zone at the bottom of its window;
// click or tap it there (or press Space) to flick it up. It spins, drifts sideways, floats back down,
// and has to be flicked again in the zone before it falls out. In the top-left corner: the run of
// flicks since the last drop, and the best run under it.

const R = 15; // shuriken radius, px
const REACH = 12; // how far off the shuriken a click still catches it, px
const ZONE = 0.38; // the bottom share of the window it can be flicked from (passed to the CSS as --zone)
const GRAVITY = 1000; // px/s²
const MAX_FALL = 340; // falling speed cap, px/s: it floats down, so there's time to catch it
const IDLE_SPIN = 40; // deg/s while it waits in the zone
const RESPAWN = 600; // ms from a drop until it's back, the counter showing the run until then

const rand = (min, max) => min + Math.random() * (max - min);

// The best run is kept in the browser, like the colour choice.
const BEST_KEY = 'shuriken-best';
const readBest = () => {
	try {
		return Number(localStorage.getItem(BEST_KEY)) || 0;
	} catch {
		return 0;
	}
};
const saveBest = (n) => {
	try {
		localStorage.setItem(BEST_KEY, n);
	} catch {
		// Storage blocked (private mode): the best lasts until the page is closed.
	}
};

// Four swept blades and a hole in the middle; each blade is the first one turned by 90°.
const turn = ([x, y], k) => (k ? turn([-y, x], k - 1) : [x, y]);
const STAR_PATH =
	'M-4 -4' +
	[0, 1, 2, 3].map((k) => `Q${turn([-1, -10], k)} ${turn([2, -15.5], k)}L${turn([4, -4], k)}`).join('') +
	'ZM2.4 0a2.4 2.4 0 1 0 -4.8 0a2.4 2.4 0 1 0 4.8 0Z';

// The game state is a plain object (g); the functions below change it, the component draws it.

function rest(g) {
	g.mode = 'idle';
	g.x = g.w / 2;
	g.y = g.h * (1 - ZONE / 2); // the middle of the zone
	g.vx = g.vy = 0;
	g.spin = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : IDLE_SPIN;
}

// Waiting in the zone, or falling with some part of it inside the zone (not on the way up).
function canFlick(g) {
	return g.mode === 'idle' || (g.mode === 'flying' && g.vy > 0 && g.y + R > g.h * (1 - ZONE));
}

function flick(g) {
	// The peak is between just under the top edge and halfway down to the zone: it never leaves the window.
	const peak = rand(R + 6, Math.max(R + 6, (g.h * (1 - ZONE)) / 2));
	g.mode = 'flying';
	g.vy = -Math.sqrt(2 * GRAVITY * Math.max(g.y - peak, 0));
	g.vx = rand(-0.35, 0.35) * g.w + (g.w / 2 - g.x) * 0.8;
	g.spin = (Math.random() < 0.5 ? -1 : 1) * rand(360, 1600);
}

// Moves it on by dt seconds. True when it has just fallen out of the bottom.
function move(g, dt) {
	g.angle = (g.angle + g.spin * dt) % 360;
	if (g.mode !== 'flying') return false;
	g.vy = Math.min(g.vy + GRAVITY * dt, MAX_FALL);
	g.x += g.vx * dt;
	g.y += g.vy * dt;
	// The side walls bounce it back, a little slower.
	if (g.x < R) {
		g.x = R;
		g.vx = Math.abs(g.vx) * 0.75;
	} else if (g.x > g.w - R) {
		g.x = g.w - R;
		g.vx = -Math.abs(g.vx) * 0.75;
	}
	if (g.y < R) {
		g.y = R;
		g.vy = Math.max(g.vy, 0);
	}
	bounceOffNumbers(g);
	return g.y - R > g.h;
}

// The numbers in the top-left corner (g.numbers: where their block ends) are solid, like the walls:
// it bounces off them instead of flying over them.
function bounceOffNumbers(g) {
	// The point of the block nearest the shuriken's centre.
	const nx = Math.min(g.x, g.numbers.right);
	const ny = Math.min(g.y, g.numbers.bottom);
	const dx = g.x - nx;
	const dy = g.y - ny;
	const d = Math.hypot(dx, dy);
	if (d >= R) return;
	if (d === 0) {
		// Centre inside the block (only after a resize): out underneath, falling.
		g.y = g.numbers.bottom + R;
		g.vy = Math.abs(g.vy);
		return;
	}
	// Push it out along the line from that point, and turn back what goes into the block.
	g.x = nx + (dx / d) * R;
	g.y = ny + (dy / d) * R;
	const into = (g.vx * dx + g.vy * dy) / d;
	if (into < 0) {
		g.vx -= (1.75 * into * dx) / d;
		g.vy -= (1.75 * into * dy) / d;
	}
}

export default function Shuriken() {
	const box = useRef(null);
	const star = useRef(null);
	const numbers = useRef(null);
	// What moves lives here and is drawn straight to the DOM, so React only renders when the numbers or mode change.
	const game = useRef({ mode: 'idle', run: 0, w: 0, h: 0, x: 0, y: 0, vx: 0, vy: 0, angle: 0, spin: 0, numbers: { right: 0, bottom: 0 } });
	const [count, setCount] = useState(0);
	const [best, setBest] = useState(readBest);
	const [mode, setMode] = useState('idle');

	useEffect(() => {
		const el = box.current;
		const g = game.current;
		let frame = 0;
		let last = 0;
		let timer = 0;
		let ready;

		const draw = () => {
			star.current.style.transform = `translate(${g.x - R}px, ${g.y - R}px) rotate(${g.angle}deg)`;
			// The zone lights up while a flick would count.
			if (canFlick(g) !== ready) el.dataset.ready = ready = canFlick(g);
		};
		const tick = (t) => {
			const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 0;
			last = t;
			if (move(g, dt)) {
				g.mode = 'dropped';
				setMode('dropped');
				timer = setTimeout(() => {
					rest(g);
					g.run = 0;
					setCount(0);
					setMode('idle');
				}, RESPAWN);
			}
			draw();
			frame = requestAnimationFrame(tick);
		};

		// Sizes: the window, and the numbers' block (it widens with more digits), with a little room around it.
		const resize = new ResizeObserver(() => {
			const n = numbers.current;
			g.w = el.clientWidth;
			g.h = el.clientHeight;
			g.numbers = { right: n.offsetLeft + n.offsetWidth + 4, bottom: n.offsetTop + n.offsetHeight + 4 };
			if (g.mode === 'idle') rest(g);
			else g.x = Math.min(Math.max(g.x, R), g.w - R);
			draw();
		});
		// Only animate while it's on screen (and not hidden on a short screen, see styles.css).
		const onScreen = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			last = 0;
			if (entry.isIntersecting) frame = requestAnimationFrame(tick);
		});
		resize.observe(el);
		resize.observe(numbers.current);
		onScreen.observe(el);

		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
			resize.disconnect();
			onScreen.disconnect();
		};
	}, []);

	const tryFlick = () => {
		const g = game.current;
		if (!canFlick(g)) return;
		flick(g);
		g.run += 1;
		setCount(g.run);
		setMode('flying');
		if (g.run > best) {
			setBest(g.run);
			saveBest(g.run);
		}
	};

	const onPointerDown = (e) => {
		if (e.button !== 0) return;
		const g = game.current;
		const el = box.current;
		const rect = el.getBoundingClientRect();
		const x = e.clientX - rect.left - el.clientLeft;
		const y = e.clientY - rect.top - el.clientTop;
		// Only inside the zone, and only on (or right next to) the shuriken.
		if (y < g.h * (1 - ZONE) || Math.hypot(x - g.x, y - g.y) > R + REACH) return;
		tryFlick();
	};

	const onKeyDown = (e) => {
		if (e.key !== ' ' && e.key !== 'Enter') return;
		e.preventDefault();
		if (!e.repeat) tryFlick();
	};

	return (
		<div className="shuriken-slot" data-mode={mode}>
			<div
				ref={box}
				className="shuriken"
				style={{ '--zone': ZONE }}
				role="button"
				tabIndex={0}
				aria-label="Shuriken game: press Space to flick it whenever it's in the bottom zone"
				onPointerDown={onPointerDown}
				onKeyDown={onKeyDown}
			>
				<div className="shuriken-zone" />
				{/* This run, and the best one under it. The shuriken bounces off them (bounceOffNumbers). */}
				<p ref={numbers} className="shuriken-score">
					<span className="shuriken-count">{count}</span>
					<span className="shuriken-best">{best}</span>
				</p>
				{mode === 'idle' && count === 0 && <span className="shuriken-hint">← flick it</span>}
				<span ref={star} className="shuriken-star">
					<svg viewBox="-16 -16 32 32" width={2 * R} height={2 * R} aria-hidden="true">
						<path d={STAR_PATH} fill="currentColor" fillRule="evenodd" />
					</svg>
				</span>
			</div>
		</div>
	);
}
