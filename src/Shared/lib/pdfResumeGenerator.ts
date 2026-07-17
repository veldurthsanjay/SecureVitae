import { jsPDF } from 'jspdf';

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  skills: string[];
  experience: Array<{
    title: string;
    company: string;
    period: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    school: string;
    period: string;
  }>;
  projects?: Array<{
    title: string;
    description: string;
    link?: string;
  }>;
  certifications?: string[];
  isVerified?: boolean;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
}

/**
 * PDF Generation Utility for SecureVitae™ Resumes
 * Support three clean styles: 'classic', 'executive', and 'modern'.
 */
export function generateResumePDF(data: ResumeData, template: 'classic' | 'executive' | 'modern' = 'classic') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  
  let y = 15;

  // Helper: check page bounds and auto-add pages
  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = 18; // reset y for new page
      drawPageBorder();
    }
  };

  // Helper: Draw subtle boundary lines
  const drawPageBorder = () => {
    doc.setDrawColor(241, 245, 249); // slate-100
    doc.setLineWidth(0.3);
    doc.line(margin, margin / 2, pageWidth - margin, margin / 2); // Top thin border line
    doc.line(margin, pageHeight - margin / 2, pageWidth - margin, pageHeight - margin / 2); // Bottom thin line
  };

  // Helper: Add sections headers
  const drawSectionHeader = (title: string, color: [number, number, number] = [16, 185, 129]) => {
    checkPageBreak(12);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(title.toUpperCase(), margin, y);
    
    y += 2;
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  drawPageBorder();

  // --- HEADER SECTION ---
  if (template === 'executive') {
    // Executive Template: Centered header with gold/emerald accents
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // slate-900
    const nameWidth = doc.getTextWidth(data.fullName);
    doc.text(data.fullName, (pageWidth - nameWidth) / 2, y);

    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105); // slate-600
    const headlineText = data.headline || 'Professional Member';
    const hw = doc.getTextWidth(headlineText);
    doc.text(headlineText, (pageWidth - hw) / 2, y);

    y += 5;
    doc.setFontSize(8.5);
    const contactText = `${data.email}   |   ${data.phone}   |   ${data.location}`;
    const cw = doc.getTextWidth(contactText);
    doc.text(contactText, (pageWidth - cw) / 2, y);

    // Dynamic Social Links
    const socials: string[] = [];
    if (data.linkedinUrl) socials.push(`LinkedIn: ${data.linkedinUrl}`);
    if (data.githubUrl) socials.push(`GitHub: ${data.githubUrl}`);
    if (data.portfolioUrl) socials.push(`Portfolio: ${data.portfolioUrl}`);
    
    if (socials.length > 0) {
      y += 4;
      const socialsText = socials.join('   |   ');
      const sw = doc.getTextWidth(socialsText);
      doc.text(socialsText, (pageWidth - sw) / 2, y);
    }

    y += 4;
    // Add verification seal
    if (data.isVerified) {
      const sealText = "✓ SECUREVITAE VERIFIED ACCOUNT";
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(16, 185, 129); // emerald-500
      const sw = doc.getTextWidth(sealText);
      doc.text(sealText, (pageWidth - sw) / 2, y);
    }
    y += 6;
  } else if (template === 'modern') {
    // Modern Template: Top left heavy grid, emerald badge block
    const hasSocials = data.linkedinUrl || data.githubUrl || data.portfolioUrl;
    const bannerHeight = hasSocials ? 48 : 42;
    doc.setFillColor(2, 6, 23); // slate-950 background for top block
    doc.rect(0, 0, pageWidth, bannerHeight, 'F');

    y = 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255); // White
    doc.text(data.fullName, margin, y);

    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(16, 185, 129); // Emerald-500
    doc.text(data.headline || 'Professional Member', margin, y);

    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(`${data.email}    •    ${data.phone}    •    ${data.location}`, margin, y);

    // Dynamic Social Links
    const socials: string[] = [];
    if (data.linkedinUrl) socials.push(`LinkedIn: ${data.linkedinUrl}`);
    if (data.githubUrl) socials.push(`GitHub: ${data.githubUrl}`);
    if (data.portfolioUrl) socials.push(`Portfolio: ${data.portfolioUrl}`);

    if (socials.length > 0) {
      y += 4.5;
      doc.text(socials.join('    •    '), margin, y);
    }

    if (data.isVerified) {
      y += 5;
      doc.setFillColor(16, 185, 129); // Emerald
      doc.roundedRect(margin, y, 36, 4.5, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(255, 255, 255);
      doc.text("✓ VERIFIED CREDENTIALS", margin + 2.5, y + 3.2);
    }

    y = bannerHeight + 6; // Shift content past top header block
  } else {
    // Classic Template: Left-aligned clean typography
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(data.fullName, margin, y);

    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105); // slate-600
    doc.text(data.headline || 'Professional Member', margin, y);

    y += 5;
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(`${data.email}   |   ${data.phone}   |   ${data.location}`, margin, y);

    // Dynamic Social Links
    const socials: string[] = [];
    if (data.linkedinUrl) socials.push(`LinkedIn: ${data.linkedinUrl}`);
    if (data.githubUrl) socials.push(`GitHub: ${data.githubUrl}`);
    if (data.portfolioUrl) socials.push(`Portfolio: ${data.portfolioUrl}`);

    if (socials.length > 0) {
      y += 4;
      doc.text(socials.join('   |   '), margin, y);
    }

    if (data.isVerified) {
      y += 5.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(16, 185, 129); // Emerald
      doc.text("✓ SecureVitae™ Verified Credentials Profile", margin, y);
    }
    y += 6;
  }

  // --- SUMMARY / PROFILE OBJECTIVE ---
  if (data.summary) {
    drawSectionHeader('Summary', template === 'modern' ? [16, 185, 129] : [15, 23, 42]);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85); // slate-700
    
    const lines = doc.splitTextToSize(data.summary, contentWidth);
    checkPageBreak(lines.length * 5);
    doc.text(lines, margin, y);
    y += lines.length * 4.8 + 4;
  }

  // --- WORK EXPERIENCE ---
  if (data.experience && data.experience.length > 0) {
    drawSectionHeader('Work Experience', template === 'modern' ? [16, 185, 129] : [15, 23, 42]);
    data.experience.forEach((job) => {
      // Determine required block height
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const descLines = job.description ? doc.splitTextToSize(job.description, contentWidth - 4) : [];
      const itemHeight = 12 + descLines.length * 4.5;
      
      checkPageBreak(itemHeight);

      // Title & Company
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(job.title, margin, y);
      
      // Period aligned right
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      const pw = doc.getTextWidth(job.period);
      doc.text(job.period, pageWidth - margin - pw, y);

      y += 4.5;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text(job.company, margin, y);

      y += 4;
      if (job.description) {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        descLines.forEach((line: string) => {
          doc.text(`•  ${line}`, margin + 2, y);
          y += 4.2;
        });
      }
      y += 3;
    });
  }

  // --- EDUCATION ---
  if (data.education && data.education.length > 0) {
    drawSectionHeader('Education', template === 'modern' ? [16, 185, 129] : [15, 23, 42]);
    data.education.forEach((edu) => {
      checkPageBreak(12);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(edu.degree, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      const pw = doc.getTextWidth(edu.period);
      doc.text(edu.period, pageWidth - margin - pw, y);

      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(edu.school, margin, y);
      y += 7;
    });
  }

  // --- PROJECTS ---
  if (data.projects && data.projects.length > 0) {
    drawSectionHeader('Projects', template === 'modern' ? [16, 185, 129] : [15, 23, 42]);
    data.projects.forEach((proj) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const descLines = proj.description ? doc.splitTextToSize(proj.description, contentWidth - 4) : [];
      const itemHeight = 10 + descLines.length * 4.5;

      checkPageBreak(itemHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(proj.title, margin, y);

      if (proj.link) {
        y += 4.2;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(16, 185, 129); // emerald
        doc.text(proj.link, margin, y);
      }

      y += 4.2;
      if (proj.description) {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(9);
        descLines.forEach((line: string) => {
          doc.text(`•  ${line}`, margin + 2, y);
          y += 4.2;
        });
      }
      y += 3;
    });
  }

  // --- SKILLS ---
  if (data.skills && data.skills.length > 0) {
    drawSectionHeader('Skills', template === 'modern' ? [16, 185, 129] : [15, 23, 42]);
    
    // Group/render skills as inline tags or bullet list
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);

    let skillLine = '';
    const skillList: string[] = [];
    
    data.skills.forEach((skill) => {
      if (skillLine.length + skill.length > 85) {
        skillList.push(skillLine);
        skillLine = skill;
      } else {
        skillLine += (skillLine ? '   |   ' : '') + skill;
      }
    });
    if (skillLine) skillList.push(skillLine);

    checkPageBreak(skillList.length * 5);
    skillList.forEach((line) => {
      doc.text(line, margin, y);
      y += 5.2;
    });
    y += 2;
  }

  // --- CERTIFICATIONS ---
  if (data.certifications && data.certifications.length > 0) {
    drawSectionHeader('Certifications', template === 'modern' ? [16, 185, 129] : [15, 23, 42]);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);

    checkPageBreak(data.certifications.length * 5);
    data.certifications.forEach((cert) => {
      doc.text(`•  ${cert}`, margin + 2, y);
      y += 4.8;
    });
  }

  // Generate blob url for preview panel or triggers download directly
  return doc;
}
