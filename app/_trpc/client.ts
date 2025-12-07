// 'use client'
//
// import { createTRPCReact } from '@trpc/react-query'
//
// export const trpc = createTRPCReact()

// 'use client'
//
// import { createTRPCReact } from '@trpc/react-query'
//
// // УБЕРИ ВСЁ, ДАЖЕ ПУСТЫЕ {}
// export const trpc = createTRPCReact()
'use client'

import { createTRPCReact } from '@trpc/react-query'

import type { PostRouter } from '@/app/server/routers/posts'

export const trpc = createTRPCReact<PostRouter>({})
