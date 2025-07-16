import { generateId } from './_helpers';

export const sampleJobs = [
  {
    id: generateId('job'),
    title: 'Senior Software Engineer',
    company: 'Innovatech Solutions Ltd.',
    location: 'Lagos, Nigeria (Remote options available)',
    type: 'Full-time',
    description: 'We are seeking an experienced Senior Software Engineer to join our dynamic team. You will be responsible for designing, developing, and maintaining high-quality software solutions. Strong experience in React, Node.js, and cloud platforms (AWS/Azure) required.',
    postedDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(),
    requirements: ['5+ years of software development experience', 'Proficiency in JavaScript/TypeScript', 'Experience with microservices architecture', 'Strong problem-solving skills'],
    contactEmail: 'careers@innovatech.ng',
    website: 'https://innovatech.ng',
    postedBy: 'user_002_shane' 
  },
  {
    id: generateId('job'),
    title: 'Digital Marketing Manager',
    company: 'Growth Accelerators Inc.',
    location: 'Abuja, Nigeria',
    type: 'Full-time',
    description: 'Lead our digital marketing efforts! We need a creative and analytical Digital Marketing Manager to develop, implement, and manage marketing campaigns that promote our company and products. Experience with SEO, SEM, social media, and content marketing is crucial.',
    postedDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
    applicationDeadline: new Date(new Date().setDate(new Date().getDate() + 40)).toISOString(),
    requirements: ['3+ years in digital marketing', 'Proven track record of successful campaigns', 'Strong analytical skills and data-driven thinking', 'Excellent communication skills'],
    contactEmail: 'hr@growthaccelerators.com',
    postedBy: 'user_003_olivia'
  }
];