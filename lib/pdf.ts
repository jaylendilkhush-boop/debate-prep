import PDFDocument from "pdfkit";
import type { Card, DebateCase } from "./types";
import { segmentBody } from "./highlight";
import { citeFull } from "./format";

function render(build: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 54, size: "LETTER" });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    build(doc);
    doc.end();
  });
}

function cardBlock(doc: PDFKit.PDFDocument, card: Card) {
  doc.moveDown(0.4);
  doc.font("Helvetica-Bold").fontSize(11).fillColor("#15110c").text(card.tag);
  doc
    .font("Helvetica-Oblique")
    .fontSize(8.5)
    .fillColor("#5a5043")
    .text(citeFull(card));
  doc.moveDown(0.2);

  const segs = segmentBody(card.body, card.highlights);
  doc.fontSize(9.5).fillColor("#2a251d");
  segs.forEach((seg, i) => {
    const last = i === segs.length - 1;
    doc.font(seg.hot ? "Helvetica-Bold" : "Helvetica").text(seg.text, {
      continued: !last,
      underline: seg.hot,
    });
  });
  doc.moveDown(0.3);
}

function bulletList(doc: PDFKit.PDFDocument, items: string[]) {
  doc.font("Helvetica").fontSize(10).fillColor("#2a251d");
  for (const t of items) {
    doc.text(`•  ${t}`, { indent: 8 });
    doc.moveDown(0.1);
  }
}

function sectionHeading(doc: PDFKit.PDFDocument, text: string) {
  doc.moveDown(0.5);
  doc.font("Helvetica-Bold").fontSize(13).fillColor("#15110c").text(text);
  doc.moveDown(0.2);
}

export function buildCardsPdf(cards: Card[], title: string): Promise<Buffer> {
  return render((doc) => {
    doc.font("Helvetica-Bold").fontSize(16).fillColor("#15110c").text(title, {
      align: "center",
    });
    doc.moveDown(0.5);
    for (const c of cards) cardBlock(doc, c);
  });
}

export function buildCasePdf(c: DebateCase): Promise<Buffer> {
  return render((doc) => {
    doc
      .font("Helvetica-Bold")
      .fontSize(18)
      .fillColor("#15110c")
      .text(`${c.side} Case`, { align: "center" });
    doc
      .font("Helvetica-Oblique")
      .fontSize(11)
      .fillColor("#5a5043")
      .text(c.topic, { align: "center" });

    sectionHeading(doc, "Framework");
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#15110c");
    doc.text("Value: ", { continued: true });
    doc.font("Helvetica").text(c.value);
    if (c.valueJustification) {
      doc.font("Helvetica").fontSize(9.5).fillColor("#2a251d").text(c.valueJustification);
    }
    doc.font("Helvetica-Bold").fontSize(11).fillColor("#15110c");
    doc.text("Criterion: ", { continued: true });
    doc.font("Helvetica").text(c.criterion);
    if (c.criterionJustification) {
      doc.font("Helvetica").fontSize(9.5).fillColor("#2a251d").text(c.criterionJustification);
    }

    if (c.observations && c.observations.length) {
      sectionHeading(doc, "Observations");
      bulletList(doc, c.observations);
    }

    for (const con of c.contentions) {
      sectionHeading(doc, `Contention ${con.number}: ${con.title}`);
      if (con.thesis) {
        doc.font("Helvetica").fontSize(10.5).fillColor("#2a251d").text(con.thesis);
        doc.moveDown(0.2);
      }
      if (con.analytics.length) bulletList(doc, con.analytics);
      for (const card of con.cards) cardBlock(doc, card);
    }

    if (c.underview && c.underview.length) {
      sectionHeading(doc, "Underview");
      bulletList(doc, c.underview);
    }
  });
}
