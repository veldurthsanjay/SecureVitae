export const LOCATIONS = Array.from(new Set([
  "Remote", "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune", "Kolkata", "Gurgaon", "Noida",
  "Ahmedabad", "Jaipur", "Surat", "Lucknow", "Indore", "Chandigarh", "Coimbatore", "Kochi", "Nagpur", "Bhubaneswar",
  "Visakhapatnam", "Thane", "Bhopal", "Visakhapatnam", "Pimpri-Chinchwad", "Patna", "Vadodara", "Ghaziabad", "Ludhiana", "Agra",
  "Nashik", "Faridabad", "Meerut", "Rajkot", "Kalyan-Dombivli", "Vasai-Virar", "Varanasi", "Srinagar", "Aurangabad", "Dhanbad",
  "Amritsar", "Navi Mumbai", "Allahabad", "Ranchi", "Howrah", "Jabalpur", "Gwalior", "Vijayawada", "Jodhpur", "Madurai",
  "Raipur", "Kota", "Guwahati", "Agartala", "Aizawl", "Amaravati", "Andaman", "Arunachal", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra", "Daman", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal", "Jammu",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal", "International", "USA", "UK", "Canada", "Germany", "Singapore", "Australia", "Dubai", "Japan"
]));

export const ROLES = Array.from(new Set([
  // --- Modern Software Engineering & Development ---
  'Software Engineer', 'Senior Software Engineer', 'Lead Software Engineer', 'Principal Software Engineer', 'Staff Software Engineer',
  'Frontend Developer', 'Senior Frontend Developer', 'Backend Developer', 'Senior Backend Developer', 'Full Stack Developer', 'Senior Full Stack Developer',
  'React Developer', 'Angular Developer', 'Vue Developer', 'Node.js Developer', 'Python Developer', 'Java Developer', 'C++ Developer', 'C# Developer',
  'PHP Developer', 'Ruby on Rails Developer', 'Go Developer', 'Rust Developer', '.NET Developer', 'Embedded Systems Engineer', 'Firmware Engineer',
  'Kernel Engineer', 'Web3 Developer', 'Blockchain Engineer', 'Smart Contract Developer', 'Mobile App Developer', 'Android Developer', 'iOS Developer',
  'Flutter Developer', 'React Native Developer', 'Xamarin Developer', 'API Developer', 'Low-Code Developer', 'No-Code Developer', 'WordPress Developer',

  // --- AI, Machine Learning, Data Science & Analytics ---
  'AI Engineer', 'Machine Learning Engineer', 'Deep Learning Engineer', 'NLP Engineer', 'Computer Vision Engineer', 'Prompt Engineer',
  'AI Research Scientist', 'Data Scientist', 'Senior Data Scientist', 'Lead Data Scientist', 'Data Analyst', 'Senior Data Analyst',
  'Business Intelligence Analyst', 'BI Developer', 'Data Engineer', 'Senior Data Engineer', 'Analytics Engineer', 'MLOps Engineer',
  'Data Warehouse Architect', 'Big Data Engineer', 'Database Developer', 'Data Governance Specialist', 'Quantitative Analyst',

  // --- DevOps, Cloud & Infrastructure ---
  'DevOps Engineer', 'Senior DevOps Engineer', 'Site Reliability Engineer (SRE)', 'SRE Manager', 'Cloud Engineer', 'Senior Cloud Engineer',
  'Cloud Solutions Architect', 'Infrastructure Engineer', 'Platform Engineer', 'Release Engineer', 'Systems Engineer', 'Cloud Architect',
  'Virtualization Specialist', 'Build and Release Engineer', 'DevSecOps Engineer',

  // --- Cybersecurity & IT Security ---
  'Cybersecurity Analyst', 'Security Engineer', 'Senior Security Engineer', 'Ethical Hacker', 'Penetration Tester', 'Vulnerability Assessor',
  'Security Operations Center (SOC) Analyst', 'Information Security Specialist', 'Security Architect', 'Cryptographer', 'Incident Responder',
  'Compliance Auditor', 'Threat Intelligence Analyst', 'Chief Information Security Officer (CISO)',

  // --- Traditional IT & Network Administration ---
  'Network Engineer', 'Network Administrator', 'Systems Administrator', 'Linux System Administrator', 'Windows System Administrator',
  'Database Administrator (DBA)', 'IT Support Specialist', 'Technical Support Engineer', 'Desktop Support Technician', 'Helpdesk Analyst',
  'IT Operations Manager', 'IT Director', 'Chief Information Officer (CIO)', 'Chief Technology Officer (CTO)',
  'Mainframe Programmer', 'COBOL Programmer', 'Systems Programmer', 'Webmaster', 'Telecom Engineer', 'Network Operations Specialist',

  // --- Quality Assurance & Software Testing ---
  'QA Engineer', 'Senior QA Engineer', 'Automation Tester', 'Manual Tester', 'QA Analyst', 'Software Development Engineer in Test (SDET)',
  'Performance Tester', 'Security Tester', 'QA Lead', 'QA Director',

  // --- Creative, User Experience & Design ---
  'UI Designer', 'UX Designer', 'UI/UX Designer', 'Product Designer', 'Senior Product Designer', 'Graphic Designer', 'Senior Graphic Designer',
  'Visual Designer', 'Brand Designer', 'Motion Designer', 'AR/VR Designer', 'Interaction Designer', 'Web Designer', '3D Modeler', 'Animator',
  'Illustrator', 'Art Director', 'Creative Director', 'Video Editor', 'UX Researcher', 'UX Writer',

  // --- Product, Program & Project Management ---
  'Product Manager', 'Associate Product Manager', 'Senior Product Manager', 'Principal Product Manager', 'Director of Product', 'Chief Product Officer (CPO)',
  'Project Manager', 'Senior Project Manager', 'Program Manager', 'Technical Program Manager (TPM)', 'Portfolio Manager',
  'Scrum Master', 'Agile Coach', 'Delivery Manager', 'Business Analyst', 'Senior Business Analyst', 'Business Systems Analyst',

  // --- Executive & Leadership ---
  'Chief Executive Officer (CEO)', 'Chief Operating Officer (COO)', 'Chief Financial Officer (CFO)', 'Chief Marketing Officer (CMO)',
  'Vice President of Engineering', 'Director of Engineering', 'Engineering Manager', 'General Manager', 'Managing Director', 'Executive Director',

  // --- Sales, Business Development & Partnerships ---
  'Sales Executive', 'Sales Manager', 'Director of Sales', 'Business Development Executive', 'Business Development Manager (BDM)',
  'Account Executive (AE)', 'Senior Account Executive', 'Sales Development Representative (SDR)', 'Business Development Representative (BDR)',
  'Account Manager', 'Key Account Manager', 'Partner Manager', 'Presales Consultant', 'Solutions Engineer', 'Technical Account Manager',
  'Customer Success Manager (CSM)', 'Customer Success Specialist', 'Customer Support Executive', 'Customer Service Representative',

  // --- Marketing, Branding & PR ---
  'Marketing Executive', 'Marketing Manager', 'Digital Marketing Specialist', 'Growth Hacker', 'Performance Marketer', 'Growth Marketer',
  'SEO Specialist', 'Search Engine Marketing (SEM) Specialist', 'Social Media Manager', 'Content Writer', 'Copywriter', 'Technical Writer',
  'Brand Manager', 'Public Relations (PR) Specialist', 'Communications Manager', 'Email Marketer', 'Marketing Operations Manager',
  'Content Strategist', 'Event Coordinator', 'Media Planner',

  // --- HR, People Operations & Recruiting ---
  'HR Executive', 'HR Manager', 'Director of Human Resources', 'Chief People Officer', 'HR Business Partner (HRBP)', 'HR Generalist',
  'Talent Acquisition Specialist', 'Recruiter', 'Technical Recruiter', 'Headhunter', 'Compensation & Benefits Specialist',
  'Payroll Specialist', 'Employee Relations Specialist', 'Training & Development Manager', 'Instructional Designer',

  // --- Finance, Accounting & Investments ---
  'Finance Executive', 'Finance Manager', 'Accountant', 'Senior Accountant', 'Chartered Accountant (CA)', 'Certified Public Accountant (CPA)',
  'Bookkeeper', 'Financial Analyst', 'Senior Financial Analyst', 'Investment Banker', 'Venture Capital Analyst', 'Auditor',
  'Internal Auditor', 'Tax Consultant', 'Treasury Manager', 'Actuary', 'Underwriter', 'Billing Analyst',

  // --- Legal, Compliance & Policy ---
  'Legal Advisor', 'Corporate Counsel', 'General Counsel', 'Paralegal', 'Legal Assistant', 'Compliance Officer', 'Compliance Manager',
  'Data Protection Officer (DPO)', 'Patent Attorney', 'Contract Administrator',

  // --- Operations, Logistics & Supply Chain ---
  'Operations Executive', 'Operations Manager', 'Director of Operations', 'Supply Chain Manager', 'Procurement Specialist', 'Buyer',
  'Logistics Coordinator', 'Logistics Manager', 'Inventory Specialist', 'Warehouse Manager', 'Demand Planner',

  // --- Engineering (Mechanical, Electrical, Civil, etc.) ---
  'Mechanical Engineer', 'Senior Mechanical Engineer', 'Electrical Engineer', 'Senior Electrical Engineer', 'Civil Engineer',
  'Structural Engineer', 'Chemical Engineer', 'Industrial Engineer', 'CAD Draftsman', 'CAD Designer', 'Hardware Engineer',
  'ASIC Design Engineer', 'FPGA Engineer', 'VLSI Design Engineer', 'PCB Layout Engineer', 'Robotics Engineer', 'Project Engineer',

  // --- Healthcare, Administration & Other Traditional Sectors ---
  'Healthcare Administrator', 'Medical Representative', 'Medical Transcriptionist', 'Clinical Research Associate',
  'Office Administrator', 'Office Manager', 'Executive Assistant', 'Administrative Assistant', 'Receptionist', 'Facilities Manager',
  'Teacher', 'Instructor', 'Corporate Trainer', 'Store Manager', 'Retail Associate', 'Store Operations Manager'
]));
