



import { auth } from './firebase';

export async function logSecurityEvent(
  user: any,
  action: string,
  details?: Record<string, any>
): Promise<void> {
  try {
    const origin = window.location.origin;

    // Retrieve either admin JWT session token or Firebase ID token
    let token = sessionStorage.getItem('admin_session_token') || '';
    if (!token && auth.currentUser) {
      token = await auth.currentUser.getIdToken();
    }

    await fetch(`${origin}/api/audit-log`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": token ? `Bearer ${token}` : "",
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
