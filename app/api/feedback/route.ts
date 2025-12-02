import { auth } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { feedbacks } from "@/server/db/schema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    console.log('Вызов route')
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { title, description, status, category } = body;

        // Проверка на пустые данные
        if (!title?.trim() || !description?.trim()) {
            return NextResponse.json(
                { error: "Title and description are required" },
                { status: 400 }
            );
        }

        // ЗАПИСЬ ЧЕРЕЗ DRIZZLE
        const newFeedback = await db.insert(feedbacks).values({
            // id сгенерируется сам через $defaultFn в схеме
            title: title.trim(),
            description: description.trim(),
            status: status || "PLANNED",
            category: category?.trim() || null,
            authorId: userId,
            // votesCount, createdAt, updatedAt — возьмутся из default
        }).returning();

        return NextResponse.json(
            { success: true, feedback: newFeedback[0] },
            { status: 201 }
        );

    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
