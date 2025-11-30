import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    const { userId } = auth();
    const feedback = await prisma.feedback.findUnique({
        where: { id: params.id },
        include: {
            author: { select: { name: true, image: true } },
            votes: userId ? { where: { userId } } : false,
            comments: {
                include: { author: { select: { name: true, image: true } } },
                orderBy: { createdAt: "asc" },
            },
        },
    });

    if (!feedback) return new Response("Not found", { status: 404 });

    return Response.json({
        ...feedback,
        hasVoted: userId ? feedback.votes.length > 0 : false,
    });
}
