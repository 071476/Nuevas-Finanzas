import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Alert } from "react-native";
import type { Transaction } from "../components/TransactionItem";
import { auth, db } from "../../firebaseConfig";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

interface UserProfile {
  name: string;
  email: string;
  cardNumber: string;
  accountNumber: string;
  notificationsEnabled: boolean;
}

interface AppState {
  usdBalance: number;
  mxnBalance: number;
  usdToMxn: number;
  mxnToUsd: number;
  realUsdToMxn: number;
  lastUpdate: string;
  transactions: Transaction[];
  user: UserProfile;
  isLoggedIn: boolean;
  firebaseUser: User | null;
}

interface AppContextType extends AppState {
  buyUsd: (amountMxn: number) => void;
  sellUsd: (amountUsd: number) => void;
  depositMxn: (amount: number) => void;
  sendMoney: (amount: number, currency: "USD" | "MXN") => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  toggleNotifications: () => void;
}

const defaultTransactions: Transaction[] = [];
const AppContext = createContext<AppContextType | undefined>(undefined);
const PROFIT_MARGIN = 0.0025;

// Generadores de datos financieros únicos por usuario
function generateAccountNumber(): string {
  return "PAY-" + Date.now().toString().slice(-6);
}

function generateCardNumber(): string {
  let num = "4";
  for (let i = 0; i < 15; i++) num += Math.floor(Math.random() * 10);
  return num;
}

