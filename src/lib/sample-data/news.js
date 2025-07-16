import { generateId } from './_helpers';

export const sampleNews = [
  {
    id: generateId('news'),
    title: "University Launches New Research Center for Renewable Energy",
    content: "Our alma mater has taken a significant step towards a sustainable future with the inauguration of the new Advanced Research Center for Renewable Energy. The center aims to foster innovation and collaboration in solar, wind, and bioenergy technologies...",
    author: "University Communications",
    category: "Campus News",
    date: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString(),
    image: "https://source.unsplash.com/random/800x600?university,research",
    tags: ["sustainability", "research", "innovation"],
    published: true,
    createdBy: 'user_001_admin'
  },
  {
    id: generateId('news'),
    title: "Alumnus Dr. Aisha Bello (Class of '98) Receives National Science Award",
    content: "We are proud to announce that Dr. Aisha Bello, an esteemed alumna from the Faculty of Medicine (Class of 1998), has been awarded the National Science Foundation Prize for her groundbreaking research in virology...",
    author: "Alumni Association Press",
    category: "Alumni Achievements",
    date: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
    image: "https://source.unsplash.com/random/800x600?scientist,award",
    tags: ["achievement", "medicine", "research"],
    published: true,
    createdBy: 'user_001_admin'
  }
];