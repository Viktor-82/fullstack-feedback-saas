import { db } from "@/server/db";

async function main() {
    await db.feedback.createMany({
        data: [
            {
                title: "Dark mode",
                description: "Full dark theme support across the app",
                status: "PLANNED",
                votesCount: 156,
            },
            {
                title: "Mobile app",
                description: "Native iOS & Android applications",
                status: "IN_PROGRESS",
                votesCount: 142,
            },
            {
                title: "Public roadmap",
                description: "Show planned features with timelines",
                status: "PLANNED",
                votesCount: 109,
            },
            {
                title: "Export to CSV",
                description: "Download all feedback data",
                status: "PLANNED",
                votesCount: 87,
            },
            {
                title: "Priority voting",
                description: "High / Medium / Low tags",
                status: "COMPLETED",
                votesCount: 74,
            },
        ],
        skipDuplicates: true,
    });

    console.log("5 карточек добавлены без authorId — всё работает");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await db.$disconnect();
    });
