'use client';

import { useFormStatus } from 'react-dom';

export default function DeleteFeedbackButton() {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            onClick={(event) => {
                if (!window.confirm(
                    'Delete this feedback and all associated comments and votes?'
                )) {
                    event.preventDefault();
                }
            }}
            className="rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
        >
            {pending ? 'Deleting...' : 'Delete'}
        </button>
    );
}
