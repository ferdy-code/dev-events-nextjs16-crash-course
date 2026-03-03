import mongoose, { Document, Model, Schema } from "mongoose";

// ─── Interface ────────────────────────────────────────────────────────────────

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const eventSchema = new Schema<IEvent>(
  {
    title:       { type: String, required: true, trim: true },
    // slug is auto-generated in the pre-save hook; not set by the caller
    slug:        { type: String, unique: true, index: true },
    description: { type: String, required: true, trim: true },
    overview:    { type: String, required: true, trim: true },
    image:       { type: String, required: true, trim: true },
    venue:       { type: String, required: true, trim: true },
    location:    { type: String, required: true, trim: true },
    date:        { type: String, required: true },
    time:        { type: String, required: true },
    mode:        { type: String, required: true, trim: true },
    audience:    { type: String, required: true, trim: true },
    agenda:      { type: [String], required: true },
    organizer:   { type: String, required: true, trim: true },
    tags:        { type: [String], required: true },
  },
  { timestamps: true }
);

// ─── Pre-save Hook ────────────────────────────────────────────────────────────

eventSchema.pre("save", function (this: IEvent, next) {
  // ── Slug generation ─────────────────────────────────────────────────────
  // Only regenerate the slug when the title actually changes to avoid
  // breaking existing URLs that may already be indexed or bookmarked.
  if (this.isModified("title")) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "") // strip special characters
      .replace(/\s+/g, "-")          // collapse whitespace into hyphens
      .replace(/-+/g, "-");          // collapse consecutive hyphens
  }

  // ── Date normalization ───────────────────────────────────────────────────
  // Accept any format the caller provides (e.g. "May 20, 2026") and
  // normalize to ISO 8601 date string (YYYY-MM-DD) for consistency.
  if (this.isModified("date")) {
    const parsed = new Date(this.date);

    if (isNaN(parsed.getTime())) {
      return next(new Error(`Invalid date value: "${this.date}"`));
    }

    this.date = parsed.toISOString().split("T")[0];
  }

  // ── Time normalization ───────────────────────────────────────────────────
  // Trim surrounding whitespace and collapse internal spaces so values
  // like "10:00  AM  PDT" are stored uniformly as "10:00 AM PDT".
  if (this.isModified("time")) {
    this.time = this.time.trim().replace(/\s+/g, " ");
  }

  next();
});

// ─── Model ────────────────────────────────────────────────────────────────────

// Guard against Next.js hot-reload re-compiling the model on every request.
const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", eventSchema);

export default Event;
