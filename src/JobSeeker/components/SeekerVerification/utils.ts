// Utility helpers for SeekerVerification components

export const isPdfFile = (urlOrBase64: string): boolean => {
  if (!urlOrBase64) return false;
  if (urlOrBase64.startsWith('data:application/pdf')) return true;
  const cleanUrl = urlOrBase64.split('?')[0];
  const extension = cleanUrl.split('.').pop()?.toLowerCase() || '';
  return extension === 'pdf';
};

export const getFriendlyFileName = (urlOrBase64: string, defaultName: string): string => {
  if (!urlOrBase64) return defaultName;
  if (urlOrBase64.startsWith('data:')) return defaultName;
  try {
    const parts = urlOrBase64.split('/');
    const lastPart = parts[parts.length - 1];
    if (lastPart) {
      const cleanName = decodeURIComponent(lastPart.split('?')[0]);
      if (cleanName.includes('.')) return cleanName;
    }
  } catch (e) {}
  return defaultName;
};
