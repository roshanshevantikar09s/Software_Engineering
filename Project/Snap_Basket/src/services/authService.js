import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  updateProfile as updateFirebaseProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase';

const LOCAL_USERS_KEY = 'sb_local_auth_users_v1';
const LOCAL_SESSION_KEY = 'sb_user_v1';

const getLocalUsers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalUsers = (users) => {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
};

export function mapFirebaseError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please double-check and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment or reset your password.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In window was closed before completing.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

async function verifyTrustedAdminRole(firebaseUser) {
  if (!firebaseUser) return false;
  // Strictly check Firebase Auth Custom Claims issued by Admin SDK / Cloud Functions
  const tokenResult = await firebaseUser.getIdTokenResult();
  return Boolean(tokenResult?.claims?.admin === true || tokenResult?.claims?.role === 'admin');
}

async function verifyLocalBackendAdmin(email) {
  try {
    const res = await fetch('/api/auth/verify-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (res.ok) {
      const data = await res.json();
      return Boolean(data.verifiedAdmin);
    }
  } catch {
    // Fallback
  }
  return false;
}

async function ensureFirestoreUserProfile(firebaseUser, extraFields = {}) {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);
  const isVerifiedAdmin = await verifyTrustedAdminRole(firebaseUser);

  if (snap.exists()) {
    const data = snap.data();
    // Role is derived from verified Custom Claims for admins, never trusting client edits to Firestore
    return {
      uid: firebaseUser.uid,
      ...data,
      role: isVerifiedAdmin ? 'admin' : 'user',
      isVerifiedAdmin,
    };
  }

  const profileData = {
    uid: firebaseUser.uid,
    name: extraFields.name || firebaseUser.displayName || 'SnapBasket Shopper',
    email: firebaseUser.email,
    phone: extraFields.phone || firebaseUser.phoneNumber || '',
    address: extraFields.address || '402 Indiranagar 100ft Rd',
    city: extraFields.city || 'Bengaluru, KA',
    zip: extraFields.zip || '560038',
    role: 'user',
    accountStatus: 'active',
    rewardPoints: 250,
    memberSince: String(new Date().getFullYear()),
    provider: extraFields.provider || 'password',
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, profileData);
  return {
    ...profileData,
    role: isVerifiedAdmin ? 'admin' : 'user',
    isVerifiedAdmin,
  };
}

export const authService = {
  isFirebaseConfigured,

  subscribeAuth(callback) {
    if (!isFirebaseConfigured || !auth) {
      const savedLocal =
        localStorage.getItem(LOCAL_SESSION_KEY) || sessionStorage.getItem(LOCAL_SESSION_KEY);
      if (!savedLocal) {
        callback(null);
        return () => {};
      }
      const parsed = JSON.parse(savedLocal);
      verifyLocalBackendAdmin(parsed.email).then((verified) => {
        callback({
          ...parsed,
          role: verified ? 'admin' : 'user',
          isVerifiedAdmin: verified,
        });
      });
      return () => {};
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      try {
        const profile = await ensureFirestoreUserProfile(firebaseUser);
        callback(profile);
      } catch {
        const isVerifiedAdmin = await verifyTrustedAdminRole(firebaseUser).catch(() => false);
        callback({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || 'SnapBasket User',
          email: firebaseUser.email,
          role: isVerifiedAdmin ? 'admin' : 'user',
          isVerifiedAdmin,
          memberSince: String(new Date().getFullYear()),
          rewardPoints: 250,
        });
      }
    });
  },

  async loginWithEmail({ email, password, remember = true }) {
    if (isFirebaseConfigured && auth) {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const profile = await ensureFirestoreUserProfile(cred.user);
      return profile;
    }

    // Local preview mode: verify admin privilege via trusted backend endpoint
    const normalizedEmail = email.trim().toLowerCase();
    const localUsers = getLocalUsers();
    const existing = localUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (existing && existing.password && existing.password !== password) {
      throw { code: 'auth/invalid-credential' };
    }

    const isVerifiedAdmin = await verifyLocalBackendAdmin(normalizedEmail);
    const userProfile = existing
      ? { ...existing, role: isVerifiedAdmin ? 'admin' : 'user', isVerifiedAdmin }
      : {
          uid: isVerifiedAdmin ? 'local-admin-1' : `local-${Date.now()}`,
          name: isVerifiedAdmin ? 'Admin Manager' : 'Rohan Sharma',
          email: email.trim(),
          phone: '+91 98450 12345',
          address: '402 Indiranagar 100ft Rd',
          city: 'Bengaluru, KA',
          zip: '560038',
          role: isVerifiedAdmin ? 'admin' : 'user',
          isVerifiedAdmin,
          accountStatus: 'active',
          memberSince: '2025',
          rewardPoints: 1420,
        };
    delete userProfile.password;

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(LOCAL_SESSION_KEY, JSON.stringify(userProfile));
    return userProfile;
  },

  async loginWithGoogle(remember = true) {
    if (isFirebaseConfigured && auth && googleProvider) {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await ensureFirestoreUserProfile(cred.user, {
        name: cred.user.displayName,
        provider: 'google',
      });
      return profile;
    }

    const googleDemoUser = {
      uid: `google-${Date.now()}`,
      name: 'Priya Nair',
      email: 'priya.google@snapbasket.com',
      phone: '+91 98201 55432',
      address: '18 Pali Hill, Bandra West',
      city: 'Mumbai, MH',
      zip: '400050',
      role: 'user',
      isVerifiedAdmin: false,
      accountStatus: 'active',
      memberSince: '2026',
      rewardPoints: 350,
      provider: 'google',
    };
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(LOCAL_SESSION_KEY, JSON.stringify(googleDemoUser));
    return googleDemoUser;
  },

  async registerWithEmail({ name, email, phone, password }) {
    if (isFirebaseConfigured && auth && db) {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateFirebaseProfile(cred.user, { displayName: name.trim() });

      const userProfile = {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: '402 Indiranagar 100ft Rd',
        city: 'Bengaluru, KA',
        zip: '560038',
        role: 'user',
        accountStatus: 'active',
        rewardPoints: 250,
        memberSince: String(new Date().getFullYear()),
        provider: 'password',
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), userProfile);
      return { ...userProfile, isVerifiedAdmin: false };
    }

    const localUsers = getLocalUsers();
    if (localUsers.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw { code: 'auth/email-already-in-use' };
    }

    const newProfile = {
      uid: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      address: '402 Indiranagar 100ft Rd',
      city: 'Bengaluru, KA',
      zip: '560038',
      role: 'user',
      isVerifiedAdmin: false,
      accountStatus: 'active',
      memberSince: String(new Date().getFullYear()),
      provider: 'password',
    };

    saveLocalUsers([...localUsers, newProfile]);
    const sessionProfile = { ...newProfile };
    delete sessionProfile.password;
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionProfile));
    return sessionProfile;
  },

  async resetPassword(email) {
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, email.trim());
      return true;
    }
    return true;
  },

  async updateUserProfile(uid, updates) {
    // Strictly strip privileged fields so users can never escalate roles or accountStatus
    const safeUpdates = { ...updates };
    delete safeUpdates.role;
    delete safeUpdates.isVerifiedAdmin;
    delete safeUpdates.accountStatus;
    delete safeUpdates.uid;

    if (isFirebaseConfigured && db && uid) {
      await updateDoc(doc(db, 'users', uid), safeUpdates);
      return safeUpdates;
    }
    return safeUpdates;
  },

  async logout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    sessionStorage.removeItem(LOCAL_SESSION_KEY);
  },
};
