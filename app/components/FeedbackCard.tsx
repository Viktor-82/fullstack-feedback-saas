'use client';

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CometCard } from "@/components/ui/comet-card";
import { ArrowUp, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useVote } from "@/hooks/useVote";
import { useQuery } from '@tanstack/react-query';

const statusConfig = {
    PLANNED: { color: "bg-purple-100 text-purple-800", label: "Planned" },
    IN_PROGRESS: { color: "bg-blue-100 text-blue-800", label: "In Progress" },
    COMPLETED: { color: "bg-green-100 text-green-800", label: "Completed" },
};

interface FeedbackCardProps {
    feedback: {
        id: string;
        title: string;
        description: string;
        // status: keyof typeof statusConfig;
        status: string;
        votesCount: number;
        commentsCount: number;
    };
}

export default function FeedbackCard({ feedback }: FeedbackCardProps) {
    const statusKey = feedback.status as keyof typeof statusConfig;
    const statusInfo = statusConfig[statusKey] || statusConfig.PLANNED;

    const { handleVote, isVoting } = useVote(feedback.id);

    // Получаем обновленные данные для этой карточки
    const { data: updatedFeedback } = useQuery({
        queryKey: ['feedback', feedback.id],
        queryFn: () => fetch(`/api/feedback/${feedback.id}`).then(res => res.json()),
        initialData: feedback, // Начальные данные из props
        // enabled: false, // Не загружать автоматически, только при инвалидации
    });

    // Используем обновленные данные если есть, иначе начальные
    const displayFeedback = updatedFeedback || feedback;

    return (
        <CometCard>
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    {/*<Badge*/}
                    {/*    variant="secondary"*/}
                    {/*    className={statusConfig[feedback.status].color}*/}
                    {/*>*/}
                    {/*    {statusConfig[feedback.status].label}*/}
                    {/*</Badge>*/}
                    <Badge
                        variant="secondary"
                        className={statusConfig[feedback.status as keyof typeof statusConfig].color}
                    >
                        {statusConfig[feedback.status as keyof typeof statusConfig].label}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                        <MessageCircle className="w-4 h-4" />
                        {/*{displayFeedback.commentsCount}*/}
                        {displayFeedback.comments?.length || 0}
                    </div>
                </div>

                <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                    {feedback.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 line-clamp-3">
                    {/*{feedback.description}*/}
                    {displayFeedback.description}
                </p>

                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        size="lg"
                        className="font-bold text-lg"
                        onClick={handleVote}
                        disabled={isVoting}
                    >
                        <ArrowUp className="w-5 h-5 mr-2" />
                        {/*{feedback.votesCount}*/}
                        {displayFeedback.votesCount}
                    </Button>
                    <Link href={`/feedback/${feedback.id}`}>
                        <Button variant="ghost" size="sm">View →</Button>
                    </Link>
                </div>
            </div>
        </CometCard>
    );
}
