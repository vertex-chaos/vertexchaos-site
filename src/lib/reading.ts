/** Rough reading time in minutes from raw markdown (code blocks count at half weight). */
export function readingMinutes(markdown: string): number {
  const code = (markdown.match(/```[\s\S]*?```/g) ?? []).join(" ");
  const prose = markdown.replace(/```[\s\S]*?```/g, " ");
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round((words(prose) + words(code) / 2) / 230));
}

export function formatDate(iso: string, month: "long" | "short" = "long"): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric", month, day: "numeric", timeZone: "UTC",
  });
}
