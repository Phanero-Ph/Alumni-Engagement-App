import { generateId } from './_helpers';

export const sampleEvents = [
  {
    id: generateId('event'),
    title: 'Annual Alumni Homecoming Gala',
    date: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
    time: '18:00',
    location: 'University Grand Hall',
    description: 'Join us for a night of celebration, networking, and entertainment as we welcome back our esteemed alumni. Featuring guest speakers, awards, and a live band.',
    type: 'Gala',
    capacity: 500,
    registrationDeadline: new Date(new Date().setDate(new Date().getDate() + 23)).toISOString(),
    tags: ['Networking', 'Social', 'Formal'],
    image: 'https://source.unsplash.com/random/800x600?gala,event',
    organizer: 'Alumni Association',
    contactEmail: 'events@alumni.edu',
    attendees: [
      { userId: 'user_002_shane', name: 'Shane Williams', email: 'shane.williams@example.com', checkedIn: false },
      { userId: 'user_003_olivia', name: 'Olivia Chen', email: 'olivia.chen@example.com', checkedIn: false }
    ],
    guests: [],
    createdBy: 'user_001_admin'
  },
  {
    id: generateId('event'),
    title: 'Tech Innovators Workshop',
    date: new Date(new Date().setDate(new Date().getDate() + 60)).toISOString(),
    time: '10:00',
    location: 'Tech Hub Auditorium',
    description: 'A hands-on workshop for alumni in the tech industry. Explore the latest trends in AI, blockchain, and cybersecurity with industry experts.',
    type: 'Workshop',
    capacity: 100,
    registrationDeadline: new Date(new Date().setDate(new Date().getDate() + 50)).toISOString(),
    tags: ['Technology', 'Workshop', 'Professional Development'],
    image: 'https://source.unsplash.com/random/800x600?technology,workshop',
    organizer: 'Faculty of Science Alumni Chapter',
    contactEmail: 'tech.events@alumni.edu',
    attendees: [],
    guests: [],
    createdBy: 'user_001_admin'
  },
  {
    id: generateId('event'),
    title: 'Past Event: Career Fair 2024',
    date: new Date(new Date().setDate(new Date().getDate() - 90)).toISOString(),
    time: '09:00',
    location: 'University Sports Complex',
    description: 'Our annual career fair connecting alumni with leading employers. A great opportunity for job seekers and recruiters.',
    type: 'Career Fair',
    capacity: 1000,
    registrationDeadline: new Date(new Date().setDate(new Date().getDate() - 100)).toISOString(),
    tags: ['Career', 'Networking', 'Jobs'],
    image: 'https://source.unsplash.com/random/800x600?career,fair',
    organizer: 'Career Services & Alumni Association',
    contactEmail: 'careers@alumni.edu',
    attendees: [
       { userId: 'user_002_shane', name: 'Shane Williams', email: 'shane.williams@example.com', checkedIn: true },
    ],
    guests: [],
    createdBy: 'user_001_admin'
  }
];