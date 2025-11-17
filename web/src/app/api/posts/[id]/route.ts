import { prisma } from "@/lib/prisma";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
  const id = Number(params.id);
  if (Number.isNaN(id)) {
    return new Response("Invalid id", { status: 400 });
  }
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) return new Response("Not found", { status: 404 });
  return Response.json(post);
}

export async function PUT(req: Request, { params }: Params) {
  const id = Number(params.id);
  if (Number.isNaN(id)) return new Response("Invalid id", { status: 400 });

  const body = await req.json();

  const data: any = {};
  if (typeof body.title === "string") data.title = body.title;
  if (typeof body.content === "string" || body.content === null)
    data.content = body.content ?? null;
  if (typeof body.published === "boolean") data.published = body.published;

  try {
    const updated = await prisma.post.update({ where: { id }, data });
    return Response.json(updated);
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const id = Number(params.id);
  if (Number.isNaN(id)) return new Response("Invalid id", { status: 400 });

  try {
    await prisma.post.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
