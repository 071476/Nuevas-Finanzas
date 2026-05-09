import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";

interface DigitalCardProps {
  cardNumber: string;
  holderName: string;
  usdBalance: number;
  mxnBalance: number;
  cvv?: string;
  expiry?: string;
}

const REVEAL_SECONDS = 30;

export function DigitalCard({
  cardNumber,
  holderName,
  cvv = "248",
  expiry = "12/28",
}: DigitalCardProps) {
  // ── Entrance animation ──────────────────────────────────────────────────
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(28)).current;

  // useNativeDriver only on native — web falls back to JS driver
  const nativeDriver = Platform.OS !== "web";

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 520, delay: 80, useNativeDriver: nativeDriver }),
      Animated.timing(slideAnim, { toValue: 0, duration: 480, delay: 80, useNativeDriver: nativeDriver }),
    ]).start();
  }, []);

  // ── Reveal / eye ────────────────────────────────────────────────────────
  const [revealed, setRevealed]     = useState(false);
  const [countdown, setCountdown]   = useState(REVEAL_SECONDS);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountdown = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCountdown(REVEAL_SECONDS);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          setRevealed(false);
          return REVEAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const toggleReveal = () => {
    if (revealed) {
      if (countdownRef.current) clearInterval(countdownRef.current);
      setRevealed(false);
      setCountdown(REVEAL_SECONDS);
    } else {
      setRevealed(true);
      startCountdown();
    }
  };

  useEffect(() => () => { if (countdownRef.current) clearInterval(countdownRef.current); }, []);

  // ── Tap-to-copy ─────────────────────────────────────────────────────────
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    try {
      if (Platform.OS === "web") {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(cardNumber);
        }
      } else {
        await Clipboard.setStringAsync(cardNumber);
      }
    } catch (_) {}
    if (copyTimer.current) clearTimeout(copyTimer.current);
    setCopied(true);
    copyTimer.current = setTimeout(() => setCopied(false), 2200);
  };

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // ── Derived display values ───────────────────────────────────────────────
  const first4 = cardNumber.slice(0, 4);
  const last4  = cardNumber.slice(-4);
  const fullFormatted = `${cardNumber.slice(0,4)} ${cardNumber.slice(4,8)} ${cardNumber.slice(8,12)} ${cardNumber.slice(12,16)}`;

  const displayNumber = revealed
    ? fullFormatted
    : `${first4}  ••••  ••••  ${last4}`;
  const displayExpiry = revealed ? expiry : "••/••";
  const displayCvv    = revealed ? cvv    : "•••";

  // ── Neumorphic outer shadow ──────────────────────────────────────────────
  const neuShadow: object =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow: "12px 12px 28px #A3B1C6, -12px -12px 28px #FFFFFF",
        }
      : {
          shadowColor: "#A3B1C6",
          shadowOffset: { width: 10, height: 12 },
          shadowOpacity: 0.65,
          shadowRadius: 18,
          elevation: 14,
        };

  return (
    <Animated.View
      style={[
        styles.outerWrapper,
        neuShadow,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <LinearGradient
        colors={["#1E4FBF", "#1A3FA8", "#162E8A"]}
        start={{ x: 0.0, y: 0.0 }}
        end={{ x: 1.0, y: 1.0 }}
        style={styles.card}
      >
        {/* ── Decorative background circles ── */}
        <View style={styles.decor1} />
        <View style={styles.decor2} />

        {/* ── Row 1: PayDolar logo | Network + ACTIVA ── */}
        <View style={styles.topRow}>
          <Text style={styles.brandLogo}>PayDolar</Text>
          <View style={styles.topRight}>
            <View style={styles.activaBadge}>
              <View style={styles.ledDot} />
              <Text style={styles.activaText}>ACTIVA</Text>
            </View>
            <Text style={styles.networkLogo}>GLOBAL PAY</Text>
          </View>
        </View>

        {/* ── Row 2: Chip + NFC ── */}
        <View style={styles.chipRow}>
          <View style={styles.chip}>
            <View style={styles.chipLine} />
            <View style={styles.chipLine} />
            <View style={styles.chipLine} />
          </View>
          <Text style={styles.nfcText}>))))</Text>
        </View>

        {/* ── Row 3: Card number + eye toggle ── */}
        <View style={styles.numberSection}>
          <View style={styles.numberLabelRow}>
            <Text style={styles.fieldLabel}>NÚMERO DE TARJETA</Text>
            <TouchableOpacity onPress={toggleReveal} style={styles.eyeBtn} hitSlop={12}>
              <Feather
                name={revealed ? "eye-off" : "eye"}
                size={16}
                color="rgba(255,255,255,0.75)"
              />
              {revealed && (
                <View style={styles.countdownBadge}>
                  <Text style={styles.countdownText}>{countdown}s</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={handleCopy} activeOpacity={0.75}>
            <Text style={styles.cardNumber}>{displayNumber}</Text>
            {copied ? (
              <Text style={styles.copiedMsg}>✅ Número copiado</Text>
            ) : (
              <Text style={styles.tapHint}>Toca para copiar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Row 4: Holder | Expiry | CVV ── */}
        <View style={styles.bottomRow}>
          <View style={styles.bottomCell}>
            <Text style={styles.fieldLabel}>TITULAR</Text>
            <Text style={styles.holderName} numberOfLines={1}>{holderName}</Text>
          </View>
          <View style={styles.bottomCellCenter}>
            <Text style={styles.fieldLabel}>VENCE</Text>
            <Text style={styles.fieldValue}>{displayExpiry}</Text>
          </View>
          <View style={styles.bottomCellRight}>
            <Text style={styles.fieldLabel}>CVV</Text>
            <Text style={styles.fieldValue}>{displayCvv}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    borderRadius: 24,
    backgroundColor: "#E0E5EC",
    marginVertical: 4,
  },
  card: {
    borderRadius: 24,
    padding: 22,
    height: 230,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  // ── Decorative circles ──────────────────────────────────────────────────
  decor1: {
    position: "absolute",
    right: -50,
    top: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  decor2: {
    position: "absolute",
    left: -30,
    bottom: -30,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  // ── Top row ─────────────────────────────────────────────────────────────
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brandLogo: {
    color: "#FFFFFF",
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontStyle: "italic",
    letterSpacing: 0.5,
  },
  topRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  activaBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(39,174,96,0.2)",
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 5,
    borderWidth: 1,
    borderColor: "rgba(39,174,96,0.4)",
  },
  ledDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#2ECC71",
  },
  activaText: {
    color: "#2ECC71",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  networkLogo: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    letterSpacing: 2.5,
  },
  // ── Chip row ────────────────────────────────────────────────────────────
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  chip: {
    width: 40,
    height: 28,
    backgroundColor: "rgba(255,215,0,0.78)",
    borderRadius: 5,
    padding: 5,
    justifyContent: "space-between",
  },
  chipLine: {
    height: 1.5,
    backgroundColor: "rgba(160,120,0,0.55)",
    borderRadius: 1,
  },
  nfcText: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 13,
    letterSpacing: -3,
    fontFamily: "Inter_400Regular",
  },
  // ── Number section ───────────────────────────────────────────────────────
  numberSection: {
    gap: 2,
  },
  numberLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldLabel: {
    color: "rgba(255,255,255,0.50)",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
  eyeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  countdownBadge: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  countdownText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
  cardNumber: {
    color: "#FFFFFF",
    fontSize: 19,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    letterSpacing: 2.5,
    marginTop: 2,
  },
  tapHint: {
    color: "rgba(255,255,255,0.30)",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
    marginTop: 2,
  },
  copiedMsg: {
    color: "#2ECC71",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  // ── Bottom row ───────────────────────────────────────────────────────────
  bottomRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  bottomCell: {
    flex: 1,
    gap: 3,
  },
  bottomCellCenter: {
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
  },
  bottomCellRight: {
    alignItems: "flex-end",
    gap: 3,
  },
  holderName: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  fieldValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    letterSpacing: 1.5,
  },
});
