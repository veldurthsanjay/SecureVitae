export const mapAuthError = (code: string): string => {
  switch (code) {
    case 'auth/user-not-found':
      return 'No account found with this email. Please check your email or sign up.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please use "Continue with Google" to access your account.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please use "Continue with Google" to log in.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please try again later.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please sign up or use "Continue with Google".';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completion.';
      case 'auth/operation-not-allowed':
  return 'Google sign-in is not enabled in Firebase console.';

case 'auth/unauthorized-domain':
  return 'This domain is not authorized in Firebase settings.';

case 'auth/popup-blocked':
  return 'Popup was blocked by the browser.';
    case 'auth/account-restricted':
      return 'Administrative Notice: Your access to the SecureVitae platform has been suspended. Please check your official email for a formal notice or contact our support team for assistance.';
    default:
      return 'Something went wrong. Please try again.';
  }
};
