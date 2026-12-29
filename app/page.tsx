import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus, Settings } from 'lucide-react';
import { db } from '@/server/db';
import { votes, feedbacks, comments } from '@/server/db/schema';
import { countDistinct, desc, eq } from 'drizzle-orm';
import FeedbackCard from './components/FeedbackCard';
import { isAdmin } from '@/lib/admin';

export default async function Home() {
    const [feedbacksData, admin] = await Promise.all([
        db
            .select({
                id: feedbacks.id,
                title: feedbacks.title,
                description: feedbacks.description,
                status: feedbacks.status,
                votesCount: countDistinct(votes.id),
                commentsCount: countDistinct(comments.id),
            })
            .from(feedbacks)
            .leftJoin(
                comments,
                eq(comments.feedbackId, feedbacks.id)
            )
            .leftJoin(
                votes,
                eq(votes.feedbackId, feedbacks.id)
            )
            .groupBy(feedbacks.id)
            .orderBy(
                desc(countDistinct(votes.id)),
                desc(feedbacks.createdAt)
            ),
        isAdmin(),
    ]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
            <div className="min-h-screen container mx-auto px-4 py-12 max-w-6xl">

                {admin && (
                    <div className="flex justify-end mb-6">
                        <Button variant="outline" asChild>
                            <Link href="/admin">
                                <Settings className="w-4 h-4 mr-2" />
                                Administration
                            </Link>
                        </Button>
                    </div>
                )}

                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
                        Feedback Board
                    </h1>

                    <p className="text-xl text-gray-600 dark:text-gray-400">
                        Help us build what you need
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {feedbacksData.length === 0 ? (
                        <p className="text-center text-gray-500 col-span-full">
                            No feedback yet. Be the first!
                        </p>
                    ) : (
                        feedbacksData.map((feedback) => (
                            <FeedbackCard
                                key={feedback.id}
                                feedback={{
                                    ...feedback,
                                    status: feedback.status || 'PLANNED',
                                }}
                            />
                        ))
                    )}
                </div>

                <div className="fixed bottom-8 right-8">
                    <Button
                        size="lg"
                        asChild
                        className="rounded-full shadow-2xl h-16 w-16 bg-primary hover:bg-primary/90"
                    >
                        <Link
                            href="/new"
                            aria-label="Create feedback"
                        >
                            <Plus className="w-8 h-8" />
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
