export default function AdminPage() {
    return <div>Admin page (temporarily disabled)</div>
}

// import { prisma } from "@/lib/prisma";
// import { auth } from "@clerk/nextjs/server";
// import { Badge } from "@/components/ui/badge";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
//
// export default async function Admin() {
//     const { userId } = auth();
//     if (userId !== "user_твой_id_из_clerk") return <p>Нет доступа</p>; // потом заменишь на норм чек
//
//     const feedbacks = await prisma.feedback.findMany({
//         include: { author: { select: { name: true } } },
//         orderBy: { createdAt: "desc" },
//     });
//
//     async function updateStatus(id: string, status: string) {
//         "use server";
//         await prisma.feedback.update({ where: { id }, data: { status } });
//     }
//
//     return (
//         <div className="container mx-auto p-8">
//             <h1 className="text-3xl font-bold mb-6">Админка</h1>
//             <div className="space-y-4">
//                 {feedbacks.map((f) => (
//                     <div key={f.id} className="flex items-center justify-between p-4 border rounded-lg">
//                         <div>
//                             <p className="font-semibold">{f.title}</p>
//                             <p className="text-sm text-gray-500">от {f.author.name}</p>
//                         </div>
//                         <form action={updateStatus.bind(null, f.id)}>
//                             <Select defaultValue={f.status} name="status">
//                                 <SelectTrigger className="w-48">
//                                     <SelectValue />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                     <SelectItem value="PLANNED">Planned</SelectItem>
//                                     <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
//                                     <SelectItem value="COMPLETED">Completed</SelectItem>
//                                 </SelectContent>
//                             </Select>
//                             <button type="submit" className="hidden">save</button>
//                         </form>
//                     </div>
//                 ))}
//             </div>
//         </div>
//     );
// }
