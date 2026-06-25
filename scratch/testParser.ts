import * as fs from 'fs';
import * as path from 'path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'; // Use legacy build for Node compatibility
import { parseResumeText } from '../src/Shared/lib/resumeParser';

async function testPdfExtraction() {
  const filePath = 'C:\\Users\\Selvaraj\\Downloads\\Sanjay_Resume.pdf';
  console.log('Reading file:', filePath);

  if (!fs.existsSync(filePath)) {
    console.error('File does not exist at path:', filePath);
    return;
  }

  const data = new Uint8Array(fs.readFileSync(filePath));
  try {
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    console.log(`PDF loaded successfully! Total pages: ${pdf.numPages}`);

    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      let pageText = '';
      let lastY = -1;
      for (const item of textContent.items as any[]) {
        const y = item.transform ? item.transform[5] : -1;
        if ((lastY !== -1 && Math.abs(y - lastY) > 5) || item.hasEOL) {
          pageText += '\n' + item.str;
        } else {
          pageText += (pageText ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      fullText += pageText + '\n';
    }

    console.log('--- Extracted Text ---');
    console.log(fullText.substring(0, 1000));
    console.log('----------------------');

    const parsed = parseResumeText(fullText, 'Sanjay_Resume.pdf');
    console.log('--- Parsed Output ---');
    console.log(JSON.stringify(parsed, null, 2));
    console.log('----------------------');
  } catch (err) {
    console.error('Extraction failed:', err);
  }
}

testPdfExtraction();
