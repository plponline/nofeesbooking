import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

/**
 * Called internally whenever admin publishes/edits/unpublishes a LocationPage,
 * or edits Category default data (which cascades to every page under it).
 * Body: { urlPath: string } or { urlPaths: string[] }
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret");
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const paths: string[] = body.urlPaths || (body.urlPath ? [body.urlPath] : []);

  if (paths.length === 0) {
    return NextResponse.json({ error: "No urlPath provided" }, { status: 400 });
  }

  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({ revalidated: true, paths });
}
