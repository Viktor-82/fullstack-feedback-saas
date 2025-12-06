'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@clerk/nextjs';

export function useVote(feedbackId: string) {
    const { isSignedIn } = useUser();
    const queryClient = useQueryClient();

    const voteMutation = useMutation({
        mutationFn: () => fetch('/api/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ feedbackId }),
        }),
        onSuccess: () => {
            // Инвалидируем оба запроса
            queryClient.invalidateQueries({ queryKey: ['feedback', feedbackId] });
            queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
        },
    });

    const handleVote = () => {
        if (!isSignedIn || voteMutation.isPending) return;
        voteMutation.mutate();
    };

    return {
        handleVote,
        isVoting: voteMutation.isPending,
        isSignedIn,
    };
}
