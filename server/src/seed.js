import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import Admin from './models/Admin.js';
import Content from './models/Content.js';

const starter = {
  settings: {
    name: 'Md Nasim Uddin', brand: 'NASIM.', tagline: 'People. Potential. Progress.',
    role: 'HRM Student & Future People Professional',
    university: 'Islamic University, Kushtia', department: 'Human Resource Management',
    location: 'Kushtia, Bangladesh', email: 'hello@example.com',
    logoText: 'N.', footerText: 'Building meaningful connections and creating better people experiences.',
    copyright: '© {year} Md Nasim Uddin. All rights reserved.',
    socials: [{label:'Facebook',url:'https://facebook.com/'},{label:'LinkedIn',url:'https://linkedin.com/'},{label:'Instagram',url:'https://instagram.com/'}]
  },
  hero: {
    eyebrow: 'WELCOME TO MY WORLD', headline: 'People are the heart\nof every great story.',
    accent: 'I build my story around people.', description: 'I’m Md Nasim Uddin, an enthusiastic Human Resource Management student passionate about people, organizational culture, leadership and continuous learning.',
    image: '', secondaryImage: '', primaryCta: {label:'Explore my journey',href:'#about'},
    secondaryCta: {label:'Let’s connect',href:'#contact'}, availability: 'Open to learning & opportunities',
    orbitLabels: ['PEOPLE FIRST','LEARN · LEAD · GROW','HUMAN POTENTIAL']
  },
  slides: [
    {eyebrow:'MY JOURNEY',title:'Curiosity today.\nLeadership tomorrow.',description:'Exploring the world of people, organizations and possibilities.',image:'',ctaLabel:'Discover more',ctaHref:'#about',enabled:true},
    {eyebrow:'HUMAN RESOURCE MANAGEMENT',title:'Better workplaces\nbegin with people.',description:'Learning how people and purpose shape successful organizations.',image:'',ctaLabel:'My education',ctaHref:'#education',enabled:true}
  ],
  about: {
    eyebrow:'A LITTLE ABOUT ME',title:'I believe every person has a story worth understanding.',
    paragraphs:['I am Md Nasim Uddin, a Human Resource Management student at Islamic University, Kushtia. I enjoy learning about people, workplace culture, communication and the ways organizations help individuals grow.','My goal is to keep learning, build meaningful relationships and turn knowledge into positive impact.'],
    quote:'Great organizations are built when people are empowered to do their best.',
    stats:[{value:'01',label:'Curious mindset'},{value:'∞',label:'Room to grow'},{value:'100%',label:'Commitment to learning'}]
  },
  education: [{institution:'Islamic University, Kushtia',degree:'Bachelor of Business Administration (Honours)',field:'Human Resource Management',period:'Present',description:'Studying the principles of people management, organizational behavior and business.',location:'Kushtia, Bangladesh',current:true}],
  skills: [
    {name:'Communication',level:80,category:'People skills'},{name:'Teamwork',level:85,category:'People skills'},
    {name:'Leadership',level:70,category:'People skills'},{name:'Problem Solving',level:75,category:'Professional skills'},
    {name:'Time Management',level:80,category:'Professional skills'},{name:'Microsoft Office',level:65,category:'Tools'}
  ],
  projects: [],
  gallery: [],
  experience: [],
  achievements: [],
  testimonials: [],
  services: [
    {title:'People & Culture',description:'Interested in the practices that create supportive, productive workplaces.',icon:'✳'},
    {title:'Learning & Development',description:'Passionate about continuous learning, growth and helping people reach potential.',icon:'↗'},
    {title:'Team Collaboration',description:'Enjoy contributing to shared goals through communication and teamwork.',icon:'◎'}
  ]
};
await connectDB();
const email = String(process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD || '';
const name = process.env.SEED_ADMIN_NAME || 'Nasim Admin';
if (!email || !password) {
  console.error('Missing SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD in server/.env');
  await mongoose.disconnect();
  process.exit(1);
}
if (password.length < 12) {
  console.error('SEED_ADMIN_PASSWORD must be at least 12 characters.');
  await mongoose.disconnect();
  process.exit(1);
}
const existingAdmin = await Admin.findOne({});
if (!existingAdmin) {
  await Admin.create({ name, email, password: await bcrypt.hash(password, 12) });
  console.log(`First admin created: ${email}`);
} else {
  console.log(`Admin already exists (${existingAdmin.email}); seed will not create or overwrite another admin.`);
}
for (const [key, value] of Object.entries(starter)) {
  await Content.updateOne({ key }, { $setOnInsert: { value } }, { upsert: true });
}
console.log('Starter portfolio content ready.');
await mongoose.disconnect();
