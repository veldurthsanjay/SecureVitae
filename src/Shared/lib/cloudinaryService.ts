/**
 * CLOUDINARY SERVICE
 * ------------------
 * Handles uploading files directly from the client to Cloudinary.
 * Integrates a safe fallback to Base64 FileReader if Cloudinary is not configured.
 */

export const getCloudinaryConfig = () => {
  return {
    cloudName: (import.meta as any).env?.VITE_CLOUDINARY_CLOUD_NAME || '',
    uploadPreset: (import.meta as any).env?.VITE_CLOUDINARY_UPLOAD_PRESET || '',
  };
};

export const uploadFile = async (file: File | string): Promise<string> => {
  const { cloudName, uploadPreset } = getCloudinaryConfig();

  // Safe fallback if Cloudinary is not configured
  if (!cloudName || !uploadPreset) {
    console.warn('[Cloudinary] Cloud Name or Upload Preset not configured. Falling back to Base64 conversion.');
    if (typeof file === 'string') {
      return file; // Already base64
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const isPdf = typeof file !== 'string' && file.name.toLowerCase().endsWith('.pdf');
    const resourceType = isPdf ? 'raw' : 'auto';

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    return data.secure_url; // Return the hosted URL
  } catch (err: any) {
    console.error('[Cloudinary] Direct upload failed, falling back to Base64:', err);
    // Fallback on error to ensure app still functions
    if (typeof file === 'string') {
      return file; // Already base64
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(err);
    });
  }
};

/**
 * Helper to check if a resource is an image.
 * Works for both Base64 and Cloudinary URLs.
 */
export const isImageFile = (urlOrBase64: string): boolean => {
  if (!urlOrBase64) return false;
  if (urlOrBase64.startsWith('data:image/')) return true;
  if (urlOrBase64.startsWith('data:')) return false;

  const cleanUrl = urlOrBase64.split('?')[0];
  const extension = cleanUrl.split('.').pop()?.toLowerCase() || '';
  if (['pdf', 'doc', 'docx'].includes(extension)) return false;

  if (urlOrBase64.includes('/image/upload/')) {
    const lower = urlOrBase64.toLowerCase();
    return !lower.includes('.pdf') && !lower.includes('.doc') && !lower.includes('.docx');
  }
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension);
};
