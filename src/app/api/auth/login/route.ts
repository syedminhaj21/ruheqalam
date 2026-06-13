import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

// Rate limiting: simple in-memory store (in production, use Redis)
const loginAttempts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5; // Max 5 attempts per window

const signInSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip") || "unknown";
  return ip.trim();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);

  if (!attempt || now > attempt.resetTime) {
    loginAttempts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (attempt.count >= MAX_ATTEMPTS) {
    return false;
  }

  attempt.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Check rate limiting
    const clientIp = getClientIp(request);
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Too many login attempts. Please try again later." 
        },
        { 
          status: 429,
          headers: {
            "Retry-After": "900", // 15 minutes
            "Content-Type": "application/json",
          },
        }
      );
    }

    // 2. Validate request body
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request format" },
        { status: 400 }
      );
    }

    const parsed = signInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password format" },
        { status: 400 }
      );
    }

    // 3. Authenticate with Supabase
    const supabase = await createClient();
    const result = await supabase.auth.signInWithPassword(parsed.data);

    if (result.error || !result.data.session) {
      // Don't reveal whether email exists or password is wrong (prevents user enumeration)
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // 4. Create response with secure session
    const response = NextResponse.json(
      { success: true, message: "Signed in successfully" },
      { status: 200 }
    );

    // 5. Session is handled by Supabase client-side cookie already
    // No need to manually set cookies if using Supabase Auth

    // Clear rate limit for this IP on successful login
    loginAttempts.delete(clientIp);

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
