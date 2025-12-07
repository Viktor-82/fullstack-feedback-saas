// // import { protectedProcedure, publicProcedure, router } from '../trpc'
// // import prisma from '@/lib/prisma'
// // import { z } from 'zod'
// //
// // const postSchema = z.object({
// //   title: z.string(),
// //   content: z.string(),
// //   authorId: z.string(),
// // })
// //
// // export const postRouter = router({
// //   getPost: publicProcedure.input(z.object({ id: z.string() })).query(async ({ input }) => {
// //     return await prisma.post.findUnique({
// //       where: { id: parseInt(input.id) },
// //     })
// //   }),
// //   getPosts: publicProcedure.query(async () => {
// //     return await prisma.post.findMany()
// //   }),
// //   // Protected procedure that requires a user to be signed in
// //   createPosts: protectedProcedure.input(postSchema).mutation(async ({ input }) => {
// //     return await prisma.post.create({
// //       data: {
// //         title: input.title,
// //         content: input.content,
// //         authorId: input.authorId,
// //       },
// //     })
// //   }),
// // })
// //
// // export type PostRouter = typeof postRouter
//
// export const postRouter = {}


import { protectedProcedure, publicProcedure, router } from '../trpc'
import { z } from 'zod'

const postSchema = z.object({
    title: z.string(),
    content: z.string(),
    authorId: z.string(),
})

export const postRouter = router({
    getPost: publicProcedure.input(z.object({ id: z.string() })).query(async ({ input }) => {
        // ЗАГЛУШКА - замени на свой drizzle запрос
        return {
            id: parseInt(input.id),
            title: 'Post Title',
            content: 'Post content here',
            authorId: '1',
            createdAt: new Date(),
            updatedAt: new Date()
        }
    }),

    getPosts: publicProcedure.query(async () => {
        // ЗАГЛУШКА - замени на свой drizzle запрос
        return [
            {
                id: 1,
                title: 'First Post',
                content: 'Content of first post',
                authorId: '1',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 2,
                title: 'Second Post',
                content: 'Content of second post',
                authorId: '1',
                createdAt: new Date(),
                updatedAt: new Date()
            },
        ]
    }),

    createPosts: protectedProcedure.input(postSchema).mutation(async ({ input }) => {
        // ЗАГЛУШКА - замени на свой drizzle запрос
        return {
            id: 3,
            ...input,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    }),
})

export type PostRouter = typeof postRouter
