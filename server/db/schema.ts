import {
    pgTable,
    text,
    timestamp,
    integer,
    unique,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: text('id').primaryKey(),
    name: text('name'),
    email: text('email').unique(),
    emailVerified: timestamp('email_verified'),
    image: text('image'),
    createdAt: timestamp('created_at').defaultNow(),
});

export const accounts = pgTable('accounts', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
});

export const sessions = pgTable('sessions', {
    id: text('id').primaryKey(),
    sessionToken: text('session_token').unique().notNull(),
    userId: text('user_id').notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    expires: timestamp('expires').notNull(),
});

export const verificationTokens = pgTable('verification_tokens', {
    identifier: text('identifier').notNull(),
    token: text('token').primaryKey(),
    expires: timestamp('expires').notNull(),
});

export const feedbacks = pgTable('feedbacks', {
    id: text('id').primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    title: text('title').notNull(),
    description: text('description').notNull(),
    status: text('status').default('PLANNED'),
    category: text('category'),
    votesCount: integer('votes_count').default(0),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
    authorId: text('author_id').default('demo-user-id')
        .references(() => users.id, { onDelete: 'cascade' }),
});

export const votes = pgTable('votes', {
    id: text('id').primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    feedbackId: text('feedback_id').notNull()
        .references(() => feedbacks.id, { onDelete: 'cascade' }),
    userId: text('user_id').notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
    unique('votes_feedback_user_unique')
        .on(table.feedbackId, table.userId),
]);

export const comments = pgTable('comments', {
    id: text('id').primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    feedbackId: text('feedback_id').notNull()
        .references(() => feedbacks.id, { onDelete: 'cascade' }),
    authorId: text('author_id').notNull()
        .references(() => users.id, { onDelete: 'cascade' }),
});

export const userMessages = pgTable('user_messages', {
    user_id: text('user_id').primaryKey().notNull(),
    create_ts: timestamp('create_ts').defaultNow().notNull(),
    message: text('message').notNull(),
});
