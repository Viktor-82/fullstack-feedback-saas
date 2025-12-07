// import Link from "next/link";
// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { CometCard } from "@/components/ui/comet-card";
// import {ButtonMov} from "@/components/ui/moving-border";
// import { CardSpotlight } from "@/components/ui/card-spotlight";
// import {CardContainer} from "@/components/ui/3d-card";
// import {BackgroundBeamsWithCollision} from "@/components/ui/background-beams-with-collision";
// import { ArrowUp, MessageCircle, Plus } from "lucide-react";
// import { db } from "@/server/db";
// import { votes, feedbacks, comments } from "@/server/db/schema";
// import { count, desc, eq } from "drizzle-orm";
// // import { useUser } from "@clerk/nextjs"
// // import { useState, useEffect } from "react";
//
// const statusConfig = {
//     PLANNED: { color: "bg-purple-100 text-purple-800", label: "Planned" },
//     IN_PROGRESS: { color: "bg-blue-100 text-blue-800", label: "In Progress" },
//     COMPLETED: { color: "bg-green-100 text-green-800", label: "Completed" },
// };
//
// export default async function Home() {
//     const feedbacksData = await db
//         .select({
//             id: feedbacks.id,
//             title: feedbacks.title,
//             description: feedbacks.description,
//             status: feedbacks.status,
//             // votesCount: feedbacks.votesCount,
//             votesCount: count(votes.id),
//             commentsCount: count(comments.id),
//         })
//         .from(feedbacks)
//         .leftJoin(comments, eq(comments.feedbackId, feedbacks.id))
//         .leftJoin(votes, eq(votes.feedbackId, feedbacks.id))
//         .groupBy(feedbacks.id)
//         .orderBy(desc(feedbacks.votesCount));
//
//     // console.log('count', feedbacksData.votesCount);
//
//     return (
//             <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
//                 {/*<BackgroundBeamsWithCollision>*/}
//                 <div className="container mx-auto px-4 py-12 max-w-6xl">
//
//                     <div className="text-center mb-12">
//                         <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">Feedback Board</h1>
//                         <p className="text-xl text-gray-600 dark:text-gray-400">Help us build what you need</p>
//                     </div>
//
//                     <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
//                         {feedbacksData.length === 0 ? (
//                             <p className="text-center text-gray-500 col-span-full">No feedback yet. Be the first!</p>
//                         ) : (
//                             feedbacksData.map((f) => (
//                                 <CometCard key={f.id}
//                                     // <Card key={f.id}
//                                     // <CardContainer key={f.id}
//                                     // <CardSpotlight key={f.id}
//                                     // className="hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-0 shadow-lg"
//                                 >
//                                     <div className="p-6">
//                                         <div className="flex justify-between items-start mb-4">
//                                             <Badge variant="secondary" className={statusConfig[f.status as keyof typeof statusConfig].color}>
//                                                 {statusConfig[f.status as keyof typeof statusConfig].label}
//                                             </Badge>
//                                             <div className="flex items-center gap-1 text-sm text-gray-500">
//                                                 <MessageCircle className="w-4 h-4" />
//                                                 {f.commentsCount}
//                                             </div>
//                                         </div>
//
//                                         <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">{f.title}</h3>
//                                         <p className="text-gray-600 dark:text-gray-400 mb-6 line-clamp-3">{f.description}</p>
//
//                                         <div className="flex items-center justify-between">
//                                             <Button variant="outline" size="lg" className="font-bold text-lg">
//                                                 <ArrowUp className="w-5 h-5 mr-2" />
//                                                 {f.votesCount}
//                                             </Button>
//                                             {/*<Button variant="ghost" size="sm">View →</Button>*/}
//                                             <Link href={`/feedback/${f.id}`}>
//                                                 <Button variant="ghost" size="sm">View →</Button>
//                                             </Link>
//                                         </div>
//                                     </div>
//                                 </CometCard>
//                             ))
//                         )}
//                     </div>
//
//                     <div className="fixed bottom-8 right-8">
//                         <Link href="/new">
//                             <Button size="lg" className="rounded-full shadow-2xl h-16 w-16 bg-primary hover:bg-primary/90">
//                                 <Plus className="w-8 h-8" />
//                             </Button>
//                         </Link>
//                     </div>
//
//                 </div>
//                 {/*</BackgroundBeamsWithCollision>*/}
//             </div>
//     );
// }



// app/page.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { db } from "@/server/db";
import { votes, feedbacks, comments } from "@/server/db/schema";
import { count, desc, eq } from "drizzle-orm";
import FeedbackCard from "./components/FeedbackCard";
// import VortexWrapper from "@/app/components/VortexWrapper";

export default async function Home() {
    const feedbacksData = await db
        .select({
            id: feedbacks.id,
            title: feedbacks.title,
            description: feedbacks.description,
            status: feedbacks.status,
            votesCount: count(votes.id),
            commentsCount: count(comments.id),
        })
        .from(feedbacks)
        .leftJoin(comments, eq(comments.feedbackId, feedbacks.id))
        .leftJoin(votes, eq(votes.feedbackId, feedbacks.id))
        .groupBy(feedbacks.id)
        .orderBy(desc(count(votes.id))); // ← сортировка по реальным голосам

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
            {/*<VortexWrapper className="min-h-screen">*/}
            <div className="min-h-screen container mx-auto px-4 py-12 max-w-6xl">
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
                        feedbacksData.map((f) => (
                            // <FeedbackCard key={f.id} feedback={f} /> // ← используем клиентский компонент
                            <FeedbackCard
                                key={f.id}
                                feedback={{
                                    ...f,
                                    status: f.status || ''  // Преобразуем null в пустую строку
                                }}
                            />
                        ))
                    )}
                </div>

                <div className="fixed bottom-8 right-8">
                    <Link href="/new">
                        <Button
                            size="lg"
                            className="rounded-full shadow-2xl h-16 w-16 bg-primary hover:bg-primary/90"
                        >
                            <Plus className="w-8 h-8" />
                        </Button>
                    </Link>
                </div>
            </div>
            {/*</VortexWrapper>*/}
        </div>
    );
}
