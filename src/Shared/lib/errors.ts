export const mapAuthError = (code: string): string => {
  switch (code) {
    case 'auth/user-not-found':
      return 'No account found with this email. Please check your email or sign up.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please try again later.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completion.';
      case 'auth/operation-not-allowed':
  return 'Google sign-in is not enabled in Firebase console.';

case 'auth/unauthorized-domain':
  return 'This domain is not authorized in Firebase settings.';

case 'auth/popup-blocked':
  return 'Popup was blocked by the browser.';
    default:
      return 'Something went wrong. Please try again.';
  }
};
