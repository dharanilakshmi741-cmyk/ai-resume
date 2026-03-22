import jsPDF from 'jspdf';

export const generateAnalysisPDF = (analysis, resumeName = 'Resume') => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Helper to check page break
  const checkPageBreak = (needed = 20) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // ── Header ──
  doc.setFillColor(79, 70, 229); // primary-600
  doc.rect(0, 0, pageWidth, 45, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('ResumeAI Analysis Report', margin, 22);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, margin, 32);
  doc.text(`Resume: ${resumeName}`, margin, 39);

  y = 58;
  doc.setTextColor(30, 30, 30);

  // ── Overall Score ──
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Overall Score', margin, y);
  y += 8;

  const score = analysis.overallScore || 0;
  const scoreColor = score >= 75 ? [16, 185, 129] : score >= 50 ? [251, 191, 36] : [248, 113, 113];

  // Score bar background
  doc.setFillColor(230, 230, 230);
  doc.roundedRect(margin, y, contentWidth, 10, 3, 3, 'F');

  // Score bar fill
  doc.setFillColor(...scoreColor);
  const fillWidth = (score / 100) * contentWidth;
  doc.roundedRect(margin, y, fillWidth, 10, 3, 3, 'F');

  // Score text
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  if (fillWidth > 30) {
    doc.text(`${score}/100`, margin + fillWidth - 18, y + 7);
  }
  doc.setTextColor(30, 30, 30);

  y += 16;

  // Experience Level
  if (analysis.experienceLevel) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(`Experience Level: ${analysis.experienceLevel}`, margin, y);
    y += 10;
  }

  // ── Summary ──
  if (analysis.summary) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text('Summary', margin, y);
    y += 7;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    const summaryLines = doc.splitTextToSize(analysis.summary, contentWidth);
    doc.text(summaryLines, margin, y);
    y += summaryLines.length * 5 + 8;
  }

  // ── Strengths ──
  if (analysis.strengths?.length > 0) {
    checkPageBreak(20);
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(margin, y - 3, contentWidth, 8 + analysis.strengths.length * 6, 3, 3, 'F');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 101, 52);
    doc.text('✓ Strengths', margin + 4, y + 3);
    y += 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    analysis.strengths.forEach((item) => {
      checkPageBreak();
      const lines = doc.splitTextToSize(`• ${item}`, contentWidth - 8);
      doc.text(lines, margin + 6, y);
      y += lines.length * 5;
    });
    y += 8;
  }

  // ── Weaknesses ──
  if (analysis.weaknesses?.length > 0) {
    checkPageBreak(20);
    doc.setFillColor(254, 249, 195);
    doc.roundedRect(margin, y - 3, contentWidth, 8 + analysis.weaknesses.length * 6, 3, 3, 'F');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(133, 77, 14);
    doc.text('⚠ Areas to Improve', margin + 4, y + 3);
    y += 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    analysis.weaknesses.forEach((item) => {
      checkPageBreak();
      const lines = doc.splitTextToSize(`• ${item}`, contentWidth - 8);
      doc.text(lines, margin + 6, y);
      y += lines.length * 5;
    });
    y += 8;
  }

  // ── Suggestions ──
  if (analysis.suggestions?.length > 0) {
    checkPageBreak(20);
    doc.setFillColor(239, 246, 255);
    doc.roundedRect(margin, y - 3, contentWidth, 8 + analysis.suggestions.length * 6, 3, 3, 'F');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 64, 175);
    doc.text('💡 Suggestions', margin + 4, y + 3);
    y += 10;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    analysis.suggestions.forEach((item, idx) => {
      checkPageBreak();
      const lines = doc.splitTextToSize(`${idx + 1}. ${item}`, contentWidth - 8);
      doc.text(lines, margin + 6, y);
      y += lines.length * 5;
    });
    y += 8;
  }

  // ── Keyword Analysis ──
  if (analysis.keywordAnalysis) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text('Keyword Analysis', margin, y);
    y += 8;

    if (analysis.keywordAnalysis.topKeywords?.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(22, 101, 52);
      doc.text('Top Keywords:', margin, y);
      y += 5;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const topKw = analysis.keywordAnalysis.topKeywords.join('  •  ');
      const topLines = doc.splitTextToSize(topKw, contentWidth);
      doc.text(topLines, margin + 4, y);
      y += topLines.length * 5 + 4;
    }

    if (analysis.keywordAnalysis.missingKeywords?.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(180, 83, 9);
      doc.text('Missing Keywords:', margin, y);
      y += 5;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      const missKw = analysis.keywordAnalysis.missingKeywords.join('  •  ');
      const missLines = doc.splitTextToSize(missKw, contentWidth);
      doc.text(missLines, margin + 4, y);
      y += missLines.length * 5 + 8;
    }
  }

  // ── Footer ──
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `ResumeAI  •  Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Save
  const safeName = resumeName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
  doc.save(`ResumeAI_Analysis_${safeName}.pdf`);
};
