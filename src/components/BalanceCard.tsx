import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { NeuromorphicView } from "./NeuromorphicView";
import { useColors } from "../hooks/useColors";

interface BalanceCardProps {
  usdBalance: number;
  mxnBalance: number;
  usdToMxn: number;
  mxnToUsd: number;
}

export function BalanceCard({
  usdBalance,
  mxnBalance,
  usdToMxn,
  mxnToUsd,
}: BalanceCardProps) {
  const colors = useColors();

  return (
    <NeuromorphicView style={styles.container} intensity="strong">
      <View style={styles.balanceRow}>
        <View style={styles.balanceSection}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Saldo USD
          </Text>
          <Text
            style={[
              styles.amount,
              { color: colors.primary, fontFamily: "Inter_700Bold" },
            ]}
          >
            ${usdBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </Text>
          <Text style={[styles.rate, { color: colors.mutedForeground }]}>
            $1 USD = ${usdToMxn.toFixed(2)} MXN
          </Text>
        </View>

        <View
          style={[styles.divider, { backgroundColor: colors.border }]}
        />

        <View style={styles.balanceSection}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Saldo MXN
          </Text>
          <Text
            style={[
              styles.amount,
              { color: colors.destructive, fontFamily: "Inter_700Bold" },
            ]}
          >
            ${mxnBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </Text>
          <Text style={[styles.rate, { color: colors.mutedForeground }]}>
            $1 MXN = {mxnToUsd.toFixed(3)} USD
          </Text>
        </View>
      </View>
    </NeuromorphicView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  balanceSection: {
    flex: 1,
    alignItems: "center",
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  amount: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  rate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  divider: {
    width: 1,
    height: 60,
    marginHorizontal: 12,
  },
});
