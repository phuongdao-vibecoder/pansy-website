import "server-only";
import { createClient, type SanityClient } from "@sanity/client";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./env";

/**
 * Two clients:
 * - published: CDN, no token, only published documents (what visitors see).
 * - preview: no CDN, read token, drafts layered over published (Draft Mode only).
 * The read token stays on the server ("server-only" import above).
 */
let published: SanityClient | null = null;
let preview: SanityClient | null = null;

export function getPublishedClient(): SanityClient {
  if (!isSanityConfigured) throw new Error("Sanity is not configured (NEXT_PUBLIC_SANITY_PROJECT_ID is empty).");
  // SANITY_API_HOST: local testing only (points the client at a stand-in API); unset in production.
  const testHost = process.env.SANITY_API_HOST;
  published ??= createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: !testHost,
    perspective: "published",
    ...(testHost ? { apiHost: testHost, useProjectHostname: false } : {}),
  });
  return published;
}

export function getPreviewClient(): SanityClient {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token) throw new Error("SANITY_API_READ_TOKEN is not set; draft preview needs a Viewer token.");
  preview ??= getPublishedClient().withConfig({ token, useCdn: false, perspective: "drafts" });
  return preview;
}
