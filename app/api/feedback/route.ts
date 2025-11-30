import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    const { userId } = auth();
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const { title, description, status = "PLANNED", category } = await req.json();

    const feedback = await prisma.feedback.create({
        data: {
            title,
            description,
            status,
            category,
            authorId: userId,
        },
    });

    return Response.json(feedback);
}
