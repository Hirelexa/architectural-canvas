import groupArchitectsImg from "@/assets/blog/group-architects.jpg";
import southOfFranceImg from "@/assets/blog/south-of-france.jpg";
import chinaRealImg from "@/assets/blog/china-real-architecture.jpg";
import chinaTimeImg from "@/assets/blog/china-best-time.jpg";
import alvarAaltoImg from "@/assets/blog/alvar-aalto.jpg";
import berlinImg from "@/assets/blog/berlin.jpg";

export const LOCAL_BLOG_IMAGES: Record<string, string> = {
  "group-architects.jpg": groupArchitectsImg,
  "group-architects": groupArchitectsImg,
  "south-of-france.jpg": southOfFranceImg,
  "south-of-france": southOfFranceImg,
  "china-real-architecture.jpg": chinaRealImg,
  "china-real-architecture": chinaRealImg,
  "china-best-time.jpg": chinaTimeImg,
  "china-best-time": chinaTimeImg,
  "alvar-aalto.jpg": alvarAaltoImg,
  "alvar-aalto": alvarAaltoImg,
  "berlin.jpg": berlinImg,
  "berlin": berlinImg,
};

export const BLOG_FALLBACK_IMAGES = [
  groupArchitectsImg,
  southOfFranceImg,
  chinaRealImg,
  chinaTimeImg,
  alvarAaltoImg,
  berlinImg,
];

/**
 * Resolves any incoming blog image URL, asset path, or relative identifier to a
 * fully bundled Vite image asset or verified URL.
 * Handles paths like:
 * - "/src/assets/blog/group-architects.jpg"
 * - "/blog/group-architects.jpg"
 * - "group-architects.jpg"
 * - "https://..."
 */
export function resolveBlogImage(src?: string | null, fallbackIndex = 0): string {
  const fallback = BLOG_FALLBACK_IMAGES[Math.abs(fallbackIndex) % BLOG_FALLBACK_IMAGES.length];
  if (!src || typeof src !== "string" || !src.trim()) {
    return fallback;
  }

  const clean = src.trim();

  // If full external URL, return as-is unless it refers to a local /src/ path
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    if (!clean.includes("/src/assets/blog/")) {
      return clean;
    }
  }

  // Check matching filenames in bundled assets
  for (const [key, bundledAsset] of Object.entries(LOCAL_BLOG_IMAGES)) {
    if (clean.includes(key)) {
      return bundledAsset;
    }
  }

  // Check if it starts with /blog/ or /assets/
  const filename = clean.split("/").pop();
  if (filename && LOCAL_BLOG_IMAGES[filename]) {
    return LOCAL_BLOG_IMAGES[filename];
  }

  return fallback;
}
