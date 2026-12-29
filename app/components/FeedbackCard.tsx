'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CometCard } from '@/components/ui/comet-card';
import { ArrowUp, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useVote } from '@/hooks/useVote';
import { useQuery } from '@tanstack/react-query';

const statusConfig = {
    PLANNED: {
        color: 'bg-purple-100 text-purple-800',
        label: 'Planned',
    },
    IN_PROGRESS: {
        color: 'bg-blue-100 text-blue-800',
        label: 'In Progress',
    },
    COMPLETED: {
        color: 'bg-green-100 text-green-800',
        label: 'Completed',
    },
};

interface FeedbackCardProps {
    feedback: {
        id: string;
        title: string;
        description: string;
        status: string;
        votesCount: number;
        commentsCount: number;
    };
}

interface FeedbackDetails {
    id: string;
    title: string;
    description: string;
    status: string;
    votesCount: number;
    hasVoted: boolean;
    comments: {
        id: string;
        content: string;
        createdAt: string | null;
        author: {
            name: string;
        };
    }[];
}

export default function FeedbackCard({
                                         feedback,
                                     }: FeedbackCardProps) {
    const { handleVote, isVoting } = useVote(feedback.id);

    const { data: updatedFeedback } = useQuery<FeedbackDetails>({
        queryKey: ['feedback', feedback.id],

        queryFn: async () => {
            const response = await fetch(
                `/api/feedback/${feedback.id}`,
            );

            if (!response.ok) {
                throw new Error('Failed to load feedback');
            }

            return response.json();
        },
    });

    const displayFeedback = updatedFeedback ?? feedback;

    const commentsCount =
        updatedFeedback?.comments.length ?? feedback.commentsCount;

    const statusKey =
        displayFeedback.status as keyof typeof statusConfig;

    const statusInfo =
        statusConfig[statusKey] ?? statusConfig.PLANNED;

    return (
        <CometCard>
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <Badge
                        variant="secondary"
                        className={statusInfo.color}
                    >
                        {statusInfo.label}
                    </Badge>

                    <div className="flex items-center gap-1 text-sm text-gray-500">
                        <MessageCircle className="w-4 h-4" />
                        {commentsCount}
                    </div>
                </div>

                <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                    {displayFeedback.title}
                </h3>

                <p className="text-gray-600 dark:text-gray-400 mb-6 line-clamp-3">
                    {displayFeedback.description}
                </p>

                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        size="lg"
                        className="font-bold text-lg"
                        onClick={handleVote}
                        disabled={isVoting}
                    >
                        <ArrowUp className="w-5 h-5 mr-2" />
                        {displayFeedback.votesCount}
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                    >
                        <Link href={`/feedback/${feedback.id}`}>
                            View →
                        </Link>
                    </Button>
                </div>
            </div>
        </CometCard>
    );
}
