/**
 * SecureVitae Enterprise Audit Logger
 * Sends telemetry/audit events securely to the BFF for server-side persistence.
 */
export async function logSecurityEvent(
  user: any,
  action: string,
  details?: Record<string, any>
): Promise<void> {
  try {
    const origin = window.location.origin;
    await fetch(`${origin}/api/audit-log`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user?.id || user?.uid || null,
        userEmail: user?.email || null,
        userRole: user?.role || "guest",
        action,
        details: details || {}
      })
    });
  } catch (err) {
    console.error("[auditLogger] Failed to write event:", err);
  }
}
