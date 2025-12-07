export async function GET() {
    return new Response('API disabled', { status: 503 })
}

// import { prisma } from "@/lib/prisma";
// import { auth } from "@clerk/nextjs/server";
// import { NextRequest } from "next/server";
//
// export async function GET(req: NextRequest) {
//     const { searchParams } = new URL(req.url);
//     const sortBy = searchParams.get("sortBy") || "votes";
//     const search = searchParams.get("search") || "";
//
//     const { userId } = auth();
//
//     const feedbacks = await prisma.feedback.findMany({
//         where: {
//             title: { contains: search, mode: "insensitive" },
//         },
//         include: {
//             author: { select: { name: true } },
//             votes: userId ? { where: { userId } } : false,
//             _count: { select: { comments: true } },
//         },
//         orderBy: sortBy === "votes" ? { votesCount: "desc" } : { createdAt: "desc" },
//     });
//
//     const formatted = feedbacks.map(f => ({
//         ...f,
//         hasVoted: userId ? f.votes.length > 0 : false,
//     }));
//
//     return Response.json(formatted);
// }
