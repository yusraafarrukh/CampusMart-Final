import { parseUploadResponse } from "./api-errors";
import { isAllowedProductImageUrl } from "./validation";

type ImageDraft = { url: string; alt: string; position: number };

export async function uploadSelection(input: Pick<HTMLInputElement, "files" | "value">, count: number) {
  const files = Array.from(input.files ?? []);
  input.value = "";
  const uploaded: ImageDraft[] = [];
  if (count + files.length > 5) {
    return { uploaded, error: "You can upload a maximum of 5 images per product." };
  }

  const failures: string[] = [];
  for (const file of files) {
    if (file.size > 2 * 1024 * 1024) {
      failures.push(file.name + " exceeds 2 MB.");
      continue;
    }
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const result = parseUploadResponse(res.status, await res.text());
      if (!result.ok || !result.url || !isAllowedProductImageUrl(result.url)) {
        failures.push(file.name + ": " + (result.error || "Invalid upload response."));
        continue;
      }
      uploaded.push({
        url: result.url,
        alt: file.name.replace(/\.[^.]+$/, ""),
        position: count + uploaded.length,
      });
    } catch {
      failures.push(file.name + ": Upload interrupted. Please retry.");
    }
  }
  return { uploaded, error: failures.join(" ") || null };
}
