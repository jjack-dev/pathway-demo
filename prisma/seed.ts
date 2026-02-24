import 'dotenv/config';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import bcrypt from 'bcryptjs';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE profiles, organizations, skills, pathway_templates CASCADE
  `);

  // ── Profiles ──────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('password123', 10);

  const maria = await prisma.profile.create({
    data: {
      email: 'seeker@gmail.com',
      passwordHash: hashedPassword,
      firstName: 'Maria',
      lastName: 'Gonzalez',
      role: 'job_seeker',
      onboardingStatus: 'completed',
      profileCompletion: 75,
      jobSeekerProfile: {
        create: {
          headline: 'Student at UTRGV',
          locationCity: 'Edinburg',
          locationState: 'TX',
          locationZip: '78539',
          currentGoal: 'Data Analyst',
          goalSalary: '$45k - $60k',
        },
      },
      preferences: {
        create: {
          preferredCities: ['McAllen', 'Edinburg', 'Brownsville'],
          preferredZips: ['78501', '78539', '78520'],
          industries: ['Healthcare', 'Technology', 'Finance'],
          goals: ['Data Analyst'],
          roleInterests: ['Data Entry', 'Junior Analyst'],
        },
      },
      notificationSettings: {
        create: {
          jobMatches: true,
          eventReminders: true,
          pathwayUpdates: true,
          messages: true,
          marketing: false,
        },
      },
    },
  });

  const employer = await prisma.profile.create({
    data: {
      email: 'employer@rgvpathways.org',
      passwordHash: hashedPassword,
      firstName: 'Carlos',
      lastName: 'Reyes',
      role: 'employer',
      onboardingStatus: 'completed',
      profileCompletion: 100,
    },
  });

  // ── Skills ────────────────────────────────────────────────────
  const skillData = [
    { name: 'Excel', category: 'tool' as const },
    { name: 'Python', category: 'technical' as const },
    { name: 'Bilingual', category: 'language' as const },
    { name: 'Data Entry', category: 'tool' as const },
    { name: 'Customer Service', category: 'soft' as const },
    { name: 'JavaScript', category: 'technical' as const },
    { name: 'React', category: 'technical' as const },
    { name: 'CSS', category: 'technical' as const },
    { name: 'Spanish', category: 'language' as const },
    { name: 'Excel Formulas', category: 'tool' as const },
    { name: 'Data Visualization', category: 'technical' as const },
    { name: 'Pivot Tables', category: 'tool' as const },
    { name: 'SQL', category: 'technical' as const },
    { name: 'Medical Terminology', category: 'technical' as const },
  ];

  const skills: Record<string, string> = {};
  for (const s of skillData) {
    const skill = await prisma.skill.create({ data: s });
    skills[s.name] = skill.id;
  }

  // Assign skills to Maria
  const mariaSkills = ['Excel', 'Python', 'Bilingual', 'Data Entry', 'Customer Service'];
  for (const name of mariaSkills) {
    await prisma.userSkill.create({
      data: {
        profileId: maria.id,
        skillId: skills[name],
        level: name === 'Excel' ? 'intermediate' : 'beginner',
        verified: false,
      },
    });
  }

  // ── Organizations ─────────────────────────────────────────────
  const valleyMedical = await prisma.organization.create({
    data: {
      name: 'Valley Medical Center',
      slug: 'valley-medical-center',
      logo: null,
      industry: 'Healthcare',
      locationCity: 'McAllen',
      locationState: 'TX',
      locationZip: '78501',
      verified: true,
      orgTypes: ['employer'],
      enableInAppApplications: true,
      members: { create: { profileId: employer.id, role: 'owner' } },
    },
  });

  const rgvTech = await prisma.organization.create({
    data: {
      name: 'RGV Tech Solutions',
      slug: 'rgv-tech-solutions',
      logo: null,
      industry: 'Technology',
      locationCity: 'Edinburg',
      locationState: 'TX',
      locationZip: '78539',
      verified: true,
      orgTypes: ['employer'],
      enableInAppApplications: true,
    },
  });

  const borderBank = await prisma.organization.create({
    data: {
      name: 'Border Bank',
      slug: 'border-bank',
      logo: null,
      industry: 'Finance',
      locationCity: 'Brownsville',
      locationState: 'TX',
      locationZip: '78520',
      verified: true,
      orgTypes: ['employer'],
      enableInAppApplications: false,
    },
  });

  const stc = await prisma.organization.create({
    data: {
      name: 'South Texas College',
      slug: 'south-texas-college',
      logo: null,
      industry: 'Education',
      locationCity: 'McAllen',
      locationState: 'TX',
      locationZip: '78501',
      verified: true,
      orgTypes: ['training_provider', 'event_facilitator'],
      enableInAppApplications: false,
      trainingProviderStatus: 'approved',
    },
  });

  // ── Jobs ──────────────────────────────────────────────────────
  const job1 = await prisma.job.create({
    data: {
      orgId: valleyMedical.id,
      createdById: employer.id,
      title: 'Data Entry Specialist',
      description: "We're looking for a detail-oriented professional to join our growing team. You'll be responsible for maintaining accurate records, processing data efficiently, and supporting our operations team.",
      locationCity: 'McAllen',
      locationState: 'TX',
      locationZip: '78501',
      type: 'full_time',
      workSetting: 'on_site',
      salaryMin: 15,
      salaryMax: 18,
      salaryPeriod: 'hourly',
      status: 'published',
      requirements: [
        'High school diploma or equivalent',
        'Proficiency in Microsoft Excel',
        'Bilingual (English/Spanish) preferred',
        'Strong attention to detail',
        'Ability to work in a fast-paced environment',
      ],
      benefits: ['Health Insurance', '401(k)', 'PTO', 'Training Programs', 'Growth Opportunities'],
      isRemote: false,
      postedAt: new Date(),
      skills: {
        create: [
          { skillId: skills['Excel'] },
          { skillId: skills['Bilingual'] },
          { skillId: skills['Data Entry'] },
          { skillId: skills['Medical Terminology'] },
        ],
      },
    },
  });

  const job2 = await prisma.job.create({
    data: {
      orgId: rgvTech.id,
      createdById: employer.id,
      title: 'Junior Web Developer',
      description: 'Join our development team building modern web applications for Valley businesses.',
      locationCity: 'Edinburg',
      locationState: 'TX',
      locationZip: '78539',
      type: 'full_time',
      workSetting: 'hybrid',
      salaryMin: 22,
      salaryMax: 28,
      salaryPeriod: 'hourly',
      status: 'published',
      requirements: ['JavaScript proficiency', 'React experience', 'CSS/HTML skills'],
      benefits: ['Health Insurance', 'Remote Fridays', 'Learning Budget'],
      isRemote: false,
      postedAt: new Date(),
      skills: {
        create: [
          { skillId: skills['JavaScript'] },
          { skillId: skills['React'] },
          { skillId: skills['CSS'] },
        ],
      },
    },
  });

  const job3 = await prisma.job.create({
    data: {
      orgId: borderBank.id,
      createdById: employer.id,
      title: 'Customer Service Rep',
      description: 'Provide excellent customer service to our banking clients in the Brownsville area.',
      locationCity: 'Brownsville',
      locationState: 'TX',
      locationZip: '78520',
      type: 'part_time',
      workSetting: 'on_site',
      salaryMin: 14,
      salaryMax: 16,
      salaryPeriod: 'hourly',
      status: 'published',
      requirements: ['Bilingual English/Spanish', 'Customer service experience'],
      benefits: ['Flexible Schedule', 'Employee Banking Perks'],
      isRemote: false,
      postedAt: new Date(),
      skills: {
        create: [
          { skillId: skills['Spanish'] },
          { skillId: skills['Customer Service'] },
        ],
      },
    },
  });

  // ── Training Programs ─────────────────────────────────────────
  const training1 = await prisma.trainingProgram.create({
    data: {
      orgId: stc.id,
      title: 'Excel Certification Program',
      description: "This comprehensive program will equip you with the essential skills needed for entry-level positions in data analysis and administration.",
      durationValue: 2,
      durationUnit: 'weeks',
      costAmount: 0,
      isFree: true,
      financialAid: true,
      mode: 'online',
      image: null,
      careerOutcome: 'Data Entry Positions',
      prerequisites: ['Basic computer skills', 'High school diploma or equivalent'],
      curriculum: [
        'Excel fundamentals and navigation',
        'Formulas and functions',
        'Data formatting and visualization',
        'Pivot tables and data analysis',
        'Charts and graphs',
        'Final project and certification exam',
      ],
      rating: 4.8,
      enrolled: 1234,
      completionRate: 92,
      skills: {
        create: [
          { skillId: skills['Excel Formulas'] },
          { skillId: skills['Data Visualization'] },
          { skillId: skills['Pivot Tables'] },
        ],
      },
      relatedJobs: { create: [{ jobId: job1.id }] },
    },
  });

  // ── Events ────────────────────────────────────────────────────
  await prisma.event.createMany({
    data: [
      {
        orgId: rgvTech.id,
        title: 'RGV Tech Meetup',
        description: 'Monthly meetup for tech professionals in the Rio Grande Valley. Network with developers, designers, and entrepreneurs.',
        category: 'meetup',
        startAt: new Date('2026-03-15T18:00:00'),
        venueName: 'Brownsville Convention Center',
        address: '1 Convention Center Blvd, Brownsville, TX',
        locationCity: 'Brownsville',
        locationState: 'TX',
        lat: 25.9017,
        lng: -97.4975,
        attendeeCount: 42,
      },
      {
        orgId: stc.id,
        title: 'Career Fair 2026',
        description: 'Connect with top employers in healthcare, tech, finance, and more. Bring your resume!',
        category: 'career_fair',
        startAt: new Date('2026-03-20T10:00:00'),
        endAt: new Date('2026-03-20T16:00:00'),
        venueName: 'UTRGV Edinburg Campus',
        address: '1201 W University Dr, Edinburg, TX',
        locationCity: 'Edinburg',
        locationState: 'TX',
        lat: 26.3045,
        lng: -98.1726,
        attendeeCount: 156,
      },
      {
        orgId: stc.id,
        title: 'Excel Workshop',
        description: 'Free hands-on workshop covering advanced Excel formulas, pivot tables, and data visualization.',
        category: 'workshop',
        startAt: new Date('2026-03-22T14:00:00'),
        venueName: 'South Texas College',
        address: '3201 W Pecan Blvd, McAllen, TX',
        locationCity: 'McAllen',
        locationState: 'TX',
        lat: 26.2346,
        lng: -98.2742,
        attendeeCount: 28,
      },
    ],
  });

  // ── Pathway Template ──────────────────────────────────────────
  const pathway = await prisma.pathwayTemplate.create({
    data: {
      title: 'Data Analyst Track',
      description: 'From entry-level to data analyst in the Rio Grande Valley',
      targetSalary: '$35/hr',
      timelineText: '12-18 months',
      openingsCount: 45,
      steps: {
        create: [
          { orderIndex: 0, type: 'foundation', title: 'Foundation', subtitle: 'Current Position — Retail Associate' },
          { orderIndex: 1, type: 'training', title: 'Core Skills', subtitle: 'Excel Certification — 2 weeks, Free' },
          { orderIndex: 2, type: 'job', title: 'Entry Level', subtitle: 'Data Entry Clerk — $15/hr' },
          { orderIndex: 3, type: 'training', title: 'Advanced Skills', subtitle: 'SQL + Tableau — 10 weeks' },
          { orderIndex: 4, type: 'goal', title: 'Career Goal', subtitle: 'Data Analyst — $35/hr' },
        ],
      },
    },
  });

  // Assign pathway to Maria
  await prisma.userPathway.create({
    data: {
      profileId: maria.id,
      templateId: pathway.id,
      status: 'active',
      stepProgress: {
        create: [
          { stepTitle: 'Foundation', stepSubtitle: 'Current Position — Retail Associate', orderIndex: 0, status: 'completed', completed: true, completedAt: new Date('2026-01-15') },
          { stepTitle: 'Core Skills', stepSubtitle: 'Excel Certification — 2 weeks, Free', orderIndex: 1, status: 'completed', completed: true, completedAt: new Date('2026-02-01') },
          { stepTitle: 'Entry Level', stepSubtitle: 'Data Entry Clerk — $15/hr', orderIndex: 2, status: 'current', completed: false },
          { stepTitle: 'Advanced Skills', stepSubtitle: 'SQL + Tableau — 10 weeks', orderIndex: 3, status: 'upcoming', completed: false },
          { stepTitle: 'Career Goal', stepSubtitle: 'Data Analyst — $35/hr', orderIndex: 4, status: 'goal', completed: false },
        ],
      },
    },
  });

  // ── Notifications ─────────────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      { profileId: maria.id, type: 'job_match', title: 'New Job Match!', body: 'Data Entry Specialist at Valley Medical Center matches 92% of your skills.' },
      { profileId: maria.id, type: 'event', title: 'Event Reminder', body: 'RGV Tech Meetup is happening tomorrow at 6:00 PM.' },
      { profileId: maria.id, type: 'pathway', title: 'Pathway Update', body: "You're 60% through your Excel Certification!" },
      { profileId: maria.id, type: 'message', title: 'New Message', body: 'Valley Medical Center HR responded to your application.' },
    ],
  });

  // ── Experience & Education for Maria ──────────────────────────
  await prisma.experience.create({
    data: {
      profileId: maria.id,
      title: 'Retail Associate',
      company: 'Valley Mart',
      locationCity: 'Edinburg',
      locationState: 'TX',
      startDate: new Date('2024-06-01'),
      isCurrent: true,
      description: 'Customer-facing retail position with cash handling and inventory management.',
    },
  });

  await prisma.education.create({
    data: {
      profileId: maria.id,
      institution: 'UTRGV',
      degree: 'Bachelor of Science',
      field: 'Information Technology',
      startDate: new Date('2023-08-01'),
      isCurrent: true,
    },
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
