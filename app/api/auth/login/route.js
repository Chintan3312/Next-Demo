import { loginUser } from "@/library/Auth";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { token, email } = await loginUser(body);

    const res = NextResponse.json(
      { success: true, email, token },
      { status: 200 }
    );

    return res;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 400 }
    );
  }
}
