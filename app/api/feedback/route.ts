import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/server/db';
import { feedbacks } from '@/server/db/schema';
import { syncClerkUser } from '@/app/actions';

const feedbackSchema = z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(10000),
    category: z.string().trim().max(100).nullish(),
});

export async function POST(request: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json().catch(() => null);
        const result = feedbackSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    error: 'Invalid feedback data',
                    details: result.error.issues,
                },
                { status: 400 }
            );
        }

        await syncClerkUser();

        const [feedback] = await db
            .insert(feedbacks)
            .values({
                title: result.data.title,
                description: result.data.description,
                category: result.data.category || null,
                status: 'PLANNED',
                authorId: userId,
            })
            .returning();

        return NextResponse.json(
            { success: true, feedback },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error('Feedback API error:', error);

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
