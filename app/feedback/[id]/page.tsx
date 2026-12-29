'use client';

import { useParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useState, type FormEvent } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
    useQuery,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';
import { useVote } from '@/hooks/useVote';

interface FeedbackComment {
    id: string | number;
    content: string;
    createdAt: string;
    author: {
        name: string;
    };
}

interface FeedbackDetailResponse {
    id: string;
    title: string;
    description: string;
    status: string;
    votesCount: number;
    hasVoted: boolean;
    comments: FeedbackComment[];
}

export default function FeedbackDetail() {
    const { id } = useParams<{ id: string }>();
    const { isSignedIn } = useUser();
    const [newComment, setNewComment] = useState('');
    const queryClient = useQueryClient();
    const { handleVote, isVoting } = useVote(id);

    const {
        data: feedback,
        isLoading,
        isError,
    } = useQuery<FeedbackDetailResponse>({
        queryKey: ['feedback', id],
        queryFn: async () => {
            const response = await fetch(`/api/feedback/${id}`);

            if (!response.ok) {
                throw new Error('Failed to load feedback');
            }

            return response.json();
        },
    });

    const commentMutation = useMutation({
        mutationFn: async (content: string) => {
            const response = await fetch('/api/comment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    feedbackId: id,
                    content,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to submit comment');
            }

            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['feedback', id],
            });
            setNewComment('');
        },
    });

    const handleComment = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const content = newComment.trim();

        if (!content || !isSignedIn || commentMutation.isPending) {
            return;
        }

        commentMutation.mutate(content);
    };

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError || !feedback) {
        return <div>Unable to load feedback</div>;
    }

    return (
        <div className="container mx-auto p-4">
            <Card>
                <CardHeader>
                    <CardTitle>{feedback.title}</CardTitle>
                    <Badge>{feedback.status.toLowerCase()}</Badge>
                </CardHeader>

                <CardContent>
                    <p>{feedback.description}</p>

                    <div className="mt-4 flex justify-between">
                        <span>{feedback.votesCount} votes</span>

                        <Button
                            onClick={handleVote}
                            disabled={isVoting || !isSignedIn}
                            variant={
                                feedback.hasVoted
                                    ? 'secondary'
                                    : 'default'
                            }
                        >
                            {isVoting
                                ? 'Processing...'
                                : feedback.hasVoted
                                    ? 'Voted'
                                    : 'Upvote'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-6">
                <h2 className="mb-4 text-xl font-bold">
                    Comments ({feedback.comments.length})
                </h2>

                {feedback.comments.map((comment) => (
                    <Card key={comment.id} className="mb-4">
                        <CardContent className="pt-4">
                            <p>{comment.content}</p>

                            <p className="mt-2 text-sm text-gray-500">
                                By {comment.author?.name || 'Anonymous'} •{' '}
                                {new Date(
                                    comment.createdAt,
                                ).toLocaleDateString()}
                            </p>
                        </CardContent>
                    </Card>
                ))}

                {isSignedIn && (
                    <form onSubmit={handleComment} className="mt-4">
                        <Textarea
                            value={newComment}
                            onChange={(event) =>
                                setNewComment(event.target.value)
                            }
                            placeholder="Add comment..."
                            disabled={commentMutation.isPending}
                        />

                        {commentMutation.isError && (
                            <p
                                role="alert"
                                className="mt-2 text-sm text-red-500"
                            >
                                Failed to submit comment. Please try again.
                            </p>
                        )}

                        <Button
                            type="submit"
                            className="mt-2"
                            disabled={
                                commentMutation.isPending ||
                                !newComment.trim()
                            }
                        >
                            {commentMutation.isPending
                                ? 'Submitting...'
                                : 'Comment'}
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
}
