import { prisma } from "@/lib/prisma";

export async function GET() {
  const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" } });
  return Response.json(posts);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { title, content } = body ?? {};

  if (!title || typeof title !== "string") {
    return new Response(JSON.stringify({ error: "Title is required" }), {
      status: 400
    });
  }

  const created = await prisma.post.create({
    data: {
      title,
      content: content ?? null
    }
  });

  return new Response(JSON.stringify(created), { status: 201 });
}
