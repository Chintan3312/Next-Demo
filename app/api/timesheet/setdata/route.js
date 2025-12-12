import { setIdData } from "@/library/Timesheet";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = await setIdData(body);
    const res = NextResponse.json({ success: result }, { status: 200 });
    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 400 }
    );
  }
}
