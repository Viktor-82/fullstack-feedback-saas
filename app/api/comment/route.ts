// import { auth } from "@clerk/nextjs/server";
// import { prisma } from "@/lib/prisma";
// import { NextRequest } from "next/server";
//
// export async function POST(req: NextRequest) {
//     const { userId } = auth();
//     if (!userId) return new Response("Unauthorized", { status: 401 });
//
//     const { feedbackId, content } = await req.json();
//
//     const comment = await prisma.comment.create({
//         data: {
//             content,
//             feedbackId,
//             authorId: userId,
//         },
//         include: {
//             author: { select: { name: true, image: true } },
//         },
//     });
//
//     return Response.json(comment);
// }


// app/api/comment/route.ts
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { comments } from "@/server/db/schema";
import { eq } from "drizzle-orm";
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

    } catch (error: any) {
        console.error("Ошибка в /api/comment:", error);
        return new Response(`Server error: ${error.message}`, { status: 500 });
    }
}
