import { useEffect, useState } from 'react';

// True while the URL hash is #name (e.g. /#cv opens the CV). Back/Forward work; close() clears it.
export function useHashFlag(name) {
	const read = () => window.location.hash === `#${name}`;
	const [on, setOn] = useState(read);

	useEffect(() => {
		const onChange = () => setOn(read());
		window.addEventListener('hashchange', onChange);
		return () => window.removeEventListener('hashchange', onChange);
	}, []);

	const close = () => {
		if (read()) history.replaceState(null, '', window.location.pathname + window.location.search);
		setOn(false);
	};
	return [on, close];
}
