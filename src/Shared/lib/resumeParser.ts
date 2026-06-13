/**
 * RESUME PARSER UTILITIES
 * -----------------------
 * Handles reading PDF and Word (.docx) files and extracting key information (email, skills, education, experience).
 */

export async function extractTextFromFile(file: File): Promise<string> {
  // If it's a plain text file, read as text
  if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(file);
    });
  }

  // If it's a docx file, use mammoth
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
    try {
      const mammothModule: any = await import('mammoth');
      const mammoth = mammothModule.default || mammothModule;
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value || '';
    } catch (e) {
      console.error("Mammoth docx parsing failed, falling back to ASCII:", e);
    }
  }

  // If it's a PDF, use pdfjs-dist
  if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '4.0.263';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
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
      
      if (fullText.trim().length > 10) {
        return fullText;
      }
    } catch (pdfError) {
      console.error("PDF.js text extraction failed, falling back to ASCII:", pdfError);
    }
  }

  // Fallback to ASCII scanner for unsupported formats or if PDF.js fails
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      let text = '';

      // Try extracting text from PDF parenthesis syntax: (Text)
      const pdfStringMatches = content.match(/\(([^)]+)\)/g);
      if (pdfStringMatches && pdfStringMatches.length > 5) {
        text = pdfStringMatches
          .map(m => {
            let str = m.substring(1, m.length - 1);
            str = str.replace(/\\([0-7]{3})/g, (match, octal) => {
              return String.fromCharCode(parseInt(octal, 8));
            });
            str = str.replace(/\\(.)/g, '$1');
            return str;
          })
          .join(' ');
      }

      if (text.length < 100) {
        const asciiMatches = content.match(/[\x20-\x7E]{3,}/g);
        if (asciiMatches) {
          text = asciiMatches.join(' ');
        }
      }

      resolve(text);
    };

    reader.readAsBinaryString(file);
  });
}

export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  portfolio: string;
  skills: string[];
  education: Array<{ degree: string; school: string; year: string }>;
  experience: Array<{ title: string; company: string; period: string }>;
}

