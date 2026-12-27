import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  inMemoryPersistence,
  setPersistence,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
auth.languageCode = 'ar';

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Configure auth persistence with safe fallback for restricted iframes/browsers.
// Runs once at module boot (never inside the click handler, to preserve popup user activation).
async function configurePersistence() {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch {
    try {
      await setPersistence(auth, browserSessionPersistence);
    } catch {
      try {
        await setPersistence(auth, inMemoryPersistence);
      } catch {
        // Ignore if environment forbids changing persistence
      }
    }
  }
}

void configurePersistence();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface AuthErrorDetails {
  code: string;
  title: string;
  message: string;
  hint?: string;
  showCopyDomain?: boolean;
  showOpenNewTab?: boolean;
}

export function getFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }
  const raw = error instanceof Error ? error.message : String(error);
  const match = raw.match(/auth\/[a-z0-9-]+/i);
  return match ? match[0].toLowerCase() : '';
}

export function getAuthErrorDetails(error: unknown): AuthErrorDetails {
  const code = getFirebaseErrorCode(error);
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return {
        code,
        title: 'المتصفح منع نافذة تسجيل الدخول',
        message:
          'تم حظر نافذة جوجل المنبثقة. اسمح بالنوافذ المنبثقة لهذا الموقع أو افتح الموقع في تبويب مستقل ثم حاول مرة أخرى.',
        showOpenNewTab: true,
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        title: 'تم إغلاق نافذة تسجيل الدخول',
        message:
          'أُغلقت نافذة جوجل قبل إكمال تسجيل الدخول. اضغط إعادة المحاولة وأكمل اختيار حسابك.',
        showOpenNewTab: true,
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        title: 'تم إلغاء الطلب السابق',
        message: 'يبدو أن هناك أكثر من محاولة تسجيل دخول في نفس الوقت. اضغط مرة واحدة وانتظر فتح النافذة.',
      };
    case 'auth/unauthorized-domain':
      return {
        code,
        title: 'النطاق غير مضاف في إعدادات Firebase',
        message: `النطاق الحالي (${hostname}) غير مسموح به لتسجيل الدخول في مشروع Firebase.`,
        hint: 'من لوحة Firebase: افتح Authentication ثم Settings ثم Authorized domains وأضف هذا النطاق.',
        showCopyDomain: true,
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        title: 'تسجيل الدخول بجوجل غير مفعّل',
        message: 'مزود تسجيل الدخول بحساب Google غير مفعّل حالياً في مشروع Firebase.',
        hint: 'من لوحة Firebase: افتح Authentication ثم Sign-in method وفعّل Google.',
      };
    case 'auth/configuration-not-found':
      return {
        code,
        title: 'إعدادات المصادقة غير مكتملة',
        message: 'لم يتم تهيئة خدمة Firebase Authentication بشكل صحيح لهذا المشروع.',
        hint: 'تأكد من تفعيل Authentication في لوحة Firebase ثم أعد المحاولة.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        title: 'مشكلة في الاتصال بالشبكة',
        message: 'تعذر الوصول إلى خادم تسجيل الدخول. تحقق من الإنترنت أو أوقف مانع الإعلانات المؤقت ثم أعد المحاولة.',
      };
    case 'auth/web-storage-unsupported':
      return {
        code,
        title: 'المتصفح يمنع حفظ الجلسة',
        message: 'المتصفح يمنع التخزين المحلي داخل هذه النافذة. افتح الموقع في تبويب مستقل وسجّل الدخول من هناك.',
        showOpenNewTab: true,
      };
    case 'auth/user-disabled':
      return {
        code,
        title: 'تم تعطيل هذا الحساب',
        message: 'هذا الحساب موقوف من إعدادات Firebase Authentication ولا يمكن تسجيل الدخول به حالياً.',
      };
    case 'auth/internal-error':
    default:
      return {
        code: code || 'unknown',
        title: 'تعذر إتمام تسجيل الدخول',
        message: 'حدث خطأ أثناء فتح نافذة تسجيل الدخول بحساب جوجل. يمكنك المحاولة مرة أخرى أو فتح الموقع في تبويب مستقل.',
        hint: code ? `رمز الخطأ: ${code}` : undefined,
        showOpenNewTab: true,
      };
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function extractFriendlyErrorMessage(error: unknown): string {
  const authCode = getFirebaseErrorCode(error);
  if (authCode) {
    return getAuthErrorDetails(error).message;
  }
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('Quota exceeded')) {
    return 'تم الوصول للحد اليومي للعمليات على قاعدة البيانات. يرجى المحاولة لاحقاً.';
  }
  if (raw.includes('Missing or insufficient permissions') || raw.includes('permission-denied')) {
    return 'ليس لديك صلاحية لإتمام هذا الإجراء. تأكد من تسجيل الدخول بحساب موثق.';
  }
  if (raw.includes('network-request-failed')) {
    return 'تعذر الاتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مرة أخرى.';
  }
  return 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
