import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, isFirebaseConfigured } from '../config/firebase';

export const storageService = {
  isConfigured: isFirebaseConfigured,

  /**
   * Upload a product or category image to Firebase Storage and return its download URL.
   * Falls back to a compressed Data URL when Firebase Storage env vars are not yet set.
   */
  uploadImage(file, folder = 'products', onProgress) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('No file selected.'));
        return;
      }

      if (!file.type.startsWith('image/')) {
        reject(new Error('Only image files (JPG, PNG, WebP) are allowed.'));
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('Image size must be 5 MB or less.'));
        return;
      }

      if (isFirebaseConfigured && storage) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storageRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
        const uploadTask = uploadBytesResumable(storageRef, file, {
          contentType: file.type,
        });

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            if (onProgress && snapshot.totalBytes > 0) {
              const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
              onProgress(pct);
            }
          },
          (error) => reject(error),
          async () => {
            try {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            } catch (err) {
              reject(err);
            }
          }
        );
        return;
      }

      // Local fallback when Firebase Storage keys are not yet configured
      const reader = new FileReader();
      reader.onload = () => {
        if (onProgress) onProgress(100);
        resolve(String(reader.result));
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  },

  async deleteImageByUrl(url) {
    if (!isFirebaseConfigured || !storage || !url || !url.includes('firebasestorage')) return;
    try {
      const fileRef = ref(storage, url);
      await deleteObject(fileRef);
    } catch {
      // Ignore missing object cleanup errors
    }
  },
};
