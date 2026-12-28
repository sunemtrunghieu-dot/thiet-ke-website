import {initializeApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  inMemoryPersistence,
  setPersistence,
} from 'firebase/auth';
import {doc, getDocFromServer, getFirestore} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'sunemtrunghieu@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'sunemtrunghieu@gmail.com',
  'dr.thien@letrungthien.com',
] as const;

export function isBootstrappedAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (BOOTSTRAPPED_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export const INTERNAL_ACCOUNT_DOMAIN = 'letrungthien.local';

const app = initializeApp(firebaseConfig);
const dbId = (firebaseConfig.firestoreDatabaseId || '').trim();
export const db =
  dbId && dbId !== '(default)' ? getFirestore(app, dbId) : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({prompt: 'select_account'});

// Secondary auth instance used exclusively by Admin to create username/password
// accounts without signing out the current Admin session.
const secondaryApp = initializeApp(firebaseConfig, 'admin-user-creator');
export const secondaryAuth = getAuth(secondaryApp);
void setPersistence(secondaryAuth, inMemoryPersistence);

export function toAccountAuthEmail(usernameOrEmail: string): string {
  const cleaned = usernameOrEmail.trim().toLowerCase();
  if (cleaned.includes('@')) {
    return cleaned;
  }
  return `${cleaned}@${INTERNAL_ACCOUNT_DOMAIN}`;
}

export function emailToKey(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replaceAll('_', '_u')
    .replaceAll('-', '_m')
    .replaceAll('.', '_d')
    .replaceAll('@', '_a')
    .replaceAll('+', '_p');
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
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
