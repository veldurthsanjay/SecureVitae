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