function generateCLABE(): string {
  const prefix = "0021878744";
  let num = prefix;
  for (let i = 0; i < 7; i++) num += Math.floor(Math.random() * 10);
  let sum = 0;
  for (const c of num) sum += parseInt(c);
  num += (sum % 10).toString();
  return num;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [state, setState] = useState<AppState>({
    usdBalance: 0,
    mxnBalance: 0,
    usdToMxn: 17.62,
    mxnToUsd: 0.057,
    realUsdToMxn: 17.62,
    lastUpdate: "Cargando...",
    transactions: defaultTransactions,
    user: {
      name: "ALI GARCÍA FERNÁNDEZ",
      email: "ali@paydolar.mx",
      cardNumber: "4412000000008892",
      accountNumber: "1234567890",
      notificationsEnabled: true,
    },
    isLoggedIn: true,
    firebaseUser: null,
  });

  // Escuchar cambios de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        // Cargar perfil desde Firestore
        const docRef = doc(db, "users", user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          setState(prev => ({
            ...prev,
            isLoggedIn: true,
            firebaseUser: user,
            user: {
              name: data.name || user.displayName || "",
              email: data.email || user.email || "",
              cardNumber: data.cardNumber || "",
              accountNumber: data.accountNumber || "",
              notificationsEnabled: data.notificationsEnabled ?? true,
            },
            usdBalance: data.usdBalance || 0,
            mxnBalance: data.mxnBalance || 5000,
          }));
        } else {
          // Si el perfil no existe en Firestore, usamos datos básicos del usuario autenticado
          setState(prev => ({
            ...prev,
            isLoggedIn: true,
            firebaseUser: user,
            user: {
              name: user.displayName || user.email || "Usuario",
              email: user.email || "",
              cardNumber: "•••• •••• •••• ••••",
              accountNumber: "Pendiente",
              notificationsEnabled: true,
            },
            usdBalance: 0,
            mxnBalance: 0,
          }));
        }
      } else {
        setFirebaseUser(null);
        setState(prev => ({ ...prev, isLoggedIn: true, firebaseUser: null }));
      }
    });
    return () => unsubscribe();
  }, []);

  // Obtener tipo de cambio real
  const fetchExchangeRate = useCallback(async () => {
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD');
      const data = await response.json();
      const realRate = data.rates.MXN;
      const buyPrice = realRate * (1 + PROFIT_MARGIN);
      const sellPrice = realRate * (1 - PROFIT_MARGIN);
      const now = new Date();
      const lastUpdate = now.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
      setState(prev => ({
        ...prev,
        realUsdToMxn: realRate,
        usdToMxn: buyPrice,
        mxnToUsd: 1 / sellPrice,
        lastUpdate: lastUpdate,
      }));
    } catch (error) {
      console.log("Error al obtener tipo de cambio, usando valores por defecto.");
    }
  }, []);

  useEffect(() => {
    fetchExchangeRate();
    const interval = setInterval(fetchExchangeRate, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchExchangeRate]);

  const addTransaction = useCallback((tx: Omit<Transaction, "id" | "date">) => {
    const newTx: Transaction = {
      ...tx,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
    };
    setState(prev => ({ ...prev, transactions: [newTx, ...prev.transactions] }));
  }, []);

  const buyUsd = useCallback((amountMxn: number) => {
    if (amountMxn > state.mxnBalance) {
      Alert.alert("Saldo insuficiente", "No tienes suficientes MXN.");
      return;
    }
    const usdAmount = amountMxn * state.mxnToUsd;
    setState(prev => ({
      ...prev,
      mxnBalance: prev.mxnBalance - amountMxn,
      usdBalance: prev.usdBalance + usdAmount,
    }));
    addTransaction({ type: "buy_usd", amount: usdAmount, currency: "USD", description: `Compra de $${usdAmount.toFixed(2)} USD` });
  }, [state.mxnBalance, state.mxnToUsd, addTransaction]);

  const sellUsd = useCallback((amountUsd: number) => {
    if (amountUsd > state.usdBalance) {
      Alert.alert("Saldo insuficiente", "No tienes suficientes USD.");
      return;
    }
    const mxnAmount = amountUsd * state.usdToMxn;
    setState(prev => ({
      ...prev,
      usdBalance: prev.usdBalance - amountUsd,
      mxnBalance: prev.mxnBalance + mxnAmount,
    }));
    addTransaction({ type: "sell_usd", amount: amountUsd, currency: "USD", description: `Venta de $${amountUsd.toFixed(2)} USD` });
  }, [state.usdBalance, state.usdToMxn, addTransaction]);

  const depositMxn = useCallback((amount: number) => {
    setState(prev => ({ ...prev, mxnBalance: prev.mxnBalance + amount }));
    addTransaction({ type: "deposit", amount, currency: "MXN", description: `Deposito de $${amount.toFixed(2)} MXN` });
  }, [addTransaction]);

  const sendMoney = useCallback((amount: number, currency: "USD" | "MXN") => {
    if (currency === "USD" && amount > state.usdBalance) {
      Alert.alert("Saldo insuficiente", "No tienes suficientes USD.");
      return;
    }
    if (currency === "MXN" && amount > state.mxnBalance) {
      Alert.alert("Saldo insuficiente", "No tienes suficientes MXN.");
      return;
    }
    setState(prev => ({
      ...prev,
      usdBalance: currency === "USD" ? prev.usdBalance - amount : prev.usdBalance,
      mxnBalance: currency === "MXN" ? prev.mxnBalance - amount : prev.mxnBalance,
    }));
    addTransaction({ type: "send", amount, currency, description: `Envio de $${amount.toFixed(2)} ${currency}` });
  }, [state.usdBalance, state.mxnBalance, addTransaction]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      Alert.alert("Error de inicio de sesión", error.message);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = cred.user.uid;
      // Generar datos financieros para el nuevo usuario
      const accountNumber = generateAccountNumber();
      const cardNumber = generateCardNumber();
      const clabe = generateCLABE();
      await setDoc(doc(db, "users", uid), {
        name,
        email,
        accountNumber,
        cardNumber,
        clabe,
        usdBalance: 100,
        mxnBalance: 5000,
        notificationsEnabled: true,
        createdAt: new Date().toISOString(),
      });
    } catch (error: any) {
      Alert.alert("Error de registro", error.message);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      Alert.alert("Error al cerrar sesión", error.message);
    }
  }, []);

  const toggleNotifications = useCallback(() => {
    setState(prev => ({
      ...prev,
      user: { ...prev.user, notificationsEnabled: !prev.user.notificationsEnabled },
    }));
  }, []);

  return (
    <AppContext.Provider value={{ ...state, firebaseUser, buyUsd, sellUsd, depositMxn, sendMoney, login, register, logout, toggleNotifications }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
