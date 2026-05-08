import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';

function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { code, title, description, credits } = body;

    if (!code || !title || !Number.isInteger(Number(credits))) {
      return errorResponse('Code, title, and credits are required', 400);
    }

    const course = await prisma.course.create({
      data: {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        description,
        credits: Number(credits),
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (err) {
    if (err.code === 'P2002') {
      return errorResponse('Course code already exists', 409);
    }

    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { code: 'asc' },
    });

    return NextResponse.json(courses);
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
