import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { and, eq, count } from 'drizzle-orm'
import { db } from '@/server/db'
import { votes, feedbacks } from '@/server/db/schema'
import { syncClerkUser } from '@/app/actions'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
    try {
        const { userId } = await auth()

        if (!userId) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const body = await request.json().catch(() => null)
        const feedbackId = body?.feedbackId

        if (typeof feedbackId !== 'string' || !feedbackId.trim()) {
            return NextResponse.json(
                { error: 'feedbackId is required' },
                { status: 400 }
            )
        }

        await syncClerkUser()

        const result = await db.transaction(async (tx) => {
            const [feedback] = await tx
                .select({ id: feedbacks.id })
                .from(feedbacks)
                .where(eq(feedbacks.id, feedbackId))
                .for('update')

            if (!feedback) {
                return null
            }

            const existingVote = await tx
                .select({ id: votes.id })
                .from(votes)
                .where(
                    and(
                        eq(votes.feedbackId, feedbackId),
                        eq(votes.userId, userId)
                    )
                )
                .limit(1)

            const voted = existingVote.length === 0

            if (voted) {
                await tx.insert(votes).values({
                    feedbackId,
                    userId,
                })
            } else {
                await tx.delete(votes).where(
                    and(
                        eq(votes.feedbackId, feedbackId),
                        eq(votes.userId, userId)
                    )
                )
            }

            const [total] = await tx
                .select({ value: count() })
                .from(votes)
                .where(eq(votes.feedbackId, feedbackId))

            const votesCount = total?.value ?? 0

            await tx.update(feedbacks)
                .set({ votesCount })
                .where(eq(feedbacks.id, feedbackId))

            return { voted, votesCount }
        })

        if (!result) {
            return NextResponse.json(
                { error: 'Feedback not found' },
                { status: 404 }
            )
        }

        return NextResponse.json(result)

    } catch (error: unknown) {
        console.error('Vote API error:', error)

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
