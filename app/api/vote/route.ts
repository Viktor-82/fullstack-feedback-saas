// import { auth } from "@clerk/nextjs/server"
// import { db } from "@/server/db"
// import { votes, feedbacks } from "@/server/db/schema"
// import { and, eq } from "drizzle-orm"
//
// console.log("Вызов VOTE");
//
// export async function POST(req: Request) {
//     console.log("Вызов VOTE");
//     const authResult = auth()
//     console.log("AUTH RESULT IN API:", authResult)
//     const { userId } = authResult
//
//     if (!userId) {
//         console.log("NO USER ID")
//         return new Response("Unauthorized", { status: 401 })
//     }
//
//     console.log("User ID:", userId)
//
//     const { feedbackId } = await req.json()
//     console.log("Feedback ID:", feedbackId)
//
//     // Проверяем существующий голос
//     const existingVote = await db
//         .select()
//         .from(votes)
//         .where(and(
//             eq(votes.feedbackId, feedbackId),
//             eq(votes.userId, userId)
//         ))
//
//     console.log("Existing vote:", existingVote)
//
//     if (existingVote.length > 0) {
//         console.log("Deleting vote")
//         // Удаляем голос
//         await db
//             .delete(votes)
//             .where(and(
//                 eq(votes.feedbackId, feedbackId),
//                 eq(votes.userId, userId)
//             ))
//
//         await db
//             .update(feedbacks)
//             .set({ votesCount: feedbacks.votesCount - 1 })
//             .where(eq(feedbacks.id, feedbackId))
//
//         return Response.json({ voted: false })
//     } else {
//         console.log("Adding vote")
//         // Добавляем голос
//         await db
//             .insert(votes)
//             .values({ feedbackId, userId })
//
//         await db
//             .update(feedbacks)
//             .set({ votesCount: feedbacks.votesCount + 1 })
//             .where(eq(feedbacks.id, feedbackId))
//
//         return Response.json({ voted: true })
//     }
// }


// app/api/vote/route.ts
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { votes, feedbacks } from "@/server/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
    try {
        const user = await currentUser();

        if (!user) {
            return new Response("Unauthorized", { status: 401 });
        }

        const { feedbackId } = await request.json();

        if (!feedbackId) {
            return new Response("feedbackId is required", { status: 400 });
        }

        // Проверяем, есть ли уже голос
        const existingVote = await db
            .select()
            .from(votes)
            .where(and(eq(votes.feedbackId, feedbackId), eq(votes.userId, user.id)))
            .limit(1);

        if (existingVote.length > 0) {
            // Убираем голос
            await db
                .delete(votes)
                .where(and(eq(votes.feedbackId, feedbackId), eq(votes.userId, user.id)));

            await db
                .update(feedbacks)
                .set({ votesCount: sql`${feedbacks.votesCount} - 1` })
                .where(eq(feedbacks.id, feedbackId));

            return NextResponse.json({ voted: false });
        } else {
            // Добавляем голос
            await db.insert(votes).values({
                feedbackId,
                userId: user.id,
            });

            await db
                .update(feedbacks)
                .set({ votesCount: sql`${feedbacks.votesCount} + 1` })
                .where(eq(feedbacks.id, feedbackId));

            return NextResponse.json({ voted: true });
        }
    } catch (error: any) {
        console.error("Ошибка в /api/vote:", error);
        return new Response(`Server error: ${error.message}`, { status: 500 });
    }
}
