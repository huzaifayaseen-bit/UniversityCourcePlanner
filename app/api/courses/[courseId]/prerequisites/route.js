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
    const { courseId: courseIdParam } = await params;
    const courseId = parseId(courseIdParam);
    const body = await request.json();
    const prerequisiteId = parseId(body.prerequisiteId);

    if (!courseId || !prerequisiteId) {
      return errorResponse('Valid courseId and prerequisiteId are required', 400);
    }

    if (courseId === prerequisiteId) {
      return errorResponse('A course cannot be its own prerequisite', 400);
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    const prerequisite = await prisma.course.findUnique({
      where: { id: prerequisiteId },
    });

    if (!course || !prerequisite) {
      return errorResponse('Course or prerequisite not found', 404);
    }

    const coursePrerequisite = await prisma.coursePrerequisite.create({
      data: {
        courseId,
        prerequisiteId,
      },
      include: { prerequisite: true },
    });

    return NextResponse.json(coursePrerequisite, { status: 201 });
  } catch (err) {
    if (err.code === 'P2002') {
      return errorResponse('Prerequisite already exists for this course', 409);
    }

    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}

export async function GET(request, { params }) {
  try {
    const { courseId: courseIdParam } = await params;
    const courseId = parseId(courseIdParam);

    if (!courseId) {
      return errorResponse('Valid courseId is required', 400);
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });

    if (!course) {
      return errorResponse('Course not found', 404);
    }

    const prerequisites = await prisma.coursePrerequisite.findMany({
      where: { courseId },
      include: { prerequisite: true },
      orderBy: { id: 'asc' },
    });

    return NextResponse.json(prerequisites.map((item) => item.prerequisite));
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
