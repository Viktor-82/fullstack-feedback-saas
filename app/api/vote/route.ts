import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    const { userId } = auth();
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const { feedbackId } = await req.json();

    // Проверяем, голосовал ли уже
    const existingVote = await prisma.vote.findUnique({
        where: { feedbackId_userId: { feedbackId, userId } },
    });

    if (existingVote) {
        // Удаляем голос
        await prisma.vote.delete({
            where: { id: existingVote.id },
        });
        await prisma.feedback.update({
            where: { id: feedbackId },
            data: { votesCount: { decrement: 1 } },
        });
        return Response.json({ voted: false });
    } else {
        // Добавляем голос
        await prisma.vote.create({
            data: { feedbackId, userId },
        });
        await prisma.feedback.update({
            where: { id: feedbackId },
            data: { votesCount: { increment: 1 } },
        });
        return Response.json({ voted: true });
    }
}
