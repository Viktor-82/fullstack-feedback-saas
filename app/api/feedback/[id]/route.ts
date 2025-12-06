import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/server/db';
import { feedbacks, comments, votes } from '@/server/db/schema';
import { eq, count } from 'drizzle-orm';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        console.log('Вызов route');

        const feedback = await db.query.feedbacks.findFirst({
            where: eq(feedbacks.id, id),
        });

        if (!feedback) {
            return NextResponse.json({ error: 'Feedback not found' }, { status: 404 });
        }

        const feedbackComments = await db
            .select()
            .from(comments)
            .where(eq(comments.feedbackId, id))
            .orderBy(comments.createdAt);

        const votesResult = await db
            .select({ count: count() })
            .from(votes)
            .where(eq(votes.feedbackId, id));

        const votesCount = votesResult[0]?.count || 0;

        const result = {
            id: feedback.id,
            title: feedback.title,
            description: feedback.description,
            status: feedback.status,
            votesCount,
            hasVoted: false,
            comments: feedbackComments.map(comment => ({
                id: comment.id,
                content: comment.content,
                createdAt: comment.createdAt,
                author: { name: 'User' },
            })),
        };

        return NextResponse.json(result);

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
