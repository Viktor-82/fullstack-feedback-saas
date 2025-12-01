'use client';

// import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {ButtonMov} from "@/components/ui/moving-border";
// import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { createFeedback } from "../actions";
import { useState } from 'react';

export default function NewFeedback() {
    const { isSignedIn, user } = useUser();
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('PLANNED');
    const [category, setCategory] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isSignedIn) {
        router.push('/sign-in');
        return null;
    }

    // const handleSubmit = async (e: React.FormEvent) => {
    //     e.preventDefault();
    //     await fetch('/api/feedback', {
    //         method: 'POST',
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({ title, description, status, category }),
    //     });
    //     router.push('/');
    // };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        console.log('FORM DATA:', { title, description, status, category });
        setIsLoading(true);

        try {
            const response = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description, status, category }),
            });

            const result = await response.json();
            console.log('API RESPONSE:', result);

            if (!response.ok) throw new Error(result.error || 'Failed');
            router.push('/');
        } catch (error) {
            console.error('Error:', error);
            alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>

                <Card className="border-0 shadow-2xl">
                    <CardHeader className="text-center pb-8">
                        {/*<CardTitle className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent pb-3">*/}
                        <CardTitle className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent pb-3">
                            Suggest a new feature
                        </CardTitle>
                        <CardDescription className="text-lg mt-3">
                            Help us build what you need
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-2">
                                <Label htmlFor="title" className="text-lg">Title</Label>
                                <Input
                                    id="title"
                                    placeholder="Make it short and clear..."
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    className="h-14 text-lg"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-lg">Description</Label>
                                {/*<Textarea*/}
                                <Input
                                    id="description"
                                    placeholder="Explain why this would be useful..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                    rows={6}
                                    // className="text-lg resize-none"
                                    className="h-14 text-lg"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-lg">Status</Label>
                                    <Select value={status} onValueChange={setStatus}>
                                        <SelectTrigger className="h-14 text-lg">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="PLANNED">Planned</SelectItem>
                                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                            <SelectItem value="COMPLETED">Completed</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="category" className="text-lg">Category (optional)</Label>
                                    <Input
                                        id="category"
                                        placeholder="e.g. Mobile, UI, Performance..."
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="h-14 text-lg"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-center">
                                <ButtonMov
                                    type="submit"
                                    size="lg"
                                    disabled={isLoading}
                                    // className="w-full h-16 text-xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg"
                                    className="w-full h-16 text-xl font-semibold bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-600 hover:to-pink-600 shadow-lg"
                                >
                                    {/*Submit Feedback*/}
                                    {isLoading ? "Отправляем..." : "Submit Feedback"}
                                </ButtonMov>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
