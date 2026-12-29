import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/server/db';
import { feedbacks, comments, votes, users } from '@/server/db/schema';
import { and, eq, count } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { userId } = await auth();

        const feedback = await db.query.feedbacks.findFirst({
            where: eq(feedbacks.id, id),
        });

        if (!feedback) {
            return NextResponse.json(
                { error: 'Feedback not found' },
                { status: 404 }
            );
        }

        const feedbackComments = await db
            .select({
                id: comments.id,
                content: comments.content,
                createdAt: comments.createdAt,
                authorName: users.name,
            })
            .from(comments)
            .leftJoin(users, eq(comments.authorId, users.id))
            .where(eq(comments.feedbackId, id))
            .orderBy(comments.createdAt);

        const votesResult = await db
            .select({ count: count() })
            .from(votes)
            .where(eq(votes.feedbackId, id));

        const userVotes = userId
            ? await db
                .select({ id: votes.id })
                .from(votes)
                .where(
                    and(
                        eq(votes.feedbackId, id),
                        eq(votes.userId, userId)
                    )
                )
                .limit(1)
            : [];

        return NextResponse.json({
            id: feedback.id,
            title: feedback.title,
            description: feedback.description,
            status: feedback.status ?? 'PLANNED',
            votesCount: votesResult[0]?.count ?? 0,
            hasVoted: userVotes.length > 0,
            comments: feedbackComments.map(comment => ({
                id: comment.id,
                content: comment.content,
                createdAt: comment.createdAt,
                author: {
                    name: comment.authorName ?? 'Anonymous',
                },
            })),
        });

    } catch (error: unknown) {
        console.error('Feedback API error:', error);

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
