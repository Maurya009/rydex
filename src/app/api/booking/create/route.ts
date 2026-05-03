import { NextResponse } from "next/server";
import connectDb from "@/lib/db";
import Booking from "@/models/booking.model";
import User from "@/models/user.model";
import { auth } from "@/auth";
import axios from "axios";

export async function POST(req: Request) {
  await connectDb();

  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const {
    driverId: rawDriverId,
    vehicleId,
    pickupAddress,
    dropAddress,
    pickupLocation,
    dropLocation,
    fare,
    mobileNumber,
  } = body;

  const driverId = typeof rawDriverId === "object" && rawDriverId?._id
    ? rawDriverId._id.toString()
    : String(rawDriverId ?? "");

  if (!driverId || !vehicleId || !pickupLocation?.coordinates || !dropLocation?.coordinates) {
    return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
  }

  const driver = await User.findById(driverId).select("mobileNumber");

  if (!driver) {
    return NextResponse.json({ message: "Driver not found" }, { status: 404 });
  }

  const existing = await Booking.findOne({
    user: session.user.id,
    status: { $in: ["requested", "awaiting_payment", "confirmed", "started"] },
  });

  if (existing) {
    return NextResponse.json({ success: true, booking: existing });
  }

  const booking = await Booking.create({
    user: session.user.id,
    driver: driverId,
    vehicle: vehicleId,
    pickupAddress,
    dropAddress,
    pickupLocation,
    dropLocation,
    fare,
    userMobileNumber: mobileNumber,
    driverMobileNumber: driver.mobileNumber,
    status: "requested",
  });

  try {
    await axios.post(
      `${process.env.NEXT_PUBLIC_SOCKET_SERVER}/emit`,
      { userId: driverId, event: "new-booking", data: booking }
    );
  } catch (socketError) {
    console.log("Socket error:", socketError);
  }

  return NextResponse.json({ success: true, booking });
}
