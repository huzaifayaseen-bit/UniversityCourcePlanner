import { NextResponse } from 'next/server';
import prisma from '../../../../../../lib/prisma';

function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status });
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function DELETE(request, { params }) {
  try {
    const { userId: userIdParam, courseId: courseIdParam } = await params;
    const userId = parseId(userIdParam);
    const courseId = parseId(courseIdParam);

    if (!userId || !courseId) {
      return errorResponse('Valid userId and courseId are required', 400);
    }

    await prisma.scheduleCourse.delete({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    if (err.code === 'P2025') {
      return errorResponse('Scheduled course not found', 404);
    }

    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
