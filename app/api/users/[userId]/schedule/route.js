import { NextResponse } from 'next/server';
import prisma from '../../../../../lib/prisma';

function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status });
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function POST(request, { params }) {
  try {
    const { userId: userIdParam } = await params;
    const userId = parseId(userIdParam);
    const body = await request.json();
    const courseId = parseId(body.courseId);

    if (!userId || !courseId) {
      return errorResponse('Valid userId and courseId are required', 400);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const course = await prisma.course.findUnique({ where: { id: courseId } });

    if (!user || !course) {
      return errorResponse('User or course not found', 404);
    }

    const scheduledCourse = await prisma.scheduleCourse.create({
      data: {
        userId,
        courseId,
        term: body.term,
      },
      include: { course: true },
    });

    return NextResponse.json(scheduledCourse, { status: 201 });
  } catch (err) {
    if (err.code === 'P2002') {
      return errorResponse('Course is already in this user schedule', 409);
    }

    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}

export async function GET(request, { params }) {
  try {
    const { userId: userIdParam } = await params;
    const userId = parseId(userIdParam);

    if (!userId) {
      return errorResponse('Valid userId is required', 400);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    const schedule = await prisma.scheduleCourse.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { id: 'asc' },
    });

    return NextResponse.json(schedule);
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
