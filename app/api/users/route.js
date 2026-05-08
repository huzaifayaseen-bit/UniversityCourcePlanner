import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';

function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email } = body;

    if (!name || !email) {
      return errorResponse('Name and email are required', 400);
    }

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    if (err.code === 'P2002') {
      return errorResponse('Email already exists', 409);
    }

    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { id: 'asc' },
    });

    return NextResponse.json(users);
  } catch (err) {
    console.error(err);
    return errorResponse('Something went wrong', 500);
  }
}
