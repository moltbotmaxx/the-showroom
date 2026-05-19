import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ===== USUARIOS =====
export const getUser = async (uid: string) => {
  const userDoc = await getDoc(doc(db, "Users", uid));
  return userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : null;
};

export const getUserByEmail = async (email: string) => {
  const q = query(collection(db, "Users"), where("email", "==", email));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const userDoc = snapshot.docs[0];
  return { id: userDoc.id, ...userDoc.data() };
};

export const getAllUsers = async () => {
  const snapshot = await getDocs(collection(db, "Users"));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const createUser = async (uid: string, userData: any) => {
  await setDoc(doc(db, "Users", uid), {
    ...userData,
    creadoEn: serverTimestamp(),
    actualizadoEn: serverTimestamp(),
  });
};

export const updateUser = async (uid: string, userData: any) => {
  await updateDoc(doc(db, "Users", uid), {
    ...userData,
    actualizadoEn: serverTimestamp(),
  });
};

export const deleteUserDoc = async (uid: string) => {
  await deleteDoc(doc(db, "Users", uid));
};

// ===== TARJETAS CONFIG =====
export const getCardConfig = async (nivel: string) => {
  const cardDoc = await getDoc(doc(db, "tarjetasConfig", nivel));
  return cardDoc.exists() ? { id: cardDoc.id, ...cardDoc.data() } : null;
};

export const getAllCardConfigs = async () => {
  const snapshot = await getDocs(collection(db, "tarjetasConfig"));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const updateCardConfig = async (nivel: string, configData: any) => {
  await updateDoc(doc(db, "tarjetasConfig", nivel), {
    ...configData,
    actualizadoEn: serverTimestamp(),
  });
};

// ===== BENEFICIOS =====
export const getBenefitsByLevel = async (nivel: string) => {
  const q = query(collection(db, "beneficios"), where("nivelTarjeta", "==", nivel));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getAllBenefits = async () => {
  const snapshot = await getDocs(collection(db, "beneficios"));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const createBenefit = async (benefitData: any) => {
  const docRef = await addDoc(collection(db, "beneficios"), {
    ...benefitData,
    creadoEn: serverTimestamp(),
    actualizadoEn: serverTimestamp(),
  });
  return docRef.id;
};

export const updateBenefit = async (benefitId: string, benefitData: any) => {
  await updateDoc(doc(db, "beneficios", benefitId), {
    ...benefitData,
    actualizadoEn: serverTimestamp(),
  });
};

export const deleteBenefit = async (benefitId: string) => {
  await deleteDoc(doc(db, "beneficios", benefitId));
};

// ===== AUDITORÍA =====
export const logAuditAction = async (
  usuarioId: string,
  accion: string,
  usuarioAfectado?: string,
  cambios?: any
) => {
  await addDoc(collection(db, "registroAuditoria"), {
    usuarioId,
    accion,
    usuarioAfectado,
    cambios,
    creadoEn: serverTimestamp(),
  });
};
