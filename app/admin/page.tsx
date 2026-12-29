import Link from 'next/link';
import { notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/server/db';
import { feedbacks, users } from '@/server/db/schema';
import { isAdmin } from '@/lib/admin';
import DeleteFeedbackButton from './DeleteFeedbackButton';

const statusSchema = z.enum([
    'PLANNED',
    'IN_PROGRESS',
    'COMPLETED',
]);

async function updateStatus(formData: FormData) {
    'use server';

    if (!(await isAdmin())) {
        throw new Error('Forbidden');
    }

    const id = formData.get('id');
    const status = statusSchema.parse(formData.get('status'));

    if (typeof id !== 'string' || !id.trim()) {
        throw new Error('Invalid feedback ID');
    }

    await db
        .update(feedbacks)
        .set({
            status,
            updatedAt: new Date(),
        })
        .where(eq(feedbacks.id, id));

    revalidatePath('/admin');
    revalidatePath('/');
    revalidatePath(`/feedback/${id}`);
}

async function deleteFeedback(formData: FormData) {
    'use server';

    if (!(await isAdmin())) {
        throw new Error('Forbidden');
    }

    const id = formData.get('id');

    if (typeof id !== 'string' || !id.trim()) {
        throw new Error('Invalid feedback ID');
    }

    await db
        .delete(feedbacks)
        .where(eq(feedbacks.id, id));

    revalidatePath('/admin');
    revalidatePath('/');
    revalidatePath(`/feedback/${id}`);
}

export default async function AdminPage() {
    if (!(await isAdmin())) {
        notFound();
    }

    const items = await db
        .select({
            id: feedbacks.id,
            title: feedbacks.title,
            description: feedbacks.description,
            status: feedbacks.status,
            category: feedbacks.category,
            author: users.name,
        })
        .from(feedbacks)
        .leftJoin(users, eq(feedbacks.authorId, users.id))
        .orderBy(desc(feedbacks.createdAt));

    return (
        <main className="container mx-auto max-w-6xl px-4 py-10">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">
                        Administration
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Manage feedback and product roadmap
                    </p>
                </div>

                <Link href="/" className="text-sm hover:underline">
                    Back to feedback board
                </Link>
            </div>

            <div className="space-y-4">
                {items.length === 0 && (
                    <p className="text-gray-500">
                        No feedback available.
                    </p>
                )}

                {items.map((item) => (
                    <article
                        key={item.id}
                        className="flex flex-col gap-4 rounded-xl border p-6 md:flex-row md:items-center md:justify-between"
                    >
                        <div className="min-w-0">
                            <Link
                                href={`/feedback/${item.id}`}
                                className="text-lg font-semibold hover:underline"
                            >
                                {item.title}
                            </Link>

                            <p className="mt-2 text-sm text-gray-500">
                                {item.description}
                            </p>

                            <p className="mt-3 text-xs text-gray-500">
                                Author: {item.author || 'Unknown'}
                                {' · '}
                                Category: {item.category || 'General'}
                            </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <form
                                action={updateStatus}
                                className="flex items-center gap-2"
                            >
                                <input
                                    type="hidden"
                                    name="id"
                                    value={item.id}
                                />

                                <select
                                    name="status"
                                    aria-label="Feedback status"
                                    defaultValue={item.status || 'PLANNED'}
                                    className="rounded-lg border bg-transparent px-3 py-2 text-sm"
                                >
                                    <option value="PLANNED">
                                        Planned
                                    </option>

                                    <option value="IN_PROGRESS">
                                        In Progress
                                    </option>

                                    <option value="COMPLETED">
                                        Completed
                                    </option>
                                </select>

                                <button
                                    type="submit"
                                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Save
                                </button>
                            </form>

                            <form action={deleteFeedback}>
                                <input
                                    type="hidden"
                                    name="id"
                                    value={item.id}
                                />

                                <DeleteFeedbackButton />
                            </form>
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}
