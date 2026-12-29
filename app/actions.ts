'use server'

import { auth, clerkClient } from '@clerk/nextjs/server'
import { db } from '@/server/db'
import { eq } from 'drizzle-orm'
import {
    userMessages,
    feedbacks,
    comments,
    users,
} from '@/server/db/schema'

export async function syncClerkUser() {
    const { userId } = await auth()

    if (!userId) {
        throw new Error('User not authenticated')
    }

    const client = await clerkClient()
    const user = await client.users.getUser(userId)

    await db.insert(users).values({
        id: userId,
        name: user.fullName || user.username || 'Unknown',
        email: user.primaryEmailAddress?.emailAddress,
        image: user.imageUrl,
    }).onConflictDoNothing({
        target: users.id,
    })

    return userId
}

export async function createUserMessage(formData: FormData) {
    const { userId } = await auth()

    if (!userId) {
        throw new Error('User not authenticated')
    }

    const message = formData.get('message')

    if (typeof message !== 'string' || !message.trim()) {
        throw new Error('Message is required')
    }

    await db.insert(userMessages).values({
        user_id: userId,
        message: message.trim(),
    })
}

export async function deleteUserMessage() {
    const { userId } = await auth()

    if (!userId) {
        throw new Error('User not authenticated')
    }

    await db.delete(userMessages)
        .where(eq(userMessages.user_id, userId))
}

export async function createFeedback(formData: FormData) {
    const userId = await syncClerkUser()

    const title = formData.get('title')
    const description = formData.get('description')
    const category = formData.get('category')

    if (
        typeof title !== 'string' ||
        !title.trim() ||
        typeof description !== 'string' ||
        !description.trim()
    ) {
        throw new Error('Title and description are required')
    }

    await db.insert(feedbacks).values({
        title: title.trim(),
        description: description.trim(),
        category: typeof category === 'string'
            ? category.trim()
            : null,
        authorId: userId,
    })
}

export async function createComment(
    formData: FormData,
    feedbackId: string
) {
    const userId = await syncClerkUser()
    const content = formData.get('content')

    if (typeof content !== 'string' || !content.trim()) {
        throw new Error('Comment content is required')
    }

    await db.insert(comments).values({
        content: content.trim(),
        feedbackId,
        authorId: userId,
    })
}

export async function createUser(formData: FormData) {
    const { userId } = await auth()

    if (!userId) {
        throw new Error('User not authenticated')
    }

    const name = formData.get('name')
    const email = formData.get('email')

    if (typeof name !== 'string' || typeof email !== 'string') {
        throw new Error('Invalid user data')
    }

    await db.insert(users).values({
        id: userId,
        name: name.trim(),
        email: email.trim(),
    }).onConflictDoNothing({
        target: users.id,
    })
}

export async function deleteUser() {
    const { userId } = await auth()

    if (!userId) {
        throw new Error('User not authenticated')
    }

    await db.delete(users)
        .where(eq(users.id, userId))
}
