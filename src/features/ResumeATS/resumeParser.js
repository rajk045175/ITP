import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

function reconstructPageLines(items) {
  const lines = [];
  let currentLine = [];
  let lastY = null;

  items.forEach((item) => {
    const str = item.str ?? '';
    const y = Array.isArray(item.transform) ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 3.5) {
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
        currentLine = [];
      }
    }

    if (str.trim()) {
      currentLine.push(str);
    }

    if (item.hasEOL) {
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
        currentLine = [];
      }
      lastY = null;
    } else if (y !== null) {
      lastY = y;
    }
  });

  if (currentLine.length > 0) {
    lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
  }

  return lines.filter(Boolean).join('\n');
}

async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = reconstructPageLines(content.items || []);
    if (pageText) pageTexts.push(pageText);
  }

  const fullText = pageTexts.join('\n\n').trim();
  if (!fullText || fullText.length < 15) {
    throw new Error(
      'No selectable text found in this PDF (it looks like a scanned image). Please export a text-based PDF or paste your resume text below.'
    );
  }

  return {
    text: fullText,
    pageCount: pdf.numPages,
    format: 'PDF',
  };
}

async function extractDocxText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const fullText = (result.value || '').trim();
  if (!fullText) {
    throw new Error('Could not extract readable text from this DOCX file.');
  }
  return {
    text: fullText,
    pageCount: null,
    format: 'DOCX',
  };
}

/**
 * Extracts readable plain text from an uploaded PDF, DOCX, or TXT resume file
 * completely inside the browser.
 */
export async function extractTextFromResumeFile(file) {
  if (!file) throw new Error('No file selected.');
  const nameLower = (file.name || '').toLowerCase();
  const typeLower = (file.type || '').toLowerCase();

  if (typeLower === 'application/pdf' || nameLower.endsWith('.pdf')) {
    return extractPdfText(file);
  }

  if (
    typeLower === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    nameLower.endsWith('.docx')
  ) {
    return extractDocxText(file);
  }

  if (typeLower === 'application/msword' || nameLower.endsWith('.doc')) {
    throw new Error(
      'Legacy binary .doc files cannot be read directly in the browser. Please save your resume as PDF or DOCX, or paste the text below.'
    );
  }

  if (typeLower.startsWith('text/') || nameLower.endsWith('.txt')) {
    const text = (await file.text()).trim();
    if (!text) throw new Error('The uploaded text file is empty.');
    return { text, pageCount: null, format: 'TXT' };
  }

  throw new Error('Unsupported file format. Please upload a PDF, DOCX, or TXT resume.');
}
