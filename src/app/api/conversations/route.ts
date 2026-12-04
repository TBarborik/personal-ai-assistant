import { getSession } from "@/lib/auth/session";
import { listConversations } from "@/lib/db/conversations";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {

  const session = await getSession();

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const limit = searchParams.has("limit") && typeof searchParams.get("limit") === "string" ? Number.parseInt(searchParams.get("limit") as string) : null;
  const conversations = await listConversations(session.user.id, limit);

  return Response.json(conversations);
}
