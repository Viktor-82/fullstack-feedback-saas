'use client';

import { useParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/utils/trpc'; // или fetch

export default function FeedbackDetail() {
    const params = useParams();
    const { id } = params as { id: string };
    const { isSignedIn } = useUser();
    const [newComment, setNewComment] = useState('');

    const { data: feedback, refetch } = trpc.feedback.getById.useQuery({ id }); // или fetch(`/api/feedback/${id}`)

    const handleVote = async () => {
        if (!isSignedIn) return alert('Sign in');
        await fetch('/api/vote', { method: 'POST', body: JSON.stringify({ feedbackId: id }) });
        refetch();
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        await fetch('/api/comment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ feedbackId: id, content: newComment }),
        });
        setNewComment('');
        refetch();
    };

    if (!feedback) return <div>Loading...</div>;

    return (
        <div className="container mx-auto p-4">
            <Card>
                <CardHeader>
                    <CardTitle>{feedback.title}</CardTitle>
                    <Badge>{feedback.status.toLowerCase()}</Badge>
                </CardHeader>
                <CardContent>
                    <p>{feedback.description}</p>
                    <div className="flex justify-between mt-4">
                        <span>{feedback.votesCount} votes</span>
                        <Button onClick={handleVote} variant={feedback.hasVoted ? 'secondary' : 'default'}>
                            {feedback.hasVoted ? 'Voted' : 'Upvote'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <div className="mt-6">
                <h2 className="text-xl font-bold mb-4">Comments ({feedback.comments.length})</h2>
                {feedback.comments.map((comment) => (
                    <Card key={comment.id} className="mb-4">
                        <CardContent className="pt-4">
                            <p>{comment.content}</p>
                            <p className="text-sm text-gray-500 mt-2">By {comment.author.name} • {new Date(comment.createdAt).toLocaleDateString()}</p>
                        </CardContent>
                    </Card>
                ))}
                {isSignedIn && (
                    <form onSubmit={handleComment} className="mt-4">
                        <Textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Add comment..." />
                        <Button type="submit" className="mt-2">Comment</Button>
                    </form>
                )}
            </div>
        </div>
    );
}
