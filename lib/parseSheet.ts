import * as XLSX from "xlsx";

export type ParsedRow = {
  platform: "FACEBOOK" | "INSTAGRAM" | "GBP";
  content: string;
  imageUrl: string | null;
  scheduledFor: Date;
};

export type ParseError = { row: number; message: string };

const VALID_PLATFORMS = ["FACEBOOK", "INSTAGRAM", "GBP"];

// Expected columns (case-insensitive, order doesn't matter):
// Platform | Content | ImageURL | ScheduledFor
export function parseSheet(buffer: Buffer): { rows: ParsedRow[]; errors: ParseError[] } {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const rows: ParsedRow[] = [];
  const errors: ParseError[] = [];

  raw.forEach((r, i) => {
    const rowNum = i + 2; // account for header row, 1-indexed
    const normalized: Record<string, unknown> = {};
    for (const key of Object.keys(r)) {
      normalized[key.trim().toLowerCase()] = r[key];
    }

    const platformRaw = String(normalized["platform"] ?? "").trim().toUpperCase();
    const content = String(normalized["content"] ?? "").trim();
    const imageUrl = String(normalized["imageurl"] ?? "").trim();
    const scheduledForRaw = normalized["scheduledfor"];

    if (!platformRaw && !content) return; // skip fully blank rows

    if (!VALID_PLATFORMS.includes(platformRaw)) {
      errors.push({ row: rowNum, message: `Invalid platform "${platformRaw}". Must be FACEBOOK, INSTAGRAM, or GBP.` });
      return;
    }
    if (!content) {
      errors.push({ row: rowNum, message: "Content is empty." });
      return;
    }
    if (platformRaw === "INSTAGRAM" && !imageUrl) {
      errors.push({ row: rowNum, message: "Instagram posts require an ImageURL." });
      return;
    }

    let scheduledFor: Date;
    if (scheduledForRaw instanceof Date) {
      scheduledFor = scheduledForRaw;
    } else {
      scheduledFor = new Date(String(scheduledForRaw));
    }
    if (isNaN(scheduledFor.getTime())) {
      errors.push({ row: rowNum, message: `Invalid ScheduledFor date: "${scheduledForRaw}".` });
      return;
    }

    rows.push({
      platform: platformRaw as ParsedRow["platform"],
      content,
      imageUrl: imageUrl || null,
      scheduledFor,
    });
  });

  return { rows, errors };
}
