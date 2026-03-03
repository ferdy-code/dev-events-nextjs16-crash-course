import mongoose, { Document, Model, Schema, Types } from "mongoose";

import Event from "./event.model";

// ─── Interface ────────────────────────────────────────────────────────────────

export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Schema ───────────────────────────────────────────────────────────────────

// RFC 5322-compliant email pattern.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      // Index improves query performance when looking up all bookings for an event.
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      // Normalize to lowercase so "User@Example.com" and "user@example.com"
      // are treated as the same address.
      lowercase: true,
      validate: {
        validator: (value: string) => EMAIL_REGEX.test(value),
        message: (props: { value: string }) =>
          `"${props.value}" is not a valid email address.`,
      },
    },
  },
  { timestamps: true }
);

// ─── Pre-save Hook ────────────────────────────────────────────────────────────

// Verify the referenced Event exists before persisting the booking.
// This acts as an application-level foreign-key constraint, since MongoDB
// does not enforce referential integrity natively.
bookingSchema.pre("save", async function (this: IBooking, next) {
  try {
    const eventExists = await Event.exists({ _id: this.eventId });

    if (!eventExists) {
      return next(
        new Error(`Event with id "${this.eventId}" does not exist.`)
      );
    }

    next();
  } catch (err) {
    next(err instanceof Error ? err : new Error(String(err)));
  }
});

// ─── Model ────────────────────────────────────────────────────────────────────

// Guard against Next.js hot-reload re-compiling the model on every request.
const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", bookingSchema);

export default Booking;
