import { img } from "@/content/images";
import type { CmsImage, ImageSource } from "./types";

/** Local image key or CMS image → CmsImage (safe in server and client components). */
export function resolveImage(source: ImageSource, alt = ""): CmsImage {
  if (typeof source !== "string") return source;
  const i = img(source);
  return { src: i.src, width: i.width, height: i.height, alt };
}
