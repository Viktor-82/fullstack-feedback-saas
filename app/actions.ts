'use server'

import { auth } from '@clerk/nextjs/server'
import { db } from "@/server/db"
import { eq, and } from 'drizzle-orm'
import { clerkClient } from '@clerk/nextjs/server'
import { userMessages, feedbacks, votes, comments, users,
    // accounts, sessions, verificationTokens
} from '@/server/db/schema'

export async function syncClerkUser() {
    // const { userId, user } = await auth()
    const { userId} = await auth()

    if (!userId) throw new Error('User not authenticated')

    // const user = await clerkClient.users.getUser(userId)
    const client = await clerkClient()
    const user = await client.users.getUser(userId)

    // Проверяем есть ли пользователь в нашей БД
    const existingUser = await db.select().from(users).where(eq(users.id, userId))

    // Если нет - создаём из данных Clerk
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

// export async function createAccount(formData: FormData) {
//     const { isAuthenticated, userId } = await auth()
//     if (!isAuthenticated) throw new Error('User not found')
//     const type = formData.get('type') as string
//     const provider = formData.get('provider') as string
//     const providerAccountId = formData.get('providerAccountId') as string
//     await db.insert(accounts).values({ userId, type, provider, providerAccountId })
// }

// export async function deleteAccount(accountId: string) {
//     const { isAuthenticated } = await auth()
//     if (!isAuthenticated) throw new Error('User not found')
//     await db.delete(accounts).where(eq(accounts.id, accountId))
// }

// export async function createSession(formData: FormData) {
//     const { isAuthenticated, userId } = await auth()
//     if (!isAuthenticated) throw new Error('User not found')
//     const sessionToken = formData.get('sessionToken') as string
//     const expires = formData.get('expires') as string
//     await db.insert(sessions).values({ userId, sessionToken, expires: new Date(expires) })
// }

// export async function deleteSession(sessionId: string) {
//     const { isAuthenticated } = await auth()
//     if (!isAuthenticated) throw new Error('User not found')
//     await db.delete(sessions).where(eq(sessions.id, sessionId))
// }

// export async function createVerificationToken(formData: FormData) {
//     const { isAuthenticated } = await auth()
//     if (!isAuthenticated) throw new Error('User not found')
//     const identifier = formData.get('identifier') as string
//     const token = formData.get('token') as string
//     const expires = formData.get('expires') as string
//     await db.insert(verificationTokens).values({ identifier, token, expires: new Date(expires) })
// }
//
// export async function deleteVerificationToken(token: string) {
//     const { isAuthenticated } = await auth()
//     if (!isAuthenticated) throw new Error('User not found')
//     await db.delete(verificationTokens).where(eq(verificationTokens.token, token))
// }
