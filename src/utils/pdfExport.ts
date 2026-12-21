import { jsPDF } from 'jspdf';
import { JournalEntry, MOOD_CONFIG, DiaryBookSettings } from '../types/journal';

/**
 * Clean text from HTML for PDF rendering
 */
function cleanHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, '\n$1\n')
    .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gi, '\n"$1"\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '• $1\n')
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
    .replace(/<strong>(.*?)<\/strong>/gi, '$1')
    .replace(/<em>(.*?)<\/em>/gi, '$1')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

/**
 * Export a single Journal Entry as a PDF document
 */
export function exportEntryToPDF(entry: JournalEntry): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  // Header Bar / Logo
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text('MyJournal', margin, cursorY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text('Better Thoughts. Brighter Days.', margin + 35, cursorY);

  cursorY += 10;
  doc.setDrawColor(220, 225, 230);
  doc.setLineWidth(0.3);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 12;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(20, 30, 35);
  const titleLines = doc.splitTextToSize(entry.title || 'Untitled Reflection', contentWidth);
  doc.text(titleLines, margin, cursorY);
  cursorY += titleLines.length * 8 + 4;

  // Metadata Line (Date, Time, Mood, Category)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);

  const moodLabel = entry.mood ? `${MOOD_CONFIG[entry.mood]?.label || entry.mood}` : '';
  const metaParts = [
    `Date: ${entry.date}${entry.time ? ` at ${entry.time}` : ''}`,
    entry.category ? `Category: ${entry.category}` : '',
    moodLabel ? `Mood: ${moodLabel}` : '',
    `${entry.wordCount || 0} words`,
  ].filter(Boolean);

  doc.text(metaParts.join('   |   '), margin, cursorY);
  cursorY += 10;

  // Tags if any
  if (entry.tags && entry.tags.length > 0) {
    doc.setFontSize(9);
    doc.setTextColor(16, 185, 129);
    doc.text(`Tags: ${entry.tags.map(t => `#${t}`).join('  ')}`, margin, cursorY);
    cursorY += 8;
  }

  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 10;

  // Body Content
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(40, 50, 60);

  const cleanBody = cleanHtml(entry.content);
  const bodyLines = doc.splitTextToSize(cleanBody || '(No reflection text logged)', contentWidth);

  for (let i = 0; i < bodyLines.length; i++) {
    if (cursorY > pageHeight - margin - 15) {
      doc.addPage();
      cursorY = margin;
    }
    doc.text(bodyLines[i], margin, cursorY);
    cursorY += 6;
  }

  // Structured Sections (Gratitude, Lessons, Accomplishments)
  const hasGratitude = entry.gratitudeNotes && entry.gratitudeNotes.filter(g => g.trim()).length > 0;
  const hasLessons = entry.lessonsLearned && entry.lessonsLearned.trim();
  const hasAccomplishments = entry.accomplishments && entry.accomplishments.trim();
  const hasPrompt = entry.promptQuestion && entry.promptAnswer;

  if (hasGratitude || hasLessons || hasAccomplishments || hasPrompt) {
    cursorY += 6;
    if (cursorY > pageHeight - margin - 35) {
      doc.addPage();
      cursorY = margin;
    }

    doc.setDrawColor(230, 235, 240);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 8;

    if (hasGratitude) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129);
      doc.text('Gratitude Notes:', margin, cursorY);
      cursorY += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(60, 70, 80);
      entry.gratitudeNotes.filter(g => g.trim()).forEach((note, idx) => {
        if (cursorY > pageHeight - margin - 10) {
          doc.addPage();
          cursorY = margin;
        }
        doc.text(`${idx + 1}. ${note}`, margin + 4, cursorY);
        cursorY += 5.5;
      });
      cursorY += 4;
    }

    if (hasLessons) {
      if (cursorY > pageHeight - margin - 20) {
        doc.addPage();
        cursorY = margin;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129);
      doc.text('Lessons Learned:', margin, cursorY);
      cursorY += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(60, 70, 80);
      const lessonLines = doc.splitTextToSize(entry.lessonsLearned!, contentWidth - 4);
      doc.text(lessonLines, margin + 4, cursorY);
      cursorY += lessonLines.length * 5.5 + 4;
    }

    if (hasAccomplishments) {
      if (cursorY > pageHeight - margin - 20) {
        doc.addPage();
        cursorY = margin;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129);
      doc.text('Accomplishments:', margin, cursorY);
      cursorY += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(60, 70, 80);
      const accLines = doc.splitTextToSize(entry.accomplishments!, contentWidth - 4);
      doc.text(accLines, margin + 4, cursorY);
      cursorY += accLines.length * 5.5 + 4;
    }

    if (hasPrompt) {
      if (cursorY > pageHeight - margin - 25) {
        doc.addPage();
        cursorY = margin;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(16, 185, 129);
      doc.text(`Prompt: ${entry.promptQuestion}`, margin, cursorY);
      cursorY += 6;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(60, 70, 80);
      const promptLines = doc.splitTextToSize(entry.promptAnswer!, contentWidth - 4);
      doc.text(promptLines, margin + 4, cursorY);
      cursorY += promptLines.length * 5.5 + 4;
    }
  }

  // Daily Tasks & Timer section
  if (entry.tasks && entry.tasks.length > 0) {
    if (cursorY > pageHeight - margin - 35) {
      doc.addPage();
      cursorY = margin;
    }
    doc.setDrawColor(230, 235, 240);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 8;

    const totalSeconds = entry.tasks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const timeStr = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(16, 185, 129);
    doc.text(`Daily Tasks & Time Tracked (${timeStr} total):`, margin, cursorY);
    cursorY += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60, 70, 80);

    entry.tasks.forEach((task) => {
      if (cursorY > pageHeight - margin - 10) {
        doc.addPage();
        cursorY = margin;
      }
      const tHrs = Math.floor((task.durationSeconds || 0) / 3600);
      const tMins = Math.floor(((task.durationSeconds || 0) % 3600) / 60);
      const taskTime = tHrs > 0 ? `${tHrs}h ${tMins}m` : `${tMins}m`;
      const statusIcon = task.isCompleted ? '[Completed]' : '[In Progress]';

      doc.text(`• ${statusIcon} ${task.title}  (${task.category || 'Work'}) - ${taskTime}`, margin + 4, cursorY);
      cursorY += 5.5;
    });
    cursorY += 4;
  }


  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(160, 160, 160);
    doc.text(`MyJournal  •  Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  const safeTitle = (entry.title || 'entry')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .slice(0, 30);
  doc.save(`${entry.date}-${safeTitle}.pdf`);
}

/**
 * Export all entries as a comprehensive PDF Archive Book
 */
export function exportAllEntriesToPDF(entries: JournalEntry[]): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  // Cover Page
  doc.setFillColor(12, 20, 23); // deep dark emerald theme color
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(16, 185, 129);
  doc.text('MyJournal', margin, 80);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(200, 220, 215);
  doc.text('Better Thoughts. Brighter Days.', margin, 92);

  doc.setFontSize(11);
  doc.setTextColor(140, 160, 155);
  doc.text(`Personal Reflection Archive  •  ${entries.length} Entries`, margin, 110);
  doc.text(`Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, margin, 118);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(100, 130, 125);
  doc.text('"A journal is not just about what happened, but how you felt, what you learned,', margin, 150);
  doc.text('and who you are becoming."', margin, 156);

  // Entries Pages
  entries.forEach((entry) => {
    doc.addPage();
    let cursorY = margin;

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129);
    doc.text('MyJournal', margin, cursorY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(140, 140, 140);
    doc.text(entry.date + (entry.time ? `  ${entry.time}` : ''), pageWidth - margin, cursorY, { align: 'right' });
    cursorY += 8;

    doc.setDrawColor(220, 225, 230);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 10;

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(20, 30, 35);
    const titleLines = doc.splitTextToSize(entry.title || 'Untitled Reflection', contentWidth);
    doc.text(titleLines, margin, cursorY);
    cursorY += titleLines.length * 7 + 4;

    // Metadata
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    const moodLabel = entry.mood ? `${MOOD_CONFIG[entry.mood]?.label || entry.mood}` : '';
    const metaParts = [
      entry.category || 'Daily Reflection',
      moodLabel ? `Mood: ${moodLabel}` : '',
      `${entry.wordCount || 0} words`,
    ].filter(Boolean);
    doc.text(metaParts.join('   •   '), margin, cursorY);
    cursorY += 8;

    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 8;

    // Body
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(40, 50, 60);

    const cleanBody = cleanHtml(entry.content);
    const bodyLines = doc.splitTextToSize(cleanBody || '(No text)', contentWidth);

    for (let i = 0; i < bodyLines.length; i++) {
      if (cursorY > pageHeight - margin - 15) {
        doc.addPage();
        cursorY = margin;
      }
      doc.text(bodyLines[i], margin, cursorY);
      cursorY += 5.5;
    }
  });

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(160, 160, 160);
    doc.text(`MyJournal  •  Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  doc.save(`MyJournal-Complete-Archive-${new Date().toISOString().split('T')[0]}.pdf`);
}

/**
 * Export all entries converted into an authentic Diary Book PDF
 * Chronological order: Oldest entry on Page 1, next on Page 2, etc.
 * Supports custom Diary Name, Subtitle, and Author!
 */
export function exportDiaryBookToPDF(entries: JournalEntry[], diarySettings?: DiaryBookSettings): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  const diaryTitle = diarySettings?.title || 'Meri Diary & Life Journey';
  const diarySubtitle = diarySettings?.subtitle || 'Personal Reflections, Tasks & Milestones';
  const authorName = diarySettings?.authorName || 'Harshit';

  // Sort strictly in CHRONOLOGICAL ORDER (Oldest first -> Page 1 is the first journal)
  const chronologicalEntries = [...entries].sort((a, b) => {
    return new Date(a.date + 'T' + (a.time || '00:00')).getTime() - new Date(b.date + 'T' + (b.time || '00:00')).getTime();
  });

  const firstDate = chronologicalEntries[0]?.date || '';
  const lastDate = chronologicalEntries[chronologicalEntries.length - 1]?.date || '';

  // --- PAGE 1: DELUXE BOOK COVER ---
  doc.setFillColor(15, 28, 32); // elegant deep emerald book cloth
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative double gold/emerald border
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(1.2);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24);
  doc.setLineWidth(0.4);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

  // Diary Emblem / Medallion
  doc.setFillColor(22, 45, 52);
  doc.roundedRect(pageWidth / 2 - 25, 45, 50, 50, 8, 8, 'F');
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(pageWidth / 2 - 25, 45, 50, 50, 8, 8, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(16, 185, 129);
  doc.text('MJ', pageWidth / 2, 75, { align: 'center' });

  // Custom Diary Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(diaryTitle, contentWidth - 20);
  doc.text(titleLines, pageWidth / 2, 120, { align: 'center' });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(180, 215, 205);
  const subLines = doc.splitTextToSize(diarySubtitle, contentWidth - 20);
  doc.text(subLines, pageWidth / 2, 135 + (titleLines.length - 1) * 8, { align: 'center' });

  // Divider
  const divY = 155 + (titleLines.length - 1) * 8;
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 35, divY, pageWidth / 2 + 35, divY);

  // Author byline
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(230, 245, 240);
  doc.text(`Written by: ${authorName}`, pageWidth / 2, divY + 15, { align: 'center' });

  // Date Range and Volume details
  doc.setFontSize(10);
  doc.setTextColor(140, 175, 165);
  if (firstDate && lastDate) {
    doc.text(`From: ${firstDate}  •  To: ${lastDate}`, pageWidth / 2, divY + 25, { align: 'center' });
  }
  doc.text(`Total Chronicles: ${chronologicalEntries.length} Days  •  Private & Offline Edition`, pageWidth / 2, divY + 33, { align: 'center' });

  // Quote at bottom
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(120, 155, 145);
  doc.text('"Every day is a page in the story of who you are becoming."', pageWidth / 2, pageHeight - 30, { align: 'center' });

  // --- PAGE 2: TABLE OF CONTENTS (INDEX) ---
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(20, 35, 40);
  doc.text('Table of Contents', margin, margin + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120, 135, 145);
  doc.text(`${diaryTitle}  •  Index of Daily Chronicles (Oldest to Newest)`, margin, margin + 12);

  doc.setDrawColor(210, 225, 220);
  doc.setLineWidth(0.5);
  doc.line(margin, margin + 16, pageWidth - margin, margin + 16);

  let tocY = margin + 25;
  chronologicalEntries.slice(0, 32).forEach((entry, idx) => {
    if (tocY > pageHeight - margin - 15) {
      doc.addPage();
      tocY = margin + 10;
    }
    const pageNum = idx + 1; // Page 1 corresponds to entry 0
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(16, 185, 129);
    doc.text(`Day ${pageNum}:`, margin, tocY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(50, 65, 70);
    doc.text(`${entry.date}  —  ${entry.title || 'Untitled Reflection'}`, margin + 16, tocY);

    // Page number on right
    doc.setTextColor(120, 135, 145);
    doc.text(`Page ${pageNum}`, pageWidth - margin, tocY, { align: 'right' });
    tocY += 7;
  });

  if (chronologicalEntries.length > 32) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(140, 150, 160);
    doc.text(`... and ${chronologicalEntries.length - 32} more daily reflections included in this volume`, margin, tocY + 5);
  }

  // --- PAGES 3+: INDIVIDUAL DIARY PAGES (1 Entry per page start) ---
  chronologicalEntries.forEach((entry, idx) => {
    doc.addPage();
    const entryPageNumber = idx + 1;
    let cursorY = margin;

    // Header with Diary title and Day index
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(16, 185, 129);
    doc.text(diaryTitle, margin, cursorY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(`Entry #${entryPageNumber}`, pageWidth - margin, cursorY, { align: 'right' });
    cursorY += 6;

    doc.setDrawColor(220, 225, 230);
    doc.setLineWidth(0.3);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 8;

    // Entry Date & Time Banner
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    const dayName = new Date(entry.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    doc.text(dayName + (entry.time ? `  •  ${entry.time}` : ''), margin, cursorY);
    cursorY += 7;

    // Entry Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    const titleLines = doc.splitTextToSize(entry.title || `Day ${entryPageNumber} Reflection`, contentWidth);
    doc.text(titleLines, margin, cursorY);
    cursorY += titleLines.length * 6.5 + 3;

    // Meta Tags / Mood Pill
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    const moodLabel = entry.mood ? (MOOD_CONFIG[entry.mood]?.label || entry.mood) : '';
    const metaParts = [
      entry.category || 'General',
      moodLabel ? `Mood: ${moodLabel}` : '',
      entry.weather ? `Weather: ${entry.weather}` : '',
      `${entry.wordCount || 0} words`,
    ].filter(Boolean);
    doc.text(metaParts.join('   |   '), margin, cursorY);
    cursorY += 7;

    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 8;

    // Main Reflection Content
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(35, 45, 55);

    const cleanBody = cleanHtml(entry.content);
    const bodyLines = doc.splitTextToSize(cleanBody || '(No written reflection logged for this day.)', contentWidth);

    for (let i = 0; i < bodyLines.length; i++) {
      if (cursorY > pageHeight - margin - 25) {
        doc.addPage();
        cursorY = margin + 5;
      }
      doc.text(bodyLines[i], margin, cursorY);
      cursorY += 5.2;
    }
    cursorY += 6;

    // Daily Tasks & Time logged if any
    if (entry.tasks && entry.tasks.length > 0) {
      if (cursorY > pageHeight - margin - 35) {
        doc.addPage();
        cursorY = margin + 5;
      }
      doc.setDrawColor(230, 235, 240);
      doc.line(margin, cursorY, pageWidth - margin, cursorY);
      cursorY += 6;

      const totalSec = entry.tasks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
      const totalHrs = Math.floor(totalSec / 3600);
      const totalMins = Math.floor((totalSec % 3600) / 60);
      const timeStr = totalHrs > 0 ? `${totalHrs}h ${totalMins}m` : `${totalMins}m`;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(16, 185, 129);
      doc.text(`Tasks & Time Logged (${timeStr} total):`, margin, cursorY);
      cursorY += 5.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(55, 65, 75);

      entry.tasks.forEach((t) => {
        if (cursorY > pageHeight - margin - 12) {
          doc.addPage();
          cursorY = margin + 5;
        }
        const tH = Math.floor((t.durationSeconds || 0) / 3600);
        const tM = Math.floor(((t.durationSeconds || 0) % 3600) / 60);
        const taskDuration = tH > 0 ? `${tH}h ${tM}m` : `${tM}m`;
        const taskStatus = t.status === 'completed' || t.isCompleted ? 'Done [x]' : t.status === 'postponed' ? 'Postponed [->]' : 'In Progress [~]';
        doc.text(`• ${taskStatus} ${t.title} (${taskDuration})`, margin + 3, cursorY);
        cursorY += 5;
      });
      cursorY += 4;
    }

    // Gratitude notes if present
    if (entry.gratitudeNotes && entry.gratitudeNotes.length > 0) {
      if (cursorY > pageHeight - margin - 30) {
        doc.addPage();
        cursorY = margin + 5;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(16, 185, 129);
      doc.text('Gratitude & Blessings:', margin, cursorY);
      cursorY += 5.5;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(70, 80, 90);
      entry.gratitudeNotes.forEach((g) => {
        if (cursorY > pageHeight - margin - 10) {
          doc.addPage();
          cursorY = margin + 5;
        }
        doc.text(`• ${g}`, margin + 3, cursorY);
        cursorY += 4.8;
      });
      cursorY += 3;
    }

    // Lessons / Accomplishments
    if (entry.lessonsLearned) {
      if (cursorY > pageHeight - margin - 20) {
        doc.addPage();
        cursorY = margin + 5;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(16, 185, 129);
      doc.text('Key Takeaway / Lesson:', margin, cursorY);
      cursorY += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(60, 70, 80);
      const lessonLines = doc.splitTextToSize(entry.lessonsLearned, contentWidth - 4);
      doc.text(lessonLines, margin + 3, cursorY);
      cursorY += lessonLines.length * 4.5 + 3;
    }
  });

  // Footer page numbers for all pages (starting after cover)
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 160, 170);
    doc.text(`${diaryTitle}  •  Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  const safeFileName = diaryTitle.replace(/[^a-z0-9]/gi, '_').slice(0, 30);
  doc.save(`${safeFileName}-Complete-Diary-Book.pdf`);
}
