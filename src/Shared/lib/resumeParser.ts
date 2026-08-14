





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
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
      } catch {
        const version = pdfjsLib.version || '4.0.263';
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
      }

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        // Yield to event loop to keep UI thread responsive (60 FPS)
        if (i > 1) await new Promise(resolve => setTimeout(resolve, 0));

        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const items = textContent.items as any[];
        if (!items || items.length === 0) continue;

        // Sort items: top-to-bottom (Y descending), then left-to-right (X ascending)
        items.sort((a, b) => {
          const yA = a.transform ? a.transform[5] : 0;
          const yB = b.transform ? b.transform[5] : 0;
          if (Math.abs(yA - yB) <= 3) {
            const xA = a.transform ? a.transform[4] : 0;
            const xB = b.transform ? b.transform[4] : 0;
            return xA - xB;
          }
          return yB - yA;
        });

        // Detect two-column layout (items clustered left < 240 and right > 320)
        let leftCount = 0;
        let rightCount = 0;
        for (const item of items) {
          const x = item.transform ? item.transform[4] : 0;
          if (x < 240) leftCount++;
          else if (x > 320) rightCount++;
        }

        const isTwoColumn = leftCount > 8 && rightCount > 8;
        let pageText = '';

        if (isTwoColumn) {
          const leftItems = items.filter(item => (item.transform ? item.transform[4] : 0) < 280);
          const rightItems = items.filter(item => (item.transform ? item.transform[4] : 0) >= 280);

          const extractColText = (colItems: any[]) => {
            let colText = '';
            let lastY = -1;
            for (const item of colItems) {
              const y = item.transform ? item.transform[5] : -1;
              if (lastY !== -1 && Math.abs(y - lastY) > 5) {
                colText += '\n' + item.str;
              } else {
                colText += (colText ? ' ' : '') + item.str;
              }
              lastY = y;
            }
            return colText;
          };

          pageText = extractColText(leftItems) + '\n' + extractColText(rightItems);
        } else {
          let lastY = -1;
          for (const item of items) {
            const y = item.transform ? item.transform[5] : -1;
            if ((lastY !== -1 && Math.abs(y - lastY) > 5) || item.hasEOL) {
              pageText += '\n' + item.str;
            } else {
              pageText += (pageText ? ' ' : '') + item.str;
            }
            lastY = y;
          }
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

  const stripGpaAndCgpa = (str: string): string => {
    return str
      .replace(/\b(?:cgpa|gpa|marks|percentage|score|grade|percent|class|division)\b.*/gi, '')
      .replace(/\b[\d.]+\s*(?:\/|out of)\s*[\d.]+/gi, '')
      .replace(/\b\d+(?:\.\d+)?%/g, '')
      .replace(/[-–|@()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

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
  const firstChunk = text.substring(0, 250).trim();
  const nameLines = firstChunk.split(/[\n\r]+/);
  const skipKeywords = ['resume', 'cv', 'curriculum vitae', 'portfolio', 'page', 'email', 'phone', 'contact', 'about me', 'summary'];
  for (const line of nameLines) {
    const cleanLine = line.replace(/[^a-zA-Z\s]/g, '').trim();
    if (skipKeywords.some(kw => cleanLine.toLowerCase().includes(kw))) {
      continue;
    }
    const words = cleanLine.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && words.every(w => w[0] === w[0]?.toUpperCase())) {
      name = toTitleCase(cleanLine);
      break;
    }
  }
  if (!name) {
    name = toTitleCase(filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' '));
  }

  // 4. Extract Skills (Keyword & boundary-aware search)
  const ALL_KNOWN_SKILLS = [
    { name: 'JavaScript', keywords: ['javascript', 'js'] },
    { name: 'TypeScript', keywords: ['typescript', 'ts'] },
    { name: 'Python', keywords: ['python', 'py'] },
    { name: 'Java', keywords: ['java'] },
    { name: 'C++', keywords: ['c\\+\\+'] },
    { name: 'C#', keywords: ['c#', 'c-sharp'] },
    { name: 'C', keywords: ['\\bc\\b'] },
    { name: 'Go', keywords: ['golang', 'go-lang', '\\bgo\\b'] },
    { name: 'Rust', keywords: ['rust'] },
    { name: 'PHP', keywords: ['php'] },
    { name: 'Ruby', keywords: ['ruby'] },
    { name: 'Swift', keywords: ['swift'] },
    { name: 'Kotlin', keywords: ['kotlin'] },
    { name: 'SQL', keywords: ['sql', 'mysql', 'postgresql'] },
    { name: 'HTML', keywords: ['html', 'html5'] },
    { name: 'CSS', keywords: ['css', 'css3', 'sass', 'scss'] },
    { name: 'React', keywords: ['react', 'react\\.js', 'reactjs'] },
    { name: 'Angular', keywords: ['angular', 'angularjs'] },
    { name: 'Vue', keywords: ['vue', 'vue\\.js', 'vuejs'] },
    { name: 'Next.js', keywords: ['next\\.js', 'nextjs'] },
    { name: 'Node.js', keywords: ['node\\.js', 'nodejs', '\\bnode\\b'] },
    { name: 'Express', keywords: ['express', 'express\\.js', 'expressjs'] },
    { name: 'NestJS', keywords: ['nestjs'] },
    { name: 'Spring Boot', keywords: ['spring boot', 'springboot'] },
    { name: 'Django', keywords: ['django'] },
    { name: 'Flask', keywords: ['flask'] },
    { name: 'FastAPI', keywords: ['fastapi'] },
    { name: 'Laravel', keywords: ['laravel'] },
    { name: 'Redux', keywords: ['redux', 'redux-toolkit'] },
    { name: 'jQuery', keywords: ['jquery'] },
    { name: 'Tailwind CSS', keywords: ['tailwind', 'tailwindcss'] },
    { name: 'Bootstrap', keywords: ['bootstrap'] },
    { name: 'Material UI', keywords: ['material ui', 'mui'] },
    { name: 'React Native', keywords: ['react native', 'react-native'] },
    { name: 'Flutter', keywords: ['flutter'] },
    { name: 'Android', keywords: ['android'] },
    { name: 'iOS', keywords: ['ios'] },
    { name: 'MySQL', keywords: ['mysql'] },
    { name: 'PostgreSQL', keywords: ['postgresql', 'postgres'] },
    { name: 'MongoDB', keywords: ['mongodb', 'mongo'] },
    { name: 'SQLite', keywords: ['sqlite'] },
    { name: 'Redis', keywords: ['redis'] },
    { name: 'Firebase', keywords: ['firebase'] },
    { name: 'Firestore', keywords: ['firestore'] },
    { name: 'DynamoDB', keywords: ['dynamodb'] },
    { name: 'Docker', keywords: ['docker'] },
    { name: 'Kubernetes', keywords: ['kubernetes', 'k8s'] },
    { name: 'AWS', keywords: ['aws', 'amazon web services'] },
    { name: 'Azure', keywords: ['azure'] },
    { name: 'GCP', keywords: ['gcp', 'google cloud'] },
    { name: 'CI/CD', keywords: ['ci/cd', 'ci-cd', 'jenkins', 'github actions'] },
    { name: 'Git', keywords: ['git', 'github', 'gitlab'] },
    { name: 'Figma', keywords: ['figma'] },
    { name: 'VS Code', keywords: ['vs code', 'vscode'] },
    { name: 'Postman', keywords: ['postman'] },
    { name: 'REST APIs', keywords: ['rest api', 'rest apis', 'restful'] },
    { name: 'GraphQL', keywords: ['graphql'] },
    { name: 'Machine Learning', keywords: ['machine learning', 'deep learning', '\\bml\\b'] },
    { name: 'Data Structures', keywords: ['data structures', 'dsa', 'algorithms'] },
    { name: 'System Design', keywords: ['system design'] },
    { name: 'Microservices', keywords: ['microservices'] }
  ];

  const extractedSkills: string[] = [];
  const lowerText = text.toLowerCase();
  for (const skill of ALL_KNOWN_SKILLS) {
    let matched = false;
    for (const keyword of skill.keywords) {
      const startsWithWordChar = /^[a-zA-Z0-9]/.test(keyword.replace(/\\/g, ''));
      const endsWithWordChar = /[a-zA-Z0-9]$/.test(keyword.replace(/\\/g, ''));
      const leftBoundary = startsWithWordChar ? '\\b' : '';
      const rightBoundary = endsWithWordChar ? '\\b' : '';
      const regex = new RegExp(`${leftBoundary}${keyword}${rightBoundary}`, 'i');
      if (regex.test(lowerText)) {
        matched = true;
        break;
      }
    }
    if (matched) {
      extractedSkills.push(skill.name);
    }
  }

  // State-machine variables
  let currentSection: 'header' | 'summary' | 'skills' | 'experience' | 'projects' | 'education' | 'certifications' | 'other' = 'header';
  const educationList: any[] = [];
  const experienceList: any[] = [];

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

  const schoolKeywords = ['university', 'college', 'institute', 'school', 'academy', 'vidyalaya', 'institution', 'campus', 'polytechnic'];
  const expKeywords = [
    'Intern', 'Developer', 'Engineer', 'Manager', 'Analyst', 'Consultant', 'Architect',
    'Lead', 'Specialist', 'Designer', 'Programmer', 'Administrator', 'Associate', 'Executive'
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Detect section transitions
    if (/^\s*(?:PROFESSIONAL\s+)?(?:SUMMARY|PROFILE|ABOUT\s*ME|OBJECTIVE):?\s*$/i.test(line)) {
      currentSection = 'summary';
      continue;
    }
    if (/^\s*(?:TECHNICAL\s+|SOFT\s+|KEY\s+|CORE\s+)?SKILLS?:?\s*$/i.test(line) || /^\s*EXPERTISE:?\s*$/i.test(line)) {
      currentSection = 'skills';
      continue;
    }
    if (/^\s*(?:PROFESSIONAL\s+|WORK\s+)?EXPERIENCES?:?\s*$/i.test(line) || 
        /^\s*WORK\s+HISTORY:?\s*$/i.test(line) || 
        /^\s*EMPLOYMENT:?\s*$/i.test(line)) {
      currentSection = 'experience';
      continue;
    }
    if (/^\s*(?:ACADEMIC\s+|PERSONAL\s+|RELEVANT\s+)?PROJECTS?:?\s*$/i.test(line)) {
      currentSection = 'projects';
      continue;
    }
    if (/^\s*EDUCATION:?\s*$/i.test(line) || 
        /^\s*ACADEMIC\s+PROFILE:?\s*$/i.test(line) || 
        /^\s*ACADEMICS?:?\s*$/i.test(line)) {
      currentSection = 'education';
      continue;
    }
    if (/^\s*(?:CERTIFICATIONS|CERTIFICATES|COURSES):?\s*$/i.test(line)) {
      currentSection = 'certifications';
      continue;
    }

    // Process Education (allowed globally for high accuracy)
    let processedAsEdu = false;
    for (const eduKey of eduKeywords) {
      const isShort = eduKey.key.length <= 5;
      const escapedKey = eduKey.key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const matchPattern = isShort ? `\\b${escapedKey}\\b` : escapedKey;
      const regex = new RegExp(matchPattern, 'i');
      if (regex.test(line)) {
        processedAsEdu = true;
        const yearMatch = line.match(/\b(20\d{2}|19\d{2})(?:\s*[-–]\s*(20\d{2}|19\d{2}|present))?\b/i);
        let graduationYear = '';
        if (yearMatch) {
          const years = yearMatch[0].match(/\b(20\d{2}|19\d{2})\b/g);
          if (years && years.length > 0) {
            graduationYear = years[years.length - 1]; // Take ending year of range
          }
        }
        if (!graduationYear) graduationYear = '2024';

        let school = '';
        const parts = line.split(/[-–|@]/);

        // 1. Check matching line itself (split by common delimiters)
        for (const part of parts) {
          const cleanPart = part.trim();
          if (cleanPart && !cleanPart.toLowerCase().includes(eduKey.key.toLowerCase())) {
            if (schoolKeywords.some(kw => cleanPart.toLowerCase().includes(kw))) {
              school = stripGpaAndCgpa(
                cleanPart
                  .replace(/[\d]{4}\s*[-–]\s*(\d{4}|present)/gi, '')
                  .replace(/\b(20\d{2}|19\d{2})\b/g, '')
              );
              if (school) break;
            }
          }
        }

        // 2. Check surrounding lines (above or below)
        if (!school) {
          const offsets = [-1, 1, -2, 2];
          for (const offset of offsets) {
            const idx = i + offset;
            if (idx >= 0 && idx < lines.length) {
              const checkLine = lines[idx].trim();
              if (checkLine.length > 5 &&
                  !/^\s*(?:SUMMARY|SKILLS|EXPERIENCE|PROJECTS|EDUCATION|CERTIFICATIONS|CERTIFICATES|ACADEMIC|academics|academic|academics|profile|objective):?\s*$/i.test(checkLine) &&
                  !eduKeywords.some(k => checkLine.toLowerCase().includes(k.key.toLowerCase()))) {
                if (schoolKeywords.some(kw => checkLine.toLowerCase().includes(kw))) {
                  school = stripGpaAndCgpa(
                    checkLine
                      .replace(/[\d]{4}\s*[-–]\s*(\d{4}|present)/gi, '')
                      .replace(/\b(20\d{2}|19\d{2})\b/g, '')
                  );
                  if (school) break;
                }
              }
            }
          }
        }

        // 3. Fallback 1: split parts without school keyword check
        if (!school) {
          for (const part of parts) {
            const cleanPart = part.trim();
            if (cleanPart &&
              !cleanPart.includes(eduKey.key) &&
              !cleanPart.toLowerCase().includes('master') &&
              !cleanPart.toLowerCase().includes('bachelor') &&
              !cleanPart.match(/\b(20\d{2}|19\d{2})\b/)) {
              school = stripGpaAndCgpa(cleanPart);
              break;
            }
          }
        }

        if (!school) school = 'Private Institution';

        if (!educationList.some(e => e.degree === eduKey.name)) {
          educationList.push({
            degree: eduKey.name,
            school: school,
            year: graduationYear
          });
        }
        break; // Match only one education keyword per line
      }
    }

    if (processedAsEdu) continue;

    // Process Experience (allowed except in summary, skills, and certifications sections)
    if (currentSection !== 'summary' && currentSection !== 'skills' && currentSection !== 'certifications') {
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
          const dateMatch = line.match(/\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December|\d{1,2})\s*\/?\s*\d{2,4}\s*[-–to\s]+\s*(?:Present|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December|\d{1,2}\s*\/?\s*\d{2,4}))\b/i);
          const period = dateMatch ? dateMatch[0] : '1 year';

          experienceList.push({
            title,
            company,
            period
          });
        }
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
