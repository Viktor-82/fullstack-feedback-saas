import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { comments } from "@/server/db/schema";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
    try {
        const user = await currentUser();

        if (!user) {
            return new Response("Unauthorized", { status: 401 });
        }

        const { feedbackId, content } = await request.json();

        if (!feedbackId || !content?.trim()) {
            return new Response("feedbackId and content are required", { status: 400 });
        }

        // Добавляем комментарий
        const [newComment] = await db.insert(comments).values({
            feedbackId,
            content: content.trim(),
            // userId: user.id,
            authorId: user.id,
            // createdAt, updatedAt возьмутся из default
        }).returning();

        return NextResponse.json({
            success: true,
            comment: newComment
        });

    } catch (error: unknown) {
        console.error("Ошибка в /api/comment:", error);
        return new Response("Internal server error", { status: 500 });
    }
}
