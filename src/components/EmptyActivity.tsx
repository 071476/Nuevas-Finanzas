import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";

interface EmptyActivityProps {
  colors: {
    background: string;
    foreground: string;
    mutedForeground: string;
    primary: string;
    shadowDark: string;
    shadowLight: string;
    radius: number;
    border: string;
  };
  message?: string;
  subtext?: string;
}

export function EmptyActivity({
  colors,
  message = "No hay actividad reciente",
  subtext = "Tus movimientos aparecerán aquí",
}: EmptyActivityProps) {
  const cardShadow =
    Platform.OS === "web"
      ? ({
          // @ts-ignore
          boxShadow: `4px 4px 12px ${colors.shadowDark}, -4px -4px 12px ${colors.shadowLight}`,
        } as any)
      : {
          shadowColor: colors.shadowDark,
          shadowOffset: { width: 4, height: 4 },
          shadowOpacity: 0.22,
          shadowRadius: 10,
          elevation: 3,
        };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.background,
          borderRadius: colors.radius,
        },
        cardShadow,
      ]}
    >
      {/* Icono neumórfico */}
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: colors.primary + "12",
            borderRadius: 28,
          },
        ]}
      >
        <Feather name="inbox" size={28} color={colors.primary} style={{ opacity: 0.7 }} />
      </View>

      <Text
        style={[
          styles.message,
          { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
        ]}
      >
        {message}
      </Text>

      <Text
        style={[
          styles.subtext,
          { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
        ]}
      >
        {subtext}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
    marginTop: 8,
    marginBottom: 8,
  },
  iconWrap: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  message: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 6,
  },
  subtext: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
});
