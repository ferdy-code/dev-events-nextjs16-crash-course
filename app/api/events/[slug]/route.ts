import { Event } from "@/database";
import { connectToDatabase } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";

// Next.js 15+ passes dynamic route params as a Promise.
interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { slug } = await params;

    // Guard against empty or whitespace-only slugs that would match
    // nothing in the DB and mislead callers about the actual problem.
    if (!slug?.trim()) {
      return NextResponse.json(
        { message: "slug is required" },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const event = await Event.findOne({ slug }).lean();

    if (!event) {
      return NextResponse.json(
        { message: `No event found with slug "${slug}"` },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Event fetched successfully", event },
      { status: 200 },
    );
  } catch (e) {
    console.error("[GET /api/events/[slug]]", e);

    return NextResponse.json(
      {
        message: "Failed to fetch event",
        error: e instanceof Error ? e.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
