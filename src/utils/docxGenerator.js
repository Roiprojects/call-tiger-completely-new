/**
 * WORD (.DOCX) DOSSIER GENERATOR
 * Strictly aligned with project details-2.docx:
 * - Prints Area, Sub Area (ONLY if non-blank/non-nil), Project Name (ONLY if non-blank/non-nil)
 * - Uses exact 10-type specification columns
 * - Displays Call Tiger hotline +91 97404 02975 (never private broker/owner phones)
 */
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';
import {
  CALL_TIGER_PHONE_DISPLAY,
  getCleanSubArea,
  getCleanProjectName,
  getTemplateHeaderLabel,
  getStrictSpecs
} from './propertyHelpers';

export async function generateDocxDossier({ properties, area, division }) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: 'CALL TIGER — DIRECT & PARTNER NETWORK',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 }
          }),
          new Paragraph({
            text: `Property List — ${area || 'All Bangalore Areas'} (${division || 'All Divisions'})`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 140 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Call / WhatsApp Manjunath T R: ', bold: true }),
              new TextRun(`${CALL_TIGER_PHONE_DISPLAY}  |  Calltiger.com`)
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 360 }
          }),

          ...properties.flatMap((prop, index) => {
            const headerLabel = getTemplateHeaderLabel(prop);
            const subArea = getCleanSubArea(prop);
            const projectName = getCleanProjectName(prop);
            const specs = getStrictSpecs(prop);

            const locationRuns = [
              new TextRun({ text: 'AREA: ', bold: true }),
              new TextRun(prop.area || 'Bangalore')
            ];
            if (subArea) {
              locationRuns.push(new TextRun('   |   '));
              locationRuns.push(new TextRun({ text: 'SUB AREA: ', bold: true }));
              locationRuns.push(new TextRun(subArea));
            }
            if (projectName) {
              locationRuns.push(new TextRun('   |   '));
              locationRuns.push(new TextRun({ text: 'PROJECT NAME: ', bold: true }));
              locationRuns.push(new TextRun(projectName));
            }
            locationRuns.push(new TextRun('   |   '));
            locationRuns.push(new TextRun({ text: `${(prop.mandate || 'Direct').toUpperCase()} LISTING`, bold: true }));
            if (prop.hotCommercial || prop.hotResidential) {
              locationRuns.push(new TextRun('   |   '));
              locationRuns.push(new TextRun({ text: 'HOT PROPERTY', bold: true }));
            }

            return [
              new Paragraph({
                text: `${index + 1}. [${prop.id}] ${headerLabel}`,
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 220, after: 100 }
              }),
              new Paragraph({
                children: locationRuns,
                spacing: { after: 100 }
              }),
              new Paragraph({
                children: specs.flatMap((s, i) => [
                  ...(i > 0 ? [new TextRun('   •   ')] : []),
                  new TextRun({ text: `${s.label}: `, bold: true }),
                  new TextRun(String(s.value))
                ]),
                spacing: { after: 100 }
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: 'Details: ', bold: true }),
                  new TextRun(prop.details || '—')
                ],
                spacing: { after: 120 }
              }),
              ...(prop.googleLocation
                ? [
                    new Paragraph({
                      children: [
                        new TextRun({ text: 'Location Map Pin: ', bold: true }),
                        new TextRun(prop.googleLocation)
                      ],
                      spacing: { after: 140 }
                    })
                  ]
                : []),
              new Paragraph({
                text: '—'.repeat(45),
                spacing: { after: 180 }
              })
            ];
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: `Call Tiger Privacy Policy: Owner and partner agent phone numbers are kept strictly confidential. Contact Manjunath T R at ${CALL_TIGER_PHONE_DISPLAY} to connect with the concerned party.`,
                italics: true,
                size: 18
              })
            ],
            spacing: { before: 320 }
          })
        ]
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Call_Tiger_${(area || 'Bangalore').replace(/[^a-zA-Z0-9]/g, '_')}_Portfolio.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
