"use client";

import { useSession } from "next-auth/react";

export default function DebugSessionPage() {
  const { data: session, status } = useSession();

  return (
    <div style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      <h1>Session Debug Page</h1>
      
      <div style={{ marginTop: "2rem" }}>
        <h2>Status:</h2>
        <pre style={{ background: "#f5f5f5", padding: "1rem", borderRadius: "4px" }}>
          {status}
        </pre>
      </div>

      <div style={{ marginTop: "2rem" }}>
        <h2>Full Session Object:</h2>
        <pre style={{ background: "#f5f5f5", padding: "1rem", borderRadius: "4px", overflow: "auto" }}>
          {JSON.stringify(session, null, 2)}
        </pre>
      </div>

      {session?.user && (
        <div style={{ marginTop: "2rem" }}>
          <h2>User Details:</h2>
          <ul>
            <li><strong>Email:</strong> {session.user.email}</li>
            <li><strong>Name:</strong> {session.user.name || "N/A"}</li>
            <li><strong>ID:</strong> {session.user.id || "N/A"}</li>
            <li><strong>Role:</strong> {session.user.role || "❌ MISSING!"}</li>
          </ul>

          <div style={{ 
            marginTop: "1rem", 
            padding: "1rem", 
            background: session.user.role === "ADMIN" ? "#d4edda" : "#f8d7da",
            border: `1px solid ${session.user.role === "ADMIN" ? "#c3e6cb" : "#f5c6cb"}`,
            borderRadius: "4px"
          }}>
            {session.user.role === "ADMIN" ? (
              <p style={{ color: "#155724", margin: 0 }}>
                ✅ <strong>You are an ADMIN!</strong> Edit and Delete buttons should be visible.
              </p>
            ) : (
              <p style={{ color: "#721c24", margin: 0 }}>
                ⚠️ <strong>Role is "{session.user.role || "undefined"}"</strong> - You need "ADMIN" role to see edit/delete buttons.
              </p>
            )}
          </div>
        </div>
      )}

      <div style={{ marginTop: "2rem" }}>
        <h2>Action Required:</h2>
        <ol>
          <li>If role is missing or wrong, log out and log back in</li>
          <li>Make sure you're using the admin email: <code>maddykoko@gmail.com</code></li>
          <li>Check that the role in database is exactly "ADMIN" (uppercase)</li>
        </ol>
      </div>
    </div>
  );
}