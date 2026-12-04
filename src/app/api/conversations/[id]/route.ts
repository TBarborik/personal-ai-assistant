import { getSession } from "@/lib/auth/session";
import { getConversation } from "@/lib/db/conversations";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const conversation = await getConversation(id, session.user.id);

  if (!conversation) {
    return Response.json({ error: "Konverzace neexistuje." }, { status: 404 });
  }

  return Response.json(conversation);
}
