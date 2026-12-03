import { useEffect, useRef } from 'react';

// Native <dialog>: focus trap, Esc to close and focus return come for free.
export default function Modal({ open, onClose, labelledBy, className = '', children }) {
	const ref = useRef(null);

	useEffect(() => {
		const dialog = ref.current;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	const close = () => ref.current.close();

	return (
		<dialog
			ref={ref}
			className={`modal ${className}`}
			aria-labelledby={labelledBy}
			onClose={onClose}
			// A click on the dimmed backdrop lands on the <dialog> itself.
			onClick={(e) => e.target === e.currentTarget && close()}
		>
			{open && (
				<div className="modal-inner">
					{children}
					<button type="button" className="modal-close" onClick={close} aria-label="Close">
						<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
							<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
						</svg>
					</button>
				</div>
			)}
		</dialog>
	);
}
