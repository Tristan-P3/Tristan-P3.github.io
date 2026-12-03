// Cover that acts out a project: a question in plain words, the query the model writes for it,
// and the answer. It types itself out in MonoMix and starts over. Set in site.json → "chats".
// The query breaks before its clauses (… RETURN p), as Cypher is usually written, so the lines
// are shorter and the text can be set large enough to fill the cover.
export default function ChatCover({ ask = '', query = '', answer = '' }) {
	const clauses = query.split(/\s+(?=(?:OPTIONAL MATCH|WHERE|WITH|RETURN|ORDER BY|LIMIT)\b)/);
	let typed = ask.length;
	const lines = clauses.map((text) => {
		const line = { text, start: typed };
		typed += text.length;
		return line;
	});
	const vars = {
		'--cols': Math.max(ask.length, answer.length, ...clauses.map((c) => c.length)) + 2,
		'--rows': lines.length + 2,
		'--ask': ask.length,
		'--total': typed,
	};

	return (
		<div className="chat-cover" aria-hidden="true">
			<div className="chat-lines" style={vars}>
				<p className="chat-line chat-ask">
					<span className="chat-gutter">›</span>
					<Typed start={0} length={ask.length}>
						{ask}
					</Typed>
				</p>
				{lines.map((l, i) => (
					<p key={l.start} className="chat-line chat-query">
						<span className="chat-gutter">{i === 0 ? '↳' : ''}</span>
						<Typed start={l.start} length={l.text.length}>
							{highlight(l.text)}
						</Typed>
					</p>
				))}
				<p className="chat-line chat-answer">
					<span className="chat-gutter">✓</span>
					<span>{answer}</span>
				</p>
			</div>
		</div>
	);
}

// A line that shows the characters from `start` up to the running --typed count (see styles.css).
function Typed({ start, length, children }) {
	return (
		<span className="chat-type" style={{ '--s': start, '--n': length }}>
			{children}
		</span>
	);
}

// Just enough Cypher colouring: keywords, :Labels / :TYPES, strings and numbers.
const TOKENS =
	/('[^']*'|"[^"]*"|\b(?:OPTIONAL MATCH|MATCH|WHERE|RETURN|WITH|ORDER BY|LIMIT|AS|DESC|ASC|AND|OR|NOT|DISTINCT)\b|:\w+|\b\d+(?:\.\d+)?\b)/g;

function highlight(code) {
	return code.split(TOKENS).map((part, i) => {
		if (i % 2 === 0) return part;
		const kind = /^['"]/.test(part) ? 'str' : part.startsWith(':') ? 'label' : /^\d/.test(part) ? 'num' : 'kw';
		return (
			<span key={i} className={`chat-${kind}`}>
				{part}
			</span>
		);
	});
}
