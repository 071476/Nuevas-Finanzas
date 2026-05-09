import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { NeuromorphicView } from "./NeuromorphicView";
import { useColors } from "../hooks/useColors";

export interface Transaction {
  id: string;
  type: "deposit" | "buy_usd" | "sell_usd" | "send" | "receive" | "purchase";
  amount: number;
  currency: "USD" | "MXN";
  description: string;
  date: string;
}

const typeConfig: Record<
  Transaction["type"],
  { icon: keyof typeof Feather.glyphMap; label: string }
> = {
  deposit: { icon: "arrow-down-circle", label: "Deposito" },
  buy_usd: { icon: "trending-up", label: "Compra USD" },
  sell_usd: { icon: "trending-down", label: "Venta USD" },
  send: { icon: "send", label: "Envio" },
  receive: { icon: "download", label: "Recibido" },
  purchase: { icon: "shopping-bag", label: "Compra" },
};

interface TransactionItemProps {
  transaction: Transaction;
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const colors = useColors();
  const config = typeConfig[transaction.type];
  const isPositive =
    transaction.type === "deposit" ||
    transaction.type === "receive" ||
    transaction.type === "sell_usd";
  const amountColor = isPositive ? colors.success : colors.destructive;

  return (
    <NeuromorphicView style={styles.container} intensity="light">
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: amountColor + "15",
            borderRadius: colors.radius,
          },
        ]}
      >
        <Feather name={config.icon} size={20} color={amountColor} />
      </View>
      <View style={styles.details}>
        <Text
          style={[
            styles.title,
            { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
          ]}
        >
          {transaction.description}
        </Text>
        <Text
          style={[
            styles.subtitle,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          {config.label} · {transaction.date}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: amountColor, fontFamily: "Inter_700Bold" },
        ]}
      >
        {isPositive ? "+" : "-"}${Math.abs(transaction.amount).toLocaleString("en-US", {
          minimumFractionDigits: 2,
        })}{" "}
        {transaction.currency}
      </Text>
    </NeuromorphicView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 10,
  },
  iconContainer: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
  },
});
