'use client';

export async function generatePDF(diagnosis, animalType, animalAge, animalGender) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Since jsPDF doesn't support Devanagari natively, we'll use a workaround
  // by creating an HTML canvas approach or using Unicode text
  
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  // Helper to add text with wrapping
  const addText = (text, x, startY, maxWidth, lineHeight = 7) => {
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, x, startY);
    return startY + lines.length * lineHeight;
  };

  // Title
  doc.setFillColor(27, 67, 50);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Pashu Chikitsak AI - Report', pageWidth / 2, 15, { align: 'center' });
  doc.setFontSize(11);
  doc.text(`Pashu: ${animalType} | Umar: ${animalAge} | ${animalGender}`, pageWidth / 2, 23, { align: 'center' });

  y = 40;
  doc.setTextColor(0, 0, 0);

  // Date
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Tarikh: ${new Date().toLocaleDateString('en-IN')}`, 20, y);
  y += 10;

  // Disease section
  doc.setFillColor(255, 209, 102);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Sambhavit Bimari (Likely Disease)', 20, y + 5.5);
  y += 12;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  y = addText(diagnosis.disease || '', 20, y, pageWidth - 40);
  y += 5;

  // Immediate actions
  doc.setFillColor(82, 183, 136);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Turant Karen (Do Immediately)', 20, y + 5.5);
  y += 12;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  (diagnosis.immediate || []).forEach((item, i) => {
    y = addText(`${i + 1}. ${item}`, 20, y, pageWidth - 40);
    y += 2;
  });
  y += 5;

  // Medicine
  if (y > 230) { doc.addPage(); y = 20; }
  doc.setFillColor(52, 152, 219);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Dawai (Medicine)', 20, y + 5.5);
  y += 12;
  doc.setTextColor(60, 60, 60);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  (diagnosis.medicine || []).forEach((item, i) => {
    y = addText(`${i + 1}. ${item}`, 20, y, pageWidth - 40);
    y += 2;
  });
  y += 5;

  // Warning
  if (y > 230) { doc.addPage(); y = 20; }
  doc.setFillColor(192, 57, 43);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Doctor Ko Kab Dikhayein (See Vet Urgently)', 20, y + 5.5);
  y += 12;
  doc.setTextColor(60, 60, 60);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  (diagnosis.warning || []).forEach((item, i) => {
    y = addText(`${i + 1}. ${item}`, 20, y, pageWidth - 40);
    y += 2;
  });
  y += 5;

  // Avoid
  if (y > 230) { doc.addPage(); y = 20; }
  doc.setFillColor(230, 126, 34);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Parhej (Avoid)', 20, y + 5.5);
  y += 12;
  doc.setTextColor(60, 60, 60);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  (diagnosis.avoid || []).forEach((item, i) => {
    y = addText(`${i + 1}. ${item}`, 20, y, pageWidth - 40);
    y += 2;
  });
  y += 5;

  // Care tips
  if (y > 230) { doc.addPage(); y = 20; }
  doc.setFillColor(155, 89, 182);
  doc.rect(15, y, pageWidth - 30, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Dekhbhal Tips (Care Tips)', 20, y + 5.5);
  y += 12;
  doc.setTextColor(60, 60, 60);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  (diagnosis.care || []).forEach((item, i) => {
    y = addText(`${i + 1}. ${item}`, 20, y, pageWidth - 40);
    y += 2;
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFillColor(27, 67, 50);
    doc.rect(0, 285, pageWidth, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text('Pashu Chikitsak AI | ICAR Helpline: 1800-180-1551 | Yeh sirf salah hai - serious bimari mein doctor se milein', pageWidth / 2, 291, { align: 'center' });
  }

  doc.save(`pashu_report_${Date.now()}.pdf`);
}
