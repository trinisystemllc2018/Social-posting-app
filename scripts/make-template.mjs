import * as XLSX from "xlsx";

const data = [
  { Platform: "FACEBOOK", Content: "Printer offline again? Our technicians fix HP, Canon, Epson & Brother printers remotely - free diagnosis. Call 347-953-1531.", ImageURL: "", ScheduledFor: "2026-07-21 09:00" },
  { Platform: "INSTAGRAM", Content: "Slow PC? Download TriniCleaner free and speed it up in 60 seconds. Link in bio. 🧹💻", ImageURL: "https://trinisystem.vercel.app/og-image.png", ScheduledFor: "2026-07-22 12:00" },
  { Platform: "GBP", Content: "Now serving all 50 states 24/7! Free first call, no fix no fee. Printer, PC, and GPS support from real technicians.", ImageURL: "", ScheduledFor: "2026-07-23 10:00" },
];

const ws = XLSX.utils.json_to_sheet(data);
ws["!cols"] = [{ wch: 12 }, { wch: 60 }, { wch: 40 }, { wch: 18 }];
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Posts");
XLSX.writeFile(wb, "public/post-template.xlsx");
console.log("Template written to public/post-template.xlsx");
