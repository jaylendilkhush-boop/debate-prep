import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
} from "docx";
import type { Card, DebateCase } from "./types";
import { segmentBody } from "./highlight";
import { citeFull } from "./format";

function heading(text: string, size = 26): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    children: [new TextRun({ text, bold: true, size })],
  });
}

function bullets(items: string[]): Paragraph[] {
  return items.map(
    (t) =>
      new Paragraph({
        bullet: { level: 0 },
        spacing: { after: 40 },
        children: [new TextRun({ text: t, size: 22 })],
      }),
  );
}

function cardParagraphs(card: Card): Paragraph[] {
  const bodyRuns = segmentBody(card.body, card.highlights).map(
    (seg) =>
      new TextRun({
        text: seg.text,
        bold: seg.hot,
        underline: seg.hot ? {} : undefined,
        size: 18,
      }),
  );
  return [
    new Paragraph({
      spacing: { before: 160, after: 20 },
      children: [new TextRun({ text: card.tag, bold: true, size: 22 })],
    }),
    new Paragraph({
      spacing: { after: 20 },
      children: [new TextRun({ text: citeFull(card), italics: true, size: 18 })],
    }),
    new Paragraph({ spacing: { after: 120 }, children: bodyRuns }),
  ];
}

export async function buildCardsDocx(
  cards: Card[],
  title: string,
): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [new TextRun({ text: title, bold: true, size: 30 })],
    }),
  ];
  for (const c of cards) children.push(...cardParagraphs(c));

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(doc);
}

export async function buildCaseDocx(c: DebateCase): Promise<Buffer> {
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({ text: `${c.side} Case`, bold: true, size: 32 }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [new TextRun({ text: c.topic, italics: true, size: 22 })],
    }),
  );

  children.push(heading("Framework"));
  children.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: "Value: ", bold: true, size: 22 }),
        new TextRun({ text: c.value, size: 22 }),
      ],
    }),
  );
  if (c.valueJustification) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: c.valueJustification, size: 20 })],
      }),
    );
  }
  children.push(
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: "Criterion: ", bold: true, size: 22 }),
        new TextRun({ text: c.criterion, size: 22 }),
      ],
    }),
  );
  if (c.criterionJustification) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: c.criterionJustification, size: 20 })],
      }),
    );
  }

  if (c.observations && c.observations.length) {
    children.push(heading("Observations"));
    children.push(...bullets(c.observations));
  }

  for (const con of c.contentions) {
    children.push(heading(`Contention ${con.number}: ${con.title}`));
    if (con.thesis) {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: con.thesis, size: 22 })],
        }),
      );
    }
    if (con.analytics.length) children.push(...bullets(con.analytics));
    for (const card of con.cards) children.push(...cardParagraphs(card));
  }

  if (c.underview && c.underview.length) {
    children.push(heading("Underview"));
    children.push(...bullets(c.underview));
  }

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(doc);
}
