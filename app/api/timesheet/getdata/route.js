import { getAllData, getIdData } from "@/library/Timesheet";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userdata } = await getIdData(body);
    const res = NextResponse.json({ success: true, userdata }, { status: 200 });
    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 400 }
    );
  }
}

export async function GET() {
  try {
    const { data } = await getAllData();
    const res = NextResponse.json({ success: true, data }, { status: 200 });
    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 400 }
    );
  }
}
