import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TextInput,
  Modal,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import type { Transaction } from "../components/TransactionItem";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "../hooks/useColors";
import { useApp } from "../context/AppContext";
import { NeumorphicButton } from "../components/NeumorphicButton";
import { BalanceCard } from "../components/BalanceCard";
import { TransactionItem } from "../components/TransactionItem";
import { SectionHeader } from "../components/SectionHeader";
import { NeuromorphicView } from "../components/NeuromorphicView";
import { EmptyActivity } from "../components/EmptyActivity";

// ── Static SPEI deposit data (example values) ─────────────────────────────
const BANK_NAME = "STP / BANCO FRONTERA";
const CLABE_RAW = "002187874412000088";

function formatClabe(raw: string): string {
  return raw.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

// ── Deposit Instructions Modal ─────────────────────────────────────────────
function DepositModal({
  visible,
  onClose,
  userName,
  colors,
}: {
  visible: boolean;
  onClose: () => void;
  userName: string;
  colors: any;
}) {
  const [copied, setCopied] = useState(false);
  const clabeFormatted = formatClabe(CLABE_RAW);

  const handleCopyClabe = () => {
    if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(CLABE_RAW).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const raised = Platform.OS === "web"
    ? { boxShadow: `8px 8px 20px ${colors.shadowDark}, -8px -8px 20px ${colors.shadowLight}` }
    : { shadowColor: colors.shadowDark, shadowOffset: { width: 8, height: 8 }, shadowOpacity: 0.42, shadowRadius: 16, elevation: 10 };

  const inset = Platform.OS === "web"
    ? { boxShadow: `inset 4px 4px 10px ${colors.shadowDark}, inset -4px -4px 10px ${colors.shadowLight}` }
    : { shadowColor: colors.shadowDark, shadowOffset: { width: 3, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 1 };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={modal.backdrop}>
        <View
          style={[
            modal.sheet,
            { backgroundColor: colors.background, borderRadius: 32 },
            Platform.OS === "web"
              ? {
                  // @ts-ignore
                  boxShadow: `0 24px 64px rgba(0,0,0,0.28), 14px 14px 32px ${colors.shadowDark}, -14px -14px 32px ${colors.shadowLight}`,
                }
              : {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 20 },
                  shadowOpacity: 0.3,
                  shadowRadius: 32,
                  elevation: 24,
                },
          ]}
        >
          {/* ── Header ── */}
          <View style={modal.header}>
            <View style={[modal.iconBubble, { backgroundColor: colors.primary + "15", borderRadius: 20 }]}>
              <Feather name="credit-card" size={28} color={colors.primary} />
            </View>
            <Text style={[modal.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Instrucciones de Depósito MXN
            </Text>
            <Text style={[modal.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Realiza tu transferencia vía SPEI
            </Text>
          </View>

          {/* ── Info Card (inset neumorphic) ── */}
          <View
            style={[
              modal.infoCard,
              { backgroundColor: colors.background, borderRadius: 20 },
              Platform.OS === "web"
                ? {
                    // @ts-ignore
                    boxShadow: `inset 5px 5px 14px ${colors.shadowDark}, inset -5px -5px 14px ${colors.shadowLight}`,
                  }
                : inset,
            ]}
          >
            {/* Beneficiario */}
            <DataRow
              label="Beneficiario"
              value={userName}
              colors={colors}
              icon="user"
            />
            <Divider colors={colors} />

            {/* Banco */}
            <DataRow
              label="Banco"
              value={BANK_NAME}
              colors={colors}
              icon="home"
            />
            <Divider colors={colors} />

            {/* CLABE — big, easy to read */}
            <View style={modal.clabeBlock}>
              <View style={modal.dataLabelRow}>
                <Feather name="hash" size={13} color={colors.mutedForeground} />
                <Text style={[modal.dataLabel, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                  CLABE Interbancaria
                </Text>
              </View>
              <Text
                style={[
                  modal.clabeValue,
                  {
                    color: colors.foreground,
                    fontFamily: "Inter_700Bold",
                    letterSpacing: 2.5,
                  },
                ]}
                selectable
              >
                {clabeFormatted}
              </Text>

              {/* Copy CLABE button — full-width, protagonist */}
              <TouchableOpacity
                onPress={handleCopyClabe}
                activeOpacity={0.8}
                style={{ marginTop: 14 }}
              >
                <View
                  style={[
                    modal.copyBtn,
                    {
                      backgroundColor: copied ? colors.success : colors.primary,
                      borderRadius: 16,
                    },
                    Platform.OS === "web"
                      ? {
                          // @ts-ignore
                          boxShadow: copied
                            ? `6px 6px 18px ${colors.shadowDark}, -4px -4px 12px ${colors.shadowLight}, 0 6px 22px ${colors.success}60`
                            : `6px 6px 18px ${colors.shadowDark}, -4px -4px 12px ${colors.shadowLight}, 0 6px 22px ${colors.primary}60`,
                        }
                      : {
                          shadowColor: copied ? colors.success : colors.primary,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.45,
                          shadowRadius: 12,
                          elevation: 10,
                        },
                  ]}
                >
                  <Feather
                    name={copied ? "check-circle" : "copy"}
                    size={18}
                    color="#fff"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={[modal.copyBtnText, { fontFamily: "Inter_700Bold", fontSize: 16 }]}>
                    {copied ? "¡CLABE Copiada!" : "Copiar CLABE"}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Close button ── */}
          <TouchableOpacity onPress={onClose} activeOpacity={0.8}>
            <View
              style={[
                modal.closeBtn,
                { backgroundColor: colors.background, borderRadius: 18 },
                Platform.OS === "web"
                  ? {
                      // @ts-ignore
                      boxShadow: `7px 7px 18px ${colors.shadowDark}, -7px -7px 18px ${colors.shadowLight}`,
                    }
                  : {
                      shadowColor: colors.shadowDark,
                      shadowOffset: { width: 7, height: 7 },
                      shadowOpacity: 0.4,
                      shadowRadius: 14,
                      elevation: 8,
                    },
              ]}
            >
              <Text style={[modal.closeBtnText, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                Cerrar
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ── Small helpers ──────────────────────────────────────────────────────────
function DataRow({
  label,
  value,
  colors,
  icon,
  valueColor,
}: {
  label: string;
  value: string;
  colors: any;
  icon: keyof typeof Feather.glyphMap;
  valueColor?: string;
}) {
  return (
    <View style={modal.dataRow}>
      <View style={modal.dataLabelRow}>
        <Feather name={icon} size={13} color={colors.mutedForeground} />
        <Text style={[modal.dataLabel, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
          {label}
        </Text>
      </View>
      <Text
        style={[modal.dataValue, { color: valueColor || colors.foreground, fontFamily: "Inter_700Bold" }]}
        selectable
      >
        {value}
      </Text>
    </View>
  );
}

function Divider({ colors }: { colors: any }) {
  return <View style={[modal.divider, { backgroundColor: colors.border }]} />;
}

// ── Main Screen ────────────────────────────────────────────────────────────
export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { usdBalance, mxnBalance, usdToMxn, mxnToUsd, realUsdToMxn, lastUpdate, transactions, buyUsd, sellUsd, user } = useApp();

  const [amount, setAmount] = useState("");
  const [showBuyForm, setShowBuyForm] = useState(false);
  const [showSellForm, setShowSellForm] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const handleBuy = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido en MXN");
      return;
    }
    buyUsd(val);
    setAmount("");
    setShowBuyForm(false);
  };

  const handleSell = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido en USD");
      return;
    }
    sellUsd(val);
    setAmount("");
    setShowSellForm(false);
  };

  return (
    <>
      {/* ── Deposit SPEI Modal ── */}
      <DepositModal
        visible={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        userName={user.name}
        colors={colors}
      />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{
          paddingTop: insets.top + webTopInset + 16,
          paddingBottom: insets.bottom + webBottomInset + 100,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.greeting, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Dashboard
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Compra y venta de divisas
        </Text>

        {/* ── Tipo de cambio en tiempo real ── */}
        <NeuromorphicView style={styles.rateContainer} intensity="medium" inset>
          <View style={styles.rateRow}>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                Compra
              </Text>
              <Text style={[styles.rateValue, { color: colors.success, fontFamily: "Inter_700Bold" }]}>
                $ {(1 / mxnToUsd).toFixed(2)} MXN
              </Text>
            </View>
            <View style={[styles.rateDivider, { backgroundColor: colors.border }]} />
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                Venta
              </Text>
              <Text style={[styles.rateValue, { color: colors.destructive, fontFamily: "Inter_700Bold" }]}>
                $ {usdToMxn.toFixed(2)} MXN
              </Text>
            </View>
          </View>
          <Text style={[styles.rateFooter, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Precio real: $ {realUsdToMxn ? realUsdToMxn.toFixed(2) : "..."} MXN · Última actualización: {lastUpdate || "Cargando..."}
          </Text>
        </NeuromorphicView>

        <View style={styles.actionRow}>
          <NeumorphicButton
            title="Comprar USD"
            icon="arrow-up-circle"
            color={colors.primary}
            textColor={colors.primaryForeground}
            onPress={() => {
              setShowBuyForm(!showBuyForm);
              setShowSellForm(false);
              setAmount("");
            }}
            style={styles.actionButton}
          />
          <NeumorphicButton
            title="Vender USD"
            icon="arrow-down-circle"
            color={colors.primary}
            textColor={colors.primaryForeground}
            onPress={() => {
              setShowSellForm(!showSellForm);
              setShowBuyForm(false);
              setAmount("");
            }}
            style={styles.actionButton}
          />
        </View>

        {showBuyForm && (
          <NeuromorphicView style={styles.formCard} inset>
            <Text style={[styles.formLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Monto en MXN a convertir
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius, fontFamily: "Inter_400Regular" }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Ej: 1000"
              placeholderTextColor={colors.mutedForeground}
            />
            {amount && !isNaN(parseFloat(amount)) && (
              <Text style={[styles.preview, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
                Recibirás ~${(parseFloat(amount) * mxnToUsd).toFixed(2)} USD
              </Text>
            )}
            <NeumorphicButton
              title="Confirmar Compra"
              onPress={handleBuy}
              color={colors.primary}
              textColor={colors.primaryForeground}
              fullWidth
              size="small"
            />
          </NeuromorphicView>
        )}

        {showSellForm && (
          <NeuromorphicView style={styles.formCard} inset>
            <Text style={[styles.formLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Monto en USD a vender
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius, fontFamily: "Inter_400Regular" }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Ej: 50"
              placeholderTextColor={colors.mutedForeground}
            />
            {amount && !isNaN(parseFloat(amount)) && (
              <Text style={[styles.preview, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
                Recibirás ~${(parseFloat(amount) * usdToMxn).toFixed(2)} MXN
              </Text>
            )}
            <NeumorphicButton
              title="Confirmar Venta"
              onPress={handleSell}
              color={colors.primary}
              textColor={colors.primaryForeground}
              fullWidth
              size="small"
            />
          </NeuromorphicView>
        )}

        <BalanceCard
          usdBalance={usdBalance}
          mxnBalance={mxnBalance}
          usdToMxn={usdToMxn}
          mxnToUsd={mxnToUsd}
        />

        {/* ── Depositar button — now opens SPEI modal ── */}
        <View style={styles.depositSection}>
          <NeumorphicButton
            title="Depositar MXN"
            icon="credit-card"
            color={colors.success}
            textColor="#ffffff"
            onPress={() => setShowDepositModal(true)}
            fullWidth
            size="large"
          />
        </View>

        <SectionHeader title="Historial" subtitle="Movimientos recientes" />

        {/*
          ── FlatList preparada para Firebase ────────────────────────────
          Cuando conectes Firestore, solo pasa el array del snapshot aquí:
            data={firestoreTransactions}
          El resto (keyExtractor, renderItem, ListEmptyComponent) no cambia.
        */}
        <FlatList<Transaction>
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionItem transaction={item} />}
          ListEmptyComponent={<EmptyActivity colors={colors} />}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
        />
      </ScrollView>
    </>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  greeting: { fontSize: 28, fontWeight: "700", marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  rateContainer: {
    padding: 16,
    marginBottom: 20,
  },
  rateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  rateItem: {
    alignItems: "center",
    flex: 1,
  },
  rateLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  rateValue: {
    fontSize: 22,
    fontWeight: "700",
  },
  rateDivider: {
    width: 1,
    height: 40,
    marginHorizontal: 8,
  },
  rateFooter: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 10,
  },
  actionRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  actionButton: { flex: 1 },
  depositSection: { marginTop: 16, marginBottom: 8 },
  formCard: { marginBottom: 16, padding: 16 },
  formLabel: { fontSize: 14, fontWeight: "600", marginBottom: 10 },
  input: { height: 48, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, marginBottom: 12 },
  preview: { fontSize: 14, marginBottom: 12, textAlign: "center" },
});

const modal = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    paddingTop: 32,
    paddingBottom: 28,
    paddingHorizontal: 24,
    marginHorizontal: 0,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  iconBubble: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
  },
  infoCard: {
    paddingVertical: 6,
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  dataRow: {
    paddingVertical: 14,
  },
  dataLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 5,
  },
  dataLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  dataValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    opacity: 0.45,
  },
  clabeBlock: {
    paddingVertical: 16,
  },
  clabeValue: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 6,
    letterSpacing: 2,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    paddingHorizontal: 20,
    alignSelf: "stretch",
  },
  copyBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  closeBtn: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
