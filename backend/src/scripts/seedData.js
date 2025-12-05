import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Project from '../models/Project.js';
import WorkOpportunity from '../models/WorkOpportunity.js';
import GDRoom from '../models/GDRoom.js';
import Internship from '../models/Internship.js';
import VolunteerProject from '../models/VolunteerProject.js';
import Funding from '../models/Funding.js';
import Pitch from '../models/Pitch.js';
import bcrypt from 'bcryptjs';

dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Sample user IDs (will be set after creating users)
let expertId, startupId, vcId;

const seedUsers = async () => {
  console.log('🌱 Seeding users...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Expert user
  const expert = await User.create({
    username: 'john_expert',
    email: 'john@expert.com',
    password: hashedPassword,
    role: 'expert',
    industryType: 'Technology',
    domains: ['Web Development', 'Mobile Apps', 'AI/ML'],
    skills: ['React', 'Node.js', 'Python', 'MongoDB', 'TensorFlow'],
    expertiseLevel: 'professional',
    tools: ['VS Code', 'Git', 'Docker', 'Figma']
  });
  expertId = expert._id;

  // Create Startup user
  const startup = await User.create({
    username: 'techstart_co',
    email: 'founder@techstart.com',
    password: hashedPassword,
    role: 'startup',
    industryRelated: 'Technology',
    domains: ['SaaS', 'AI', 'EdTech'],
    companySize: 15
  });
  startupId = startup._id;

  // Create VC user
  const vc = await User.create({
    username: 'vc_capital',
    email: 'investor@vc.com',
    password: hashedPassword,
    role: 'vc',
    investmentSectors: ['Technology', 'Healthcare', 'Fintech'],
    investmentExperience: 10
  });
  vcId = vc._id;

  console.log('✅ Users created');
};

const seedProjects = async () => {
  console.log('🌱 Seeding projects...');

  await Project.create([
    {
      owner: expertId,
      title: 'E-Commerce Platform',
      description: 'Building a modern e-commerce platform with React and Node.js',
      requiredSkills: ['React', 'Node.js', 'MongoDB'],
      budget: 5000,
      deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      category: 'Web Development',
      status: 'active'
    },
    {
      owner: expertId,
      title: 'Mobile Fitness App',
      description: 'React Native app for fitness tracking',
      requiredSkills: ['React Native', 'Firebase'],
      budget: 3000,
      deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      category: 'Mobile Development',
      status: 'completed'
    }
  ]);

  console.log('✅ Projects created');
};

const seedWorkOpportunities = async () => {
  console.log('🌱 Seeding work opportunities...');

  await WorkOpportunity.create([
    {
      postedBy: startupId,
      title: 'Frontend Developer Needed',
      description: 'Looking for an experienced React developer for a 3-month project',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS'],
      industry: 'Technology',
      domain: 'Web Development',
      location: 'Remote',
      type: 'contract',
      budget: { min: 4000, max: 6000 },
      duration: '3 months',
      status: 'open'
    },
    {
      postedBy: startupId,
      title: 'Full Stack Developer',
      description: 'Build and maintain our SaaS platform',
      requiredSkills: ['Node.js', 'React', 'PostgreSQL'],
      industry: 'Technology',
      domain: 'SaaS',
      location: 'New York, NY',
      type: 'full-time',
      budget: { min: 80000, max: 120000 },
      duration: 'Permanent',
      status: 'open'
    },
    {
      postedBy: startupId,
      title: 'UI/UX Designer',
      description: 'Design modern user interfaces for our mobile app',
      requiredSkills: ['Figma', 'Adobe XD', 'UI Design'],
      industry: 'Technology',
      domain: 'Design',
      location: 'Remote',
      type: 'freelance',
      budget: { min: 3000, max: 5000 },
      duration: '2 months',
      status: 'open'
    }
  ]);

  console.log('✅ Work opportunities created');
};

const seedGDRooms = async () => {
  console.log('🌱 Seeding GD rooms...');

  await GDRoom.create([
    {
      host: expertId,
      topic: 'AI in Healthcare - Future Trends',
      description: 'Discussing the impact of artificial intelligence on healthcare systems',
      maxParticipants: 15,
      scheduledTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'open'
    },
    {
      host: startupId,
      topic: 'Startup Funding Strategies',
      description: 'Learn about different funding options for early-stage startups',
      maxParticipants: 20,
      scheduledTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'open'
    },
    {
      host: vcId,
      topic: 'Tech Trends 2025',
      description: 'Exploring emerging technologies and investment opportunities',
      maxParticipants: 25,
      scheduledTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'open'
    }
  ]);

  console.log('✅ GD rooms created');
};

const seedInternships = async () => {
  console.log('🌱 Seeding internships...');

  await Internship.create([
    {
      company: startupId,
      title: 'Software Engineering Intern',
      description: 'Work on cutting-edge projects with our engineering team',
      requiredSkills: ['JavaScript', 'React', 'Git'],
      domain: 'Web Development',
      location: 'San Francisco, CA',
      duration: '3 months',
      stipend: 2000,
      startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'open'
    },
    {
      company: startupId,
      title: 'Data Science Intern',
      description: 'Analyze user data and build predictive models',
      requiredSkills: ['Python', 'Pandas', 'Machine Learning'],
      domain: 'Data Science',
      location: 'Remote',
      duration: '6 months',
      stipend: 2500,
      startDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'open'
    }
  ]);

  console.log('✅ Internships created');
};

const seedVolunteerProjects = async () => {
  console.log('🌱 Seeding volunteer projects...');

  await VolunteerProject.create([
    {
      organization: expertId,
      title: 'Build Website for Local Charity',
      description: 'Help a non-profit organization build their online presence',
      cause: 'Education',
      requiredSkills: ['HTML', 'CSS', 'JavaScript'],
      location: 'Remote',
      duration: '1 month',
      commitment: '5 hours/week',
      status: 'open'
    },
    {
      organization: expertId,
      title: 'Teach Coding to Underprivileged Kids',
      description: 'Volunteer as a coding instructor for kids in underserved communities',
      cause: 'Education',
      requiredSkills: ['Python', 'Teaching'],
      location: 'New York, NY',
      duration: '3 months',
      commitment: '4 hours/week',
      status: 'open'
    },
    {
      organization: startupId,
      title: 'Environmental Data Analysis',
      description: 'Analyze environmental data to support conservation efforts',
      cause: 'Environment',
      requiredSkills: ['Python', 'Data Analysis'],
      location: 'Remote',
      duration: '2 months',
      commitment: '6 hours/week',
      status: 'open'
    }
  ]);

  console.log('✅ Volunteer projects created');
};

const seedFunding = async () => {
  console.log('🌱 Seeding funding records...');

  await Funding.create([
    {
      investor: vcId,
      startup: startupId,
      amount: 500000,
      terms: '10% equity stake, Series A funding',
      note: 'Excited to partner with your team',
      status: 'completed'
    },
    {
      investor: vcId,
      startup: startupId,
      amount: 250000,
      terms: '5% equity, Seed round',
      note: 'Early-stage investment',
      status: 'completed'
    }
  ]);

  console.log('✅ Funding records created');
};

const seedPitches = async () => {
  console.log('🌱 Seeding pitches...');

  await Pitch.create([
    {
      startup: startupId,
      vc: vcId,
      pitchDeckURL: 'https://example.com/pitch-deck.pdf',
      amountRequested: 1000000,
      briefDescription: 'Seeking Series B funding to scale our SaaS platform across North America',
      status: 'under-review'
    }
  ]);

  console.log('✅ Pitches created');
};

// Main seed function
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Project.deleteMany({});
    await WorkOpportunity.deleteMany({});
    await GDRoom.deleteMany({});
    await Internship.deleteMany({});
    await VolunteerProject.deleteMany({});
    await Funding.deleteMany({});
    await Pitch.deleteMany({});
    console.log('✅ Existing data cleared');

    // Seed all collections
    await seedUsers();
    await seedProjects();
    await seedWorkOpportunities();
    await seedGDRooms();
    await seedInternships();
    await seedVolunteerProjects();
    await seedFunding();
    await seedPitches();

    console.log('🎉 Database seeded successfully!');
    console.log('\nTest Accounts:');
    console.log('Expert: john@expert.com / password123');
    console.log('Startup: founder@techstart.com / password123');
    console.log('VC: investor@vc.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