export function parseResumeText(text: string, filename: string): ParsedResume {
  const lines = text.split(/[\n\r]+/);

  // 1. Extract Email
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : '';

  // 2. Extract Phone
  const phoneRegex = /(?:\+?\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}\b/;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract LinkedIn
  const linkedinRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i;
  const linkedinMatch = text.match(linkedinRegex);
  const simpleLinkedinRegex = /linkedin\.com\/[a-zA-Z0-9_-]+/i;
  const linkedin = linkedinMatch ? linkedinMatch[0] : (text.match(simpleLinkedinRegex) ? text.match(simpleLinkedinRegex)![0] : '');

  // Extract GitHub / Portfolio
  const githubRegex = /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i;
  const githubMatch = text.match(githubRegex);
  const portfolioRegex = /veldurthisanjay\.netlify\.app|[a-zA-Z0-9.-]+\.(?:netlify\.app|vercel\.app|github\.io)\b/i;
  const portfolioMatch = text.match(portfolioRegex);
  const portfolio = githubMatch ? githubMatch[0] : (portfolioMatch ? portfolioMatch[0] : '');

  // 3. Extract Name
  let name = '';
  const toTitleCase = (str: string) => {
    return str.toLowerCase().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };
  
  // Clean up the first chunk and search for capitalized words
  const firstChunk = text.substring(0, 150).trim();
  const nameLines = firstChunk.split(/[\n\r]+/);
  for (const line of nameLines) {
    const cleanLine = line.replace(/[^a-zA-Z\s]/g, '').trim();
    const words = cleanLine.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && words.every(w => w[0] === w[0]?.toUpperCase())) {
      name = toTitleCase(cleanLine);
      break;
    }
  }
  if (!name) {
    name = toTitleCase(filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' '));
  }

  // 4. Extract Skills
  const ALL_KNOWN_SKILLS = [
    'Java', 'JavaScript', 'TypeScript', 'Python', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
    'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'React', 'React Native', 'Angular', 'Vue', 'Next.js', 'Spring Boot',
    'Hibernate', '.NET', 'ASP.NET', 'Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'MySQL', 'PostgreSQL',
    'MongoDB', 'Oracle', 'SQL Server', 'SQLite', 'Firebase', 'Firestore', 'DynamoDB', 'Git', 'GitHub', 'Figma',
    'Visual Studio', 'VS Code', 'Android Studio', 'Xcode', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP',
    'Vercel', 'Netlify', 'REST APIs', 'GraphQL', 'MVC', 'Unit Testing', 'Software Testing', 'Google AI Studio',
    'Gemini AI', 'Claude AI', 'Bolt AI', 'Antigravity'
  ];

  const extractedSkills: string[] = [];
  const lowerText = text.toLowerCase();
  for (const skill of ALL_KNOWN_SKILLS) {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lowerText)) {
      extractedSkills.push(skill);
    }
  }

  // 5. Extract Education
  const educationList: any[] = [];
  const eduKeywords = [
    { key: 'Master of Computer Applications', name: 'Master of Computer Applications (MCA)' },
    { key: 'MCA', name: 'Master of Computer Applications (MCA)' },
    { key: 'Bachelor of Science', name: 'Bachelor of Science (B.Sc)' },
    { key: 'B.Sc', name: 'Bachelor of Science (B.Sc)' },
    { key: 'BSc', name: 'Bachelor of Science (B.Sc)' },
    { key: 'Bachelor of Technology', name: 'Bachelor of Technology (B.Tech)' },
    { key: 'B.Tech', name: 'Bachelor of Technology (B.Tech)' },
    { key: 'BTech', name: 'Bachelor of Technology (B.Tech)' },
    { key: 'Bachelor of Computer Applications', name: 'Bachelor of Computer Applications (BCA)' },
    { key: 'BCA', name: 'Bachelor of Computer Applications (BCA)' },
    { key: 'Bachelor of Engineering', name: 'Bachelor of Engineering (B.E.)' },
    { key: 'BE', name: 'Bachelor of Engineering (B.E.)' },
    { key: 'MBA', name: 'Master of Business Administration (MBA)' },
    { key: 'MTech', name: 'Master of Technology (M.Tech)' },
    { key: 'M.Tech', name: 'Master of Technology (M.Tech)' }
  ];

  for (const line of lines) {
    for (const eduKey of eduKeywords) {
      const isShort = eduKey.key.length <= 5;
      const escapedKey = eduKey.key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const matchPattern = isShort ? `\\b${escapedKey}\\b` : escapedKey;
      const regex = new RegExp(matchPattern, 'i');
      if (regex.test(line)) {
        const yearMatch = line.match(/\b(20\d{2}|19\d{2})(?:\s*[-–]\s*(20\d{2}|19\d{2}|present))?\b/i);
        const year = yearMatch ? yearMatch[0] : '';

        let school = '';
        const parts = line.split(/[-–|@]/);
        for (const part of parts) {
          const cleanPart = part.trim();
          if (cleanPart &&
            !cleanPart.includes(eduKey.key) &&
            !cleanPart.toLowerCase().includes('master') &&
            !cleanPart.toLowerCase().includes('bachelor') &&
            !cleanPart.match(/\b(20\d{2}|19\d{2})\b/)) {
            school = cleanPart;
            break;
          }
        }
        if (school) {
          const cleaned = school.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
          const alphaSpace = (cleaned.match(/[a-zA-Z ]/g) || []).length;
          school = (cleaned.length >= 3 && alphaSpace / cleaned.length >= 0.5) ? cleaned : '';
        }
        if (!school) school = 'Private Institution';

        if (!educationList.some(e => e.degree === eduKey.name)) {
          educationList.push({
            degree: eduKey.name,
            school: school,
            year: year || '2024'
          });
        }
      }
    }
  }

  // 6. Extract Experience
  const experienceList: any[] = [];
  const expKeywords = ['Intern', 'Developer', 'Engineer', 'Manager', 'Analyst', 'Consultant', 'Architect'];
  for (const line of lines) {
    const lineUpper = line.toUpperCase();
    if (expKeywords.some(kw => lineUpper.includes(kw.toUpperCase())) &&
      !lineUpper.includes('PROJECT:') &&
      !lineUpper.includes('TECH STACK:')) {
      const parts = line.split(/[-–@]/);
      if (parts.length >= 2) {
        const title = parts[0].trim();
        let company = parts[1].replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b.*/gi, '').trim();
        if (company) {
          const cleanedCo = company.replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
          const alphaSpaceCo = (cleanedCo.match(/[a-zA-Z ]/g) || []).length;
          company = (cleanedCo.length >= 2 && alphaSpaceCo / cleanedCo.length >= 0.5) ? cleanedCo : '';
        }
        const dateMatch = line.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*\d{4}\s*[-–]\s*(?:Present|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*\d{4})\b/i);
        const period = dateMatch ? dateMatch[0] : '1 year';

        experienceList.push({
          title,
          company,
          period
        });
      }
    }
  }

  return {
    name,
    email,
    phone,
    linkedin,
    portfolio,
    skills: extractedSkills,
    education: educationList,
    experience: experienceList
  };
}
