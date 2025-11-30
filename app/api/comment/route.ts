import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    const { userId } = auth();
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const { feedbackId, content } = await req.json();

    const comment = await prisma.comment.create({
        data: {
            content,
            feedbackId,
            authorId: userId,
        },
        include: {
            author: { select: { name: true, image: true } },
        },
    });

    return Response.json(comment);
}
