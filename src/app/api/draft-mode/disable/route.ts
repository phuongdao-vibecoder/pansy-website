import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

/** Leaves Draft Mode (Studio's Presentation tool, or the "Thoát xem bản nháp" link). */
export async function GET(request: Request) {
  (await draftMode()).disable();
  const to = new URL(request.url).searchParams.get("redirect") ?? "/";
  redirect(to.startsWith("/") && !to.startsWith("//") ? to : "/");
}
