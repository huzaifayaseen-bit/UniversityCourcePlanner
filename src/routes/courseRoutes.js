const express = require('express');
const prisma = require('../prismaClient');

const router = express.Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.post('/', async (req, res, next) => {
  try {
    const { code, title, description, credits } = req.body;

    if (!code || !title || !Number.isInteger(Number(credits))) {
      return res.status(400).json({ error: 'Code, title, and credits are required' });
    }

    const course = await prisma.course.create({
      data: {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description,
        credits: Number(credits),
      },
    });

    res.status(201).json(course);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Course code already exists' });
    }

    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { code: 'asc' },
    });

    res.json(courses);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);

    if (!id) {
      return res.status(400).json({ error: 'Valid course id is required' });
    }

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        prerequisites: {
          include: { prerequisite: true },
        },
      },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(course);
  } catch (err) {
    next(err);
  }
});

router.post('/:courseId/prerequisites', async (req, res, next) => {
  try {
    const courseId = parseId(req.params.courseId);
    const { prerequisiteId } = req.body;
    const parsedPrerequisiteId = parseId(prerequisiteId);

    if (!courseId || !parsedPrerequisiteId) {
      return res.status(400).json({ error: 'Valid courseId and prerequisiteId are required' });
    }

    if (courseId === parsedPrerequisiteId) {
      return res.status(400).json({ error: 'A course cannot be its own prerequisite' });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    const prerequisite = await prisma.course.findUnique({
      where: { id: parsedPrerequisiteId },
    });

    if (!course || !prerequisite) {
      return res.status(404).json({ error: 'Course or prerequisite not found' });
    }

    const coursePrerequisite = await prisma.coursePrerequisite.create({
      data: {
        courseId,
        prerequisiteId: parsedPrerequisiteId,
      },
      include: { prerequisite: true },
    });

    res.status(201).json(coursePrerequisite);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Prerequisite already exists for this course' });
    }

    next(err);
  }
});

router.get('/:courseId/prerequisites', async (req, res, next) => {
  try {
    const courseId = parseId(req.params.courseId);

    if (!courseId) {
      return res.status(400).json({ error: 'Valid courseId is required' });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const prerequisites = await prisma.coursePrerequisite.findMany({
      where: { courseId },
      include: { prerequisite: true },
      orderBy: { id: 'asc' },
    });

    res.json(prerequisites.map((item) => item.prerequisite));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
