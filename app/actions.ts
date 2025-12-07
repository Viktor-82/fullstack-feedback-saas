'use server'

import { auth } from '@clerk/nextjs/server'
import { db } from "@/server/db"
import { eq, and } from 'drizzle-orm'
import { clerkClient } from '@clerk/nextjs/server'
import { userMessages, feedbacks, votes, comments, users,
} from '@/server/db/schema'

export async function syncClerkUser() {
    const { userId} = await auth()

    if (!userId) throw new Error('User not authenticated')

    const client = await clerkClient()
    const user = await client.users.getUser(userId)

    const existingUser = await db.select().from(users).where(eq(users.id, userId))

    if (existingUser.length === 0) {
        await db.insert(users).values({
            id: userId,
            name: user?.fullName || user?.username || 'Unknown',
            email: user?.emailAddresses[0]?.emailAddress,
            image: user?.imageUrl,
        })
    }

    return userId
}

export async function createUserMessage(formData: FormData) {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    const message = formData.get('message') as string
    await db.insert(userMessages).values({ user_id: userId, message })
}

export async function deleteUserMessage() {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    await db.delete(userMessages).where(eq(userMessages.user_id, userId))
}

export async function createFeedback(formData: FormData) {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const category = formData.get('category') as string
    await db.insert(feedbacks).values({ title, description, category, authorId: userId })
}

export async function deleteFeedback(feedbackId: string) {
    const { isAuthenticated } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    await db.delete(feedbacks).where(eq(feedbacks.id, feedbackId))
}

export async function createVote(feedbackId: string) {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    await db.insert(votes).values({ feedbackId, userId })
}

export async function deleteVote(feedbackId: string) {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    await db.delete(votes).where(and(eq(votes.feedbackId, feedbackId), eq(votes.userId, userId)))
}

export async function createComment(formData: FormData, feedbackId: string) {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    const content = formData.get('content') as string
    await db.insert(comments).values({ content, feedbackId, authorId: userId })
}

export async function deleteComment(commentId: string) {
    const { isAuthenticated } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    await db.delete(comments).where(eq(comments.id, commentId))
}

export async function createUser(formData: FormData) {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    await db.insert(users).values({ id: userId, name, email })
}

export async function deleteUser() {
    const { isAuthenticated, userId } = await auth()
    if (!isAuthenticated) throw new Error('User not found')
    await db.delete(users).where(eq(users.id, userId))
}
