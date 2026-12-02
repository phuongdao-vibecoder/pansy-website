import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { safePath } from "@/lib/safePath";

/** Leaves Draft Mode (Studio's Presentation tool, or the "Thoát xem bản nháp" link). */
export async function GET(request: Request) {
  (await draftMode()).disable();
  // Only same-site paths (the "redirect" value comes from the URL, so anyone can set it).
  redirect(safePath(new URL(request.url).searchParams.get("redirect")));
}
