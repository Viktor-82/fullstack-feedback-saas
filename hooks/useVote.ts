'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@clerk/nextjs';

interface VoteResponse {
    voted: boolean;
}

export function useVote(feedbackId: string) {
    const { isSignedIn } = useUser();
    const queryClient = useQueryClient();

    const voteMutation = useMutation<VoteResponse, Error>({
        mutationFn: async () => {
            const response = await fetch('/api/vote', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ feedbackId }),
            });

            if (!response.ok) {
                throw new Error('Failed to submit vote');
            }

            return response.json();
        },

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['feedback', feedbackId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['feedbacks'],
                }),
            ]);
        },
    });

    const handleVote = () => {
        if (!isSignedIn || voteMutation.isPending) {
            return;
        }

        voteMutation.mutate();
    };

    return {
        handleVote,
        isVoting: voteMutation.isPending,
        isSignedIn,
        isError: voteMutation.isError,
        error: voteMutation.error,
    };
}
