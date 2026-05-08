const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const courses = [
  {
    code: 'CS101',
    title: 'Introduction to Programming',
    description: 'Programming fundamentals using variables, control flow, functions, and basic problem solving.',
    credits: 3,
  },
  {
    code: 'CS102',
    title: 'Object-Oriented Programming',
    description: 'Classes, objects, inheritance, polymorphism, and practical software design basics.',
    credits: 3,
  },
  {
    code: 'CS201',
    title: 'Data Structures',
    description: 'Arrays, linked lists, stacks, queues, trees, hash tables, and algorithm analysis basics.',
    credits: 3,
  },
  {
    code: 'CS202',
    title: 'Discrete Mathematics',
    description: 'Logic, sets, relations, functions, combinatorics, graphs, and proof techniques.',
    credits: 3,
  },
  {
    code: 'CS301',
    title: 'Algorithms',
    description: 'Sorting, searching, graph algorithms, dynamic programming, and complexity analysis.',
    credits: 3,
  },
  {
    code: 'CPE210',
    title: 'Digital Logic Design',
    description: 'Boolean algebra, combinational circuits, sequential circuits, and digital system design.',
    credits: 4,
  },
  {
    code: 'CPE310',
    title: 'Computer Organization',
    description: 'CPU structure, memory systems, instruction sets, datapaths, and assembly concepts.',
    credits: 3,
  },
  {
    code: 'CS350',
    title: 'Database Systems',
    description: 'Relational modeling, SQL, normalization, transactions, and database application design.',
    credits: 3,
  },
];

const prerequisites = [
  { courseCode: 'CS102', prerequisiteCode: 'CS101' },
  { courseCode: 'CS201', prerequisiteCode: 'CS102' },
  { courseCode: 'CS301', prerequisiteCode: 'CS201' },
  { courseCode: 'CS301', prerequisiteCode: 'CS202' },
  { courseCode: 'CPE310', prerequisiteCode: 'CPE210' },
  { courseCode: 'CS350', prerequisiteCode: 'CS201' },
];

async function main() {
  for (const course of courses) {
    await prisma.course.upsert({
      where: { code: course.code },
      update: course,
      create: course,
    });
  }

  for (const item of prerequisites) {
    const course = await prisma.course.findUnique({
      where: { code: item.courseCode },
    });
    const prerequisite = await prisma.course.findUnique({
      where: { code: item.prerequisiteCode },
    });

    await prisma.coursePrerequisite.upsert({
      where: {
        courseId_prerequisiteId: {
          courseId: course.id,
          prerequisiteId: prerequisite.id,
        },
      },
      update: {},
      create: {
        courseId: course.id,
        prerequisiteId: prerequisite.id,
      },
    });
  }

  await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      name: 'Sample Student',
      email: 'student@example.com',
    },
  });
}

main()
  .then(async () => {
    console.log('Seed data created');
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
