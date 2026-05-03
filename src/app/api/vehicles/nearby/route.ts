import { NextRequest, NextResponse } from "next/server"
import connectDb from "@/lib/db"
import Vehicle from "@/models/vehicle.model"

export async function POST(req: NextRequest) {
  try {
    await connectDb()

    const { latitude, longitude, vehicleType } = await req.json()

    if (!latitude || !longitude) {
      return NextResponse.json(
        { message: "Coordinates required" },
        { status: 400 }
      )
    }

    const vehicles = await Vehicle.find({
      status: "approved",
      isActive: true,
      ...(vehicleType && { type: vehicleType }),
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          $maxDistance: 500000,  // 500km radius
        },
      },
    })
    .populate("owner", "_id name mobileNumber isOnline vendorStatus")
    .lean()

     
    const activeVehicles = vehicles
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((v: any) =>
        v.owner &&
        v.owner.isOnline === true &&
        v.owner.vendorStatus === "approved"
      )
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((v: any) => ({
        ...v,
        owner: v.owner._id.toString(), // ✅ owner string ID
        ownerName: v.owner.name,
        ownerMobile: v.owner.mobileNumber,
      }))

    return NextResponse.json({
      success: true,
      vehicles: activeVehicles,
    })

  } catch (error) {
    return NextResponse.json(
      { success: false, message: `${error}` },
      { status: 500 }
    )
  }
}