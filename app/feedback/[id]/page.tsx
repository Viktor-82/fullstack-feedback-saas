'use client';

import { useParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/utils/trpc';

export default function FeedbackDetail() {
    const params = useParams();
    const { id } = params as { id: string };
    const { isSignedIn, userId } = useUser();
    const [newComment, setNewComment] = useState('');
    const [feedback, setFeedback] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    console.log('Переход на страницу');

    useEffect(() => {
        if (id) {
            setLoading(true);
            fetch(`/api/feedback/${id}`)
                .then(res => res.json())
                .then(data => {
                    setFeedback(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [id]);

    useEffect(() => {
        const voteId = sessionStorage.getItem('voteForFeedbackId')
        if (voteId && voteId === id) {
            handleVote() // автоматически голосуем
            sessionStorage.removeItem('voteForFeedbackId')
        }
    }, [id])

    // const handleVote = async () => {
    //     if (!isSignedIn) return alert('Sign in');
    //     await fetch('/api/vote', {
    //         method: 'POST',
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({ feedbackId: id, userId: userId }),
    //         credentials: 'include',
    //         cache: 'no-store',
    //     });
    //     // Обновляем
    //     const res = await fetch(`/api/feedback/${id}`);
    //     const data = await res.json();
    //     setFeedback(data);
    // };

    const handleVote = async () => {
        if (!isSignedIn) return alert('Sign in');

        const res = await fetch('/api/vote', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',     // ← обязательно
            cache: 'no-store',
            body: JSON.stringify({ feedbackId: id }), // ← userId НЕ передаём вообще
        });

        if (!res.ok) {
            const text = await res.text();
            console.error('Vote failed:', res.status, text);
            return;
        }

        // Обновляем фидбек
        const fresh = await fetch(`/api/feedback/${id}`, { cache: 'no-store' });
        const data = await fresh.json();
        setFeedback(data);
    };

    const handleComment = async (e: React.FormEvent) => {
        e.preventDefault();
        await fetch('/api/comment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ feedbackId: id, content: newComment }),
        });
        setNewComment('');
        // Обновляем
        const res = await fetch(`/api/feedback/${id}`);
        const data = await res.json();
        setFeedback(data);
    };

    if (loading) return <div>Loading...</div>;
    if (!feedback) return <div>Feedback not found</div>;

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
                <h2 className="text-xl font-bold mb-4">Comments ({feedback.comments?.length || 0})</h2>
                {feedback.comments?.map((comment: any) => (
                    <Card key={comment.id} className="mb-4">
                        <CardContent className="pt-4">
                            <p>{comment.content}</p>
                            <p className="text-sm text-gray-500 mt-2">By {comment.author?.name || 'Anonymous'} • {new Date(comment.createdAt).toLocaleDateString()}</p>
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
