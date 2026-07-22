export const companyTypes = ['Company', 'Startup', 'Agency', 'Other'];
export const departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Customer Success', 'HR', 'Finance', 'Operations', 'Legal', 'Quality Assurance', 'Research & Development', 'Support', 'Other'];
export const industryOptions = ['IT & Software', 'SaaS', 'E-commerce', 'BFSI', 'Healthcare', 'EdTech', 'FinTech', 'Manufacturing', 'Automobile', 'Real Estate', 'Logistics', 'Entertainment', 'Other'];
export const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
export const workModes = ['On-site', 'Remote', 'Hybrid'];
export const experienceLevels = ['Fresher', '0-1 Year', '1-2 Years', '1-3 Years', '2-4 Years', '3-5 Years', '5-8 Years', '8-12 Years', '12-15 Years', '15+ Years'];
export const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Surat', 'Pune', 'Jaipur', 'Remote'];
export const educationOptions = [
  'Any Graduate', 'Graduation Not Required', 'B.Tech/B.E.', 'BCA', 'B.Sc', 'B.Com', 'B.A', 'B.B.A/ B.M.S', 'B.Arch', 'BS - Bachelor', 'B.Sc. - Bachelor', 'Bachelor of Arts', 'B.A - Bachelor',
  'Any Postgraduate', 'Post Graduation Not Required', 'MCA', 'M.Tech', 'MBA/PGDM', 'MS/M.Sc', 'M.Com', 'M.A', 'LLM', 'CA', 'Medical-MS/MD', 'Post Graduate Diploma',
  'Diploma', 'PhD', 'Doctorate Not Required'
];
export const salaryRangesLPA = [
  '1-2 LPA', '2-3 LPA', '3-5 LPA', '4-6 LPA', '5-7 LPA', '7-10 LPA', '10-15 LPA', '15-20 LPA', '20-30 LPA', '30-50 LPA', '50+ LPA', 'Negotiable'
];
export const COMMON_SKILLS = [
  // --- Web & Frontend Development ---
  'React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Next.js', 'Tailwind CSS', 'Angular', 'Vue.js', 'Redux', 'Zustand', 'GraphQL', 'REST APIs', 'Sass', 'Webpack', 'Vite', 'WebSockets', 'Bootstrap',

  // --- Backend & Programming Languages ---
  'Node.js', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Scala', 'Kotlin', 'Swift', 'Objective-C', 'Dart', 'Shell Scripting', 'Perl',

  // --- Databases & Data Engineering ---
  'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'SQLite', 'Oracle SQL', 'Microsoft SQL Server', 'Cassandra', 'DynamoDB', 'Firebase', 'Elasticsearch', 'SQL', 'NoSQL', 'ETL Pipelines', 'Apache Spark', 'Hadoop', 'Apache Kafka', 'Snowflake', 'Google BigQuery', 'Data Warehousing',

  // --- DevOps & Cloud Infrastructure ---
  'AWS', 'Microsoft Azure', 'Google Cloud Platform (GCP)', 'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Jenkins', 'GitHub Actions', 'GitLab CI/CD', 'Linux Administration', 'Nginx', 'Apache', 'Prometheus', 'Grafana', 'ELK Stack', 'Cloudflare', 'Git',

  // --- AI, Machine Learning & Data Science ---
  'PyTorch', 'TensorFlow', 'Keras', 'Scikit-Learn', 'Pandas', 'NumPy', 'Natural Language Processing (NLP)', 'Computer Vision', 'OpenCV', 'Prompt Engineering', 'Large Language Models (LLMs)', 'Deep Learning', 'Neural Networks', 'Hugging Face', 'Reinforcement Learning', 'Vector Databases',

  // --- Cybersecurity & IT Security ---
  'Penetration Testing', 'Ethical Hacking', 'Cryptography', 'Wireshark', 'Metasploit', 'Nessus', 'Firewalls', 'SOC Operations', 'SIEM Tools', 'Incident Response', 'Network Security', 'Application Security', 'IAM (Identity & Access Management)', 'OWASP Top 10',

  // --- Quality Assurance & Testing ---
  'Selenium', 'Cypress', 'Playwright', 'Jest', 'Mocha', 'JUnit', 'PyTest', 'Postman', 'API Testing', 'Manual Testing', 'Automation Testing', 'Load Testing', 'JMeter',

  // --- Design & Creative ---
  'UI/UX Design', 'Figma', 'Adobe XD', 'Sketch', 'Photoshop', 'Illustrator', 'Adobe After Effects', 'Adobe Premiere Pro', 'Blender', '3D Modeling', 'Wireframing', 'Prototyping', 'Motion Graphics', 'Visual Design', 'Typography', 'InDesign',

  // --- Product, Project & Agile Management ---
  'Project Management', 'Product Management', 'Agile Methodologies', 'Scrum', 'Kanban', 'Jira', 'Confluence', 'Trello', 'Product Strategy', 'Roadmap Planning', 'Stakeholder Management', 'System Design', 'Software Architecture',

  // --- Business, Analytics & CRM ---
  'Business Analysis', 'Tableau', 'Power BI', 'Google Analytics', 'Advanced Excel', 'VBA', 'Salesforce', 'HubSpot', 'Financial Modeling', 'Market Research', 'Business Intelligence (BI)',

  // --- Marketing, Branding & Content ---
  'SEO (Search Engine Optimization)', 'SEM (Search Engine Marketing)', 'Google Ads', 'Facebook Ads', 'Copywriting', 'Content Writing', 'Technical Writing', 'Email Marketing', 'Social Media Marketing', 'Brand Strategy', 'Public Relations (PR)', 'Growth Hacking',

  // --- Sales & Customer Success ---
  'Negotiation', 'Cold Calling', 'Lead Generation', 'Account Management', 'Customer Success', 'Customer Support', 'CRM Management', 'Sales Strategy',

  // --- Human Resources & Recruitment ---
  'Talent Acquisition', 'Technical Recruiting', 'Employee Relations', 'Payroll Management', 'Corporate Training', 'Performance Management', 'HRIS Systems',

  // --- Finance, Accounting & Legal ---
  'Accounting', 'Bookkeeping', 'QuickBooks', 'Financial Auditing', 'Tax Compliance', 'Corporate Finance', 'Risk Assessment', 'Contract Negotiation', 'Intellectual Property', 'GDPR Compliance', 'Regulatory Compliance',

  // --- Operations, Supply Chain & Logistics ---
  'Operations Management', 'Procurement', 'Logistics Planning', 'Supply Chain Management', 'Inventory Control',

  // --- Physical Engineering & Hardware ---
  'MATLAB', 'AutoCAD', 'SolidWorks', 'LabVIEW', 'Verilog', 'VHDL', 'FPGA Design', 'ASIC Design', 'PCB Design', 'Microcontrollers', 'Arduino', 'Raspberry Pi', 'Robotics', 'Circuit Design'
];
export const currencies = ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)'];
export const shiftOptions = ['Day Shift', 'Night Shift', 'Rotational', 'Flexible', 'Split Shift'];
export const interviewTypes = ['Virtual / Online', 'Face-to-Face', 'Telephonic', 'Hybrid / Multiple Rounds'];
export const joiningTimelines = ['Immediately', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days', 'More than 3 months'];
export const proficiencyLevels = ['Native / Bilingual', 'Fluent', 'Conversational', 'Basic'];
export const commonInterviewSteps = ['HR Screening', 'Technical Round', 'Managerial Round', 'Assignment / Task', 'Culture Fit', 'Final Verdict'];
export const benefitOptions = [
  'Health Insurance', 'Paid Time Off', 'Work from Home / Remote', 'Flexible Hours',
  'Performance Bonus', 'Learning Stipend', 'Free Meals / Vouchers',
  'Night Shift Allowance', 'Cab Facility / Transport',
  'Relocation Assistance', 'Internet Reimbursement'
];

export const genderOptions = ['Any', 'Male', 'Female', 'Other'];

export const ROLES_TEMPLATES = {
  sde1: {
    title: "Software Development Engineer I (SDE-1)",
    department: "Engineering",
    industry: "IT & Software",
    experienceLevel: "1-3 Years",
    experienceMin: "1",
    experienceMax: "3",
    requiredSkills: ["React", "TypeScript", "Node.js", "SQL", "REST APIs", "Git"],
    education: ["B.Tech/B.E.", "BCA", "MCA"],
    shiftTiming: "Flexible",
    interviewType: "Virtual / Online",
    responsibilities: "• Collaborate with senior engineers to design, build, and maintain frontend & backend features.\n• Write clean, robust, and well-documented TypeScript/JavaScript code.\n• Identify and resolve bugs and performance bottlenecks.\n• Assist in writing unit and integration tests to ensure software reliability.",
    requirements: "• 1-3 years of software engineering experience.\n• Strong foundation in React, Node.js, and relational/non-relational databases.\n• Solid understanding of REST APIs and Git-based version control.\n• Good communication skills and eagerness to learn.",
    benefits: ["Health Insurance", "Paid Time Off", "Flexible Hours", "Learning Stipend", "Internet Reimbursement"],
    salaryCurrency: "INR (₹)",
    salaryMin: "8",
    salaryMax: "15",
    openings: "3",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are an innovative product engineering company building highly-vetted tech platforms. We value code excellence, fast shipping, and technical ownership."
  },
  pm: {
    title: "Associate Product Manager (APM)",
    department: "Product",
    industry: "SaaS",
    experienceLevel: "1-3 Years",
    experienceMin: "1",
    experienceMax: "3",
    requiredSkills: ["Product Roadmap", "Agile Methodologies", "Scrum", "Business Analysis", "Wireframing"],
    education: ["B.Tech/B.E.", "MBA/PGDM"],
    shiftTiming: "Flexible",
    interviewType: "Virtual / Online",
    responsibilities: "• Assist in defining the product roadmap and prioritizing the engineering backlog.\n• Conduct user research, interviews, and market analysis to identify new opportunities.\n• Translate business needs into clear, actionable PRDs and wireframes.\n• Collaborate with engineering, design, and marketing teams to successfully launch features.",
    requirements: "• 1-3 years of product management, business analyst, or system analyst experience.\n• Exceptional analytical, problem-solving, and communication skills.\n• Familiarity with Scrum/Agile development workflows.\n• Ability to make data-driven product decisions.",
    benefits: ["Health Insurance", "Paid Time Off", "Flexible Hours", "Performance Bonus"],
    salaryCurrency: "INR (₹)",
    salaryMin: "10",
    salaryMax: "18",
    openings: "2",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are a user-first SaaS platform dedicated to streamlining workflow automation. We run an agile cross-functional squad focused on customer centric growth."
  },
  da: {
    title: "Data Analyst",
    department: "Operations",
    industry: "EdTech",
    experienceLevel: "1-2 Years",
    experienceMin: "1",
    experienceMax: "2",
    requiredSkills: ["SQL", "Python", "Tableau", "Power BI", "Advanced Excel"],
    education: ["B.Sc", "B.Com", "B.Tech/B.E."],
    shiftTiming: "Day Shift",
    interviewType: "Virtual / Online",
    responsibilities: "• Design, develop, and maintain high-fidelity BI reports and dashboards.\n• Extract, clean, and analyze transactional data to uncover growth opportunities.\n• Present findings and data-driven recommendations to cross-functional stakeholders.\n• Monitor core company KPIs and troubleshoot data pipeline discrepancies.",
    requirements: "• 1-2 years of experience in data analytics or business intelligence roles.\n• Excellent command over SQL (joins, window functions, CTEs) and Python (Pandas/NumPy).\n• Proven experience building reports in Tableau or Power BI.\n• Detail-oriented with a passion for data accuracy.",
    benefits: ["Health Insurance", "Paid Time Off", "Work from Home / Remote", "Learning Stipend"],
    salaryCurrency: "INR (₹)",
    salaryMin: "6",
    salaryMax: "10",
    openings: "4",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are an analytics-focused education technology enterprise analyzing consumer metrics and user behaviors to maximize learning outcomes."
  },
  uiux: {
    title: "UI/UX Designer",
    department: "Design",
    industry: "SaaS",
    experienceLevel: "2-4 Years",
    experienceMin: "2",
    experienceMax: "4",
    requiredSkills: ["UI/UX Design", "Figma", "Wireframing", "Prototyping", "Visual Design"],
    education: ["Any Graduate", "B.Arch", "B.Des"],
    shiftTiming: "Flexible",
    interviewType: "Virtual / Online",
    responsibilities: "• Create intuitive user-centered designs, user flows, sitemaps, and interactive prototypes.\n• Maintain and expand the product design system in Figma.\n• Conduct usability testing and iterate designs based on feedback and analytics.\n• Collaborate with product managers and engineers to ensure designs are built as intended.",
    requirements: "• 2-4 years of experience as a UI/UX Designer with a strong online portfolio.\n• Proficiency in Figma, wireframing, and interactive prototyping.\n• Solid understanding of typography, color theory, layout, and visual hierarchy.\n• Excellent communication skills and teamwork mindset.",
    benefits: ["Health Insurance", "Paid Time Off", "Flexible Hours", "Learning Stipend"],
    salaryCurrency: "INR (₹)",
    salaryMin: "8",
    salaryMax: "16",
    openings: "2",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are a design-led product lab scaling interactive client applications. We believe that stunning interfaces coupled with sleek user dynamics drive user retention."
  },
  devops: {
    title: "DevOps & SRE Engineer",
    department: "Engineering",
    industry: "IT & Software",
    experienceLevel: "3-5 Years",
    experienceMin: "3",
    experienceMax: "5",
    requiredSkills: ["AWS", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "Linux Administration"],
    education: ["B.Tech/B.E.", "MCA"],
    shiftTiming: "Flexible",
    interviewType: "Virtual / Online",
    responsibilities: "• Build, maintain, and optimize robust CI/CD pipelines for deployment automation.\n• Manage and scale cloud infrastructure on AWS utilizing Terraform Infrastructure as Code.\n• Implement logging, monitoring, and alerting configurations across all services.\n• Investigate production incidents and enforce security guidelines and policy controls.",
    requirements: "• 3-5 years of experience in a DevOps, SRE, or Systems Engineering role.\n• Extensive hands-on experience with Docker, Kubernetes, and AWS services.\n• Solid command of shell scripting or programming in Python/Go.\n• Strong problem-solving skills under high-availability environments.",
    benefits: ["Health Insurance", "Paid Time Off", "Flexible Hours", "Internet Reimbursement", "Relocation Assistance"],
    salaryCurrency: "INR (₹)",
    salaryMin: "14",
    salaryMax: "28",
    openings: "2",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We operate a critical software security infrastructure company building multi-cloud deployment platforms. Continuous availability and robust telemetry are our key focus."
  },
  qa: {
    title: "QA Automation Engineer",
    department: "Quality Assurance",
    industry: "SaaS",
    experienceLevel: "2-4 Years",
    experienceMin: "2",
    experienceMax: "4",
    requiredSkills: ["Selenium", "Playwright", "Cypress", "Postman", "API Testing", "Automation Testing"],
    education: ["B.Tech/B.E.", "BCA", "MCA"],
    shiftTiming: "Day Shift",
    interviewType: "Virtual / Online",
    responsibilities: "• Author, execute, and maintain automated test scripts for web applications.\n• Conduct detailed API testing using Postman and custom automation scripts.\n• Track quality assurance metrics, identify software defects, and verify fixes.\n• Integrate automated test suites with our CI/CD pipelines.",
    requirements: "• 2-4 years of professional experience in automated software testing.\n• Strong coding skills in JavaScript/TypeScript, Python, or Java.\n• Solid experience using testing frameworks such as Playwright, Cypress, or Selenium.\n• Understanding of Agile methodologies.",
    benefits: ["Health Insurance", "Paid Time Off", "Flexible Hours", "Performance Bonus"],
    salaryCurrency: "INR (₹)",
    salaryMin: "6",
    salaryMax: "12",
    openings: "3",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are a high-volume fintech platform processing digital payments. Quality engineering, automation test pipelines, and zero-defect tolerances are core to our stack."
  },
  hr: {
    title: "Technical Recruiter / HR Specialist",
    department: "HR",
    industry: "IT & Software",
    experienceLevel: "1-3 Years",
    experienceMin: "1",
    experienceMax: "3",
    requiredSkills: ["Talent Acquisition", "Technical Recruiting", "Negotiation", "Interviewing", "Sourcing"],
    education: ["Any Graduate", "MBA/PGDM"],
    shiftTiming: "Day Shift",
    interviewType: "Virtual / Online",
    responsibilities: "• Source, screen, and recruit top technical talent across engineering and product teams.\n• Coordinate the end-to-end recruitment lifecycle and candidate onboarding flow.\n• Maintain candidate trackers and coordinate interviews with engineering hiring managers.\n• Promote employer branding strategies and participate in career fairs.",
    requirements: "• 1-3 years of technical recruitment experience, ideally in a fast-paced agency or startup.\n• Experience sourcing candidates through LinkedIn Recruiter, GitHub, and job portals.\n• Excellent interpersonal, communication, and negotiation skills.\n• Detail-oriented with strong organizational skills.",
    benefits: ["Health Insurance", "Paid Time Off", "Flexible Hours", "Performance Bonus"],
    salaryCurrency: "INR (₹)",
    salaryMin: "5",
    salaryMax: "10",
    openings: "1",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are a premier technical recruiting firm scaling engineering and product teams for top tier early stage and growth startups."
  },
  sales: {
    title: "Business Development Representative (BDR)",
    department: "Sales",
    industry: "SaaS",
    experienceLevel: "0-1 Year",
    experienceMin: "0",
    experienceMax: "1",
    requiredSkills: ["Lead Generation", "Cold Calling", "Sales Strategy", "CRM Management", "Negotiation"],
    education: ["Any Graduate", "B.B.A/ B.M.S", "B.Com"],
    shiftTiming: "Flexible",
    interviewType: "Virtual / Online",
    responsibilities: "• Identify and source potential leads through cold outreach, email, and social networks.\n• Qualify outbound leads and coordinate introductory calls for senior account executives.\n• Keep clear, comprehensive records of all leads and touches inside the CRM database.\n• Exceed monthly quotas for outbound activity and qualified meetings.",
    requirements: "• 0-1 years of experience in sales or client-facing roles; freshers with strong drive are welcome.\n• Outstanding verbal and written communication and storytelling skills.\n• Ability to handle objections gracefully and maintain high energy levels.\n• Adaptability and eagerness to learn software sales.",
    benefits: ["Health Insurance", "Paid Time Off", "Performance Bonus", "Internet Reimbursement"],
    salaryCurrency: "INR (₹)",
    salaryMin: "4",
    salaryMax: "8",
    openings: "5",
    workMode: "On-site",
    type: "Full-time",
    noticePeriod: "Immediately",
    targetGraduationYears: ["2023", "2024", "2025"],
    languages: [{ name: 'English', proficiency: 'Fluent' }, { name: 'Hindi', proficiency: 'Conversational' }],
    aboutCompany: "We are a high-performing enterprise CRM platform automating business pipelines. We value cold-calling resilience, relationship management, and sales target achievements."
  }
};

