import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import Vehicle from "@/models/vehicle.model";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  try {
    await connectDb();
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 400 });
    }

    const { isOnline, latitude, longitude } = await req.json();

    // ✅ Pehle User dhundo email se — _id reliable hota hai
    const user = await User.findOneAndUpdate(
      { email: session.user.email },
      { $set: { isOnline } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    console.log("User _id:", user._id);
    console.log("lat/lng:", latitude, longitude);

    // ✅ user._id se Vehicle update karo
    if (latitude && longitude) {
      const updatedVehicle = await Vehicle.findOneAndUpdate(
        { owner: user._id },
        {
          $set: {
            location: {
              type: "Point",
              coordinates: [longitude, latitude],
            },
          },
        },
        { new: true }
      );
      console.log("Updated vehicle:", updatedVehicle);
    }

    return NextResponse.json({ message: "Status updated" }, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ message: `Error: ${error}` }, { status: 500 });
  }
}