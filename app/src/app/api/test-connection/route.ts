import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/app/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    // Test Supabase client connection by querying chat_sessions table
    const { data, error } = await supabase
      .from("chat_sessions")
      .select("id, created_at, title")
      .limit(1);

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Supabase connection test failed",
          error: error.message,
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Supabase client connection successful",
      data: data || [],
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
