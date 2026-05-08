import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';

function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status });
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(request, { params }) {
  try {
    const { courseId: courseIdParam } = await params;
    const courseId = parseId(courseIdParam);

    if (!courseId) {
      return errorResponse('Valid course id is required', 400);
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        prerequisites: {
          include: { prerequisite: true },
        },
      },
    });

    if (!course) {
      return errorResponse('Course not found', 404);
    }

    return NextResponse.json(course);
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
