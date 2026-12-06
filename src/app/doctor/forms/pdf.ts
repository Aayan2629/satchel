// Original AcroForm names and rectangles in points from the top left of a 595.2 x 841.92 page.
// The hospital named the second professional address line "undefined".
export const widgets: Record<string, { page: number; x: number; y: number; width: number; height: number }> = {
  "SPECIALTY APPLYING FOR": { page: 1, x: 215.88, y: 149.88, width: 295.32, height: 19.92 },
  "REQUIRED 2": { page: 1, x: 87.48, y: 231.36, width: 422.64, height: 21.229 },
  "QUALIFICATIONS 2": { page: 1, x: 87.48, y: 299.585, width: 422.64, height: 19.92 },
  "DATE OF APPLICATION": { page: 1, x: 200.76, y: 332.76, width: 127.92, height: 19.92 },
  "FULL NAME": { page: 1, x: 147.36, y: 363.72, width: 185.16, height: 19.92 },
  "DATE OF BIRTH": { page: 1, x: 445.058, y: 367.113, width: 55.08, height: 19.92 },
  "PRESCRIBER NO": { page: 1, x: 170.28, y: 394.8, width: 105.12, height: 19.92 },
  "7 PROVIDER NO": { page: 1, x: 411.36, y: 394.8, width: 85.2, height: 19.92 },
  "Public": { page: 1, x: 131.76, y: 436.2, width: 365.52, height: 19.92 },
  "Other Hospitals to which you admit patients": { page: 1, x: 267.84, y: 456.84, width: 230.28, height: 19.92 },
  "PROFESSIONAL": { page: 1, x: 200.76, y: 499.32, width: 295.44, height: 19.92 },
  "undefined": { page: 1, x: 130.8, y: 519.96, width: 365.4, height: 19.92 },
  "POSTAL": { page: 1, x: 166.32, y: 540.84, width: 330.36, height: 19.92 },
  "TELEPHONE": { page: 1, x: 185.28, y: 561.48, width: 130.08, height: 19.92 },
  "FAX": { page: 1, x: 335.4, y: 561.48, width: 160.2, height: 19.92 },
  "MOBILE": { page: 1, x: 164.76, y: 582.12, width: 330.36, height: 19.92 },
  "EMAIL": { page: 1, x: 157.8, y: 602.76, width: 335.4, height: 19.92 },
  "RESIDENTIAL 1": { page: 1, x: 192.36, y: 623.64, width: 305.28, height: 19.92 },
  "RESIDENTIAL 2": { page: 1, x: 128.28, y: 644.28, width: 180.24, height: 19.92 },
  "TELEPHONE_2": { page: 1, x: 365.52, y: 644.28, width: 135.12, height: 19.92 },
  "DATES OF COVERAGE": { page: 1, x: 404.28, y: 678, width: 95.16, height: 19.92 },
  "Registration No": { page: 2, x: 411.022, y: 208.56, width: 70.658, height: 23.509 },
  "Name": { page: 2, x: 121.68, y: 398.04, width: 183.6, height: 22.2 },
  "Position": { page: 2, x: 343.68, y: 398.04, width: 172.44, height: 22.2 },
  "Address": { page: 2, x: 134.52, y: 421.08, width: 194.64, height: 22.2 },
  "Phone": { page: 2, x: 360.84, y: 421.08, width: 77.88, height: 22.2 },
  "Fax": { page: 2, x: 460.92, y: 421.08, width: 55.68, height: 22.2 },
  "Name_2": { page: 2, x: 121.68, y: 444.12, width: 183.6, height: 22.2 },
  "Position_2": { page: 2, x: 343.56, y: 444.12, width: 172.44, height: 22.2 },
  "Address_2": { page: 2, x: 134.52, y: 467.16, width: 194.64, height: 22.2 },
  "Phone_2": { page: 2, x: 360.84, y: 467.16, width: 77.88, height: 22.2 },
  "Fax_2": { page: 2, x: 460.92, y: 467.16, width: 55.68, height: 22.2 },
  "Date16_af_date": { page: 2, x: 269.019, y: 215.346, width: 72.764, height: 16.764 },
};

export async function downloadDraft(values: Record<string, string>, labels: Record<string, string>) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const response = await fetch("/forms/sydney.pdf");
  if (!response.ok) throw new Error("Could not load the hospital form. Please try again.");

  const pdf = await PDFDocument.load(await response.arrayBuffer());
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const form = pdf.getForm();

  for (const [name, widget] of Object.entries(widgets)) {
    const value = values[name]?.trim().replace(/[\r\n\t]+/g, " ");
    if (!value) continue;

    const field = form.getTextField(name);
    let width: number;
    try {
      width = font.widthOfTextAtSize(value, 1);
    } catch {
      throw new Error(`The hospital PDF font cannot display a character in “${labels[name] ?? name}”. Edit the answer or enter it later in the PDF.`);
    }
    const size = Math.min(10, (widget.width - 5) / width);
    if (size < 6) throw new Error(`The answer for “${labels[name] ?? name}” is too long for the PDF. Please shorten it.`);
    field.setText(value);
    field.setFontSize(size);
    field.updateAppearances(font);
  }

  for (const page of pdf.getPages()) {
    page.drawText("SATCHEL DEMO - DRAFT", {
      x: page.getWidth() - 132, y: page.getHeight() - 17,
      font, size: 8, color: rgb(0.26, 0.21, 0.49),
    });
  }
  // Only refresh the fields above. Preserve the original controls and their appearance.
  const bytes = await pdf.save({ updateFieldAppearances: false });
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "Sydney-Private-Satchel-demo-draft.pdf";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
