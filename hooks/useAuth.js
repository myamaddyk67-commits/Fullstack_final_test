// hooks/useAuth.js
import { useSession } from "next-auth/react";

export function useAuth() {
  const { data: session, status } = useSession();
  
  const isAdmin = session?.user?.role === "ADMIN";
  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";
  
  return {
    session,
    isAdmin,
    isAuthenticated,
    isLoading
  };
}