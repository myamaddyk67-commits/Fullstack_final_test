import { auth } from "@/auth";
import { NextResponse } from "next/server";

// Check if user is authenticated
export async function requireAuth() {
  const session = await auth();
  
  if (!session?.user) {
    return {
      error: true,
      response: NextResponse.json(
        { error: "Unauthorized - Please log in" },
        { status: 401 }
      ),
    };
  }
  
  return { error: false, user: session.user };
}

// Check if user is admin
export async function requireAdmin() {
  const session = await auth();
  
  if (!session?.user) {
    return {
      error: true,
      response: NextResponse.json(
        { error: "Unauthorized - Please log in" },
        { status: 401 }
      ),
    };
  }
  
  if (session.user.role !== "ADMIN") {
    return {
      error: true,
      response: NextResponse.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 }
      ),
    };
  }
  
  return { error: false, user: session.user };
}

// Check if user is admin or owns the resource
export async function requireAdminOrOwner(resourceUserId) {
  const session = await auth();
  
  if (!session?.user) {
    return {
      error: true,
      response: NextResponse.json(
        { error: "Unauthorized - Please log in" },
        { status: 401 }
      ),
    };
  }
  
  const isAdmin = session.user.role === "admin";
  const isOwner = session.user.id === resourceUserId?.toString();
  
  if (!isAdmin && !isOwner) {
    return {
      error: true,
      response: NextResponse.json(
        { error: "Forbidden - You don't have permission to access this resource" },
        { status: 403 }
      ),
    };
  }
  
  return { error: false, user: session.user };
}