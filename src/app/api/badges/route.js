import { getBadgeState } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const state = await getBadgeState();

  return Response.json(state, {
    headers: {
      "Cache-Control": "no-store, max-age=0"
    }
  });
}
