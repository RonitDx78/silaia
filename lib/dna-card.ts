import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { Customer } from "./api";

const INDIGO = "#4f46e5";
const INDIGO_LIGHT = "#eef2ff";
const GRAY = "#6b7280";
const DARK = "#111827";
const WHITE = "#ffffff";

function hex(h: string): [number, number, number] {
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  return [r, g, b];
}

function setFill(doc: jsPDF, color: string) {
  doc.setFillColor(...hex(color));
}

function setTextColor(doc: jsPDF, color: string) {
  doc.setTextColor(...hex(color));
}

function setDrawColor(doc: jsPDF, color: string) {
  doc.setDrawColor(...hex(color));
}

export async function generateDNACard(customer: Customer, baseUrl: string): Promise<void> {
  // A5 portrait: 148mm × 210mm
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5" });
  const W = 148;

  // ── Header strip ──────────────────────────────────────────────
  setFill(doc, INDIGO);
  doc.rect(0, 0, W, 32, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  setTextColor(doc, WHITE);
  doc.text("Silaia", 10, 15);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  setTextColor(doc, "#a5b4fc");
  doc.text("Every stitch. Tracked.", 10, 21);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  setTextColor(doc, "#c7d2fe");
  doc.text("MEASUREMENT DNA CARD", W - 10, 15, { align: "right" });

  const cardId = `MC-${customer.id}`;
  const issued = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(`${cardId}  ·  ${issued}`, W - 10, 21, { align: "right" });

  // ── Customer info block ───────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  setTextColor(doc, DARK);
  doc.text(customer.name, 10, 42);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  setTextColor(doc, GRAY);
  doc.text(`Phone: ${customer.phone}`, 10, 49);

  if (customer.notes) {
    doc.setFontSize(8);
    const noteLines = doc.splitTextToSize(`Note: ${customer.notes}`, 90);
    doc.text(noteLines, 10, 55);
  }

  // ── QR code ──────────────────────────────────────────────────
  const trackUrl = `${baseUrl}/track/${customer.id}`;
  const qrDataUrl = await QRCode.toDataURL(trackUrl, { width: 256, margin: 1 });

  const qrSize = 32;
  const qrX = W - qrSize - 10;
  const qrY = 36;

  setDrawColor(doc, INDIGO_LIGHT);
  setFill(doc, INDIGO_LIGHT);
  doc.roundedRect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 8, 2, 2, "FD");

  doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize);
  doc.setFontSize(6.5);
  setTextColor(doc, GRAY);
  doc.text("Scan to track", qrX + qrSize / 2, qrY + qrSize + 4, { align: "center" });

  // ── Measurements section ──────────────────────────────────────
  const measY = 72;
  setFill(doc, INDIGO);
  doc.rect(0, measY, W, 7, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  setTextColor(doc, WHITE);
  doc.text("BODY MEASUREMENTS  (inches)", 10, measY + 4.8);

  const entries = Object.entries(customer.measurements);

  if (entries.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    setTextColor(doc, GRAY);
    doc.text("No measurements recorded yet.", 10, measY + 15);
  } else {
    const cols = 3;
    const colW = (W - 20) / cols;
    const rowH = 14;
    const startY = measY + 10;

    entries.forEach(([key, value], i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 10 + col * colW;
      const y = startY + row * rowH;

      setFill(doc, INDIGO_LIGHT);
      setDrawColor(doc, "#c7d2fe");
      doc.roundedRect(x, y, colW - 2, rowH - 2, 2, 2, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      setTextColor(doc, GRAY);
      doc.text(key.charAt(0).toUpperCase() + key.slice(1), x + (colW - 2) / 2, y + 4.5, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      setTextColor(doc, INDIGO);
      doc.text(`${value}"`, x + (colW - 2) / 2, y + 9.5, { align: "center" });
    });
  }

  // ── Footer ────────────────────────────────────────────────────
  const footerY = 200;
  setDrawColor(doc, "#e5e7eb");
  doc.line(10, footerY, W - 10, footerY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  setTextColor(doc, GRAY);
  doc.text("This card contains your measurements on file at this shop.", 10, footerY + 4);
  doc.text("Present to any Silaia-partnered tailor for a perfect fit.", 10, footerY + 8);

  doc.setFont("helvetica", "bold");
  setTextColor(doc, INDIGO);
  doc.text("silaia.app", W - 10, footerY + 6, { align: "right" });

  doc.save(`silaia-dna-card-${customer.name.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}
