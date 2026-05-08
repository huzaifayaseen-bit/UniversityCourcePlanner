const express = require('express');
const prisma = require('../prismaClient');

const router = express.Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.post('/', async (req, res, next) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
      },
    });

    res.status(201).json(user);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Email already exists' });
    }

    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { id: 'asc' },
    });

    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.post('/:userId/schedule', async (req, res, next) => {
  try {
    const userId = parseId(req.params.userId);
    const { courseId, term } = req.body;
    const parsedCourseId = parseId(courseId);

    if (!userId || !parsedCourseId) {
      return res.status(400).json({ error: 'Valid userId and courseId are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const course = await prisma.course.findUnique({ where: { id: parsedCourseId } });

    if (!user || !course) {
      return res.status(404).json({ error: 'User or course not found' });
    }

    const scheduledCourse = await prisma.scheduleCourse.create({
      data: {
        userId,
        courseId: parsedCourseId,
        term,
      },
      include: { course: true },
    });

    res.status(201).json(scheduledCourse);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Course is already in this user schedule' });
    }

    next(err);
  }
});

router.get('/:userId/schedule', async (req, res, next) => {
  try {
    const userId = parseId(req.params.userId);

    if (!userId) {
      return res.status(400).json({ error: 'Valid userId is required' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const schedule = await prisma.scheduleCourse.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { id: 'asc' },
    });

    res.json(schedule);
  } catch (err) {
    next(err);
  }
});

router.delete('/:userId/schedule/:courseId', async (req, res, next) => {
  try {
    const userId = parseId(req.params.userId);
    const courseId = parseId(req.params.courseId);

    if (!userId || !courseId) {
      return res.status(400).json({ error: 'Valid userId and courseId are required' });
    }

    await prisma.scheduleCourse.delete({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    res.status(204).send();
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Scheduled course not found' });
    }

    next(err);
  }
});

module.exports = router;
