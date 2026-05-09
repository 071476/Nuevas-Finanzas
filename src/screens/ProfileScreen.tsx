import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "../hooks/useColors";
import { useApp } from "../context/AppContext";
import { NeuromorphicView } from "../components/NeuromorphicView";
import { NeumorphicButton } from "../components/NeumorphicButton";
import { SectionHeader } from "../components/SectionHeader";
import { AnimatedSwitch } from "../components/AnimatedSwitch";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isLoggedIn, logout, toggleNotifications } = useApp();
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/login");
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: insets.top + webTopInset + 16,
        paddingBottom: insets.bottom + webBottomInset + 100,
        paddingHorizontal: 20,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={[
          styles.title,
          { color: colors.foreground, fontFamily: "Inter_700Bold" },
        ]}
      >
        Perfil
      </Text>

      {/* Profile card */}
      <NeuromorphicView style={styles.profileCard} intensity="strong">
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: colors.primary + "18", borderRadius: 38 },
          ]}
        >
          <Feather name="user" size={34} color={colors.primary} />
        </View>
        <Text
          style={[
            styles.userName,
            { color: colors.foreground, fontFamily: "Inter_700Bold" },
          ]}
        >
          {user.name}
        </Text>
        <Text
          style={[
            styles.userEmail,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          {user.email}
        </Text>
      </NeuromorphicView>

      {/* Account info */}
      <SectionHeader title="Informacion de cuenta" />
      <NeuromorphicView style={styles.infoCard} intensity="medium">
        <View style={styles.infoRow}>
          <View style={styles.infoLeft}>
            <View
              style={[
                styles.iconBubble,
                { backgroundColor: colors.primary + "15", borderRadius: 10 },
              ]}
            >
              <Feather name="credit-card" size={16} color={colors.primary} />
            </View>
            <Text
              style={[
                styles.infoLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Numero de tarjeta
            </Text>
          </View>
          <Text
            style={[
              styles.infoValue,
              { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            ••••  {user.cardNumber.slice(-4)}
          </Text>
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.infoRow}>
          <View style={styles.infoLeft}>
            <View
              style={[
                styles.iconBubble,
                { backgroundColor: colors.primary + "15", borderRadius: 10 },
              ]}
            >
              <Feather name="hash" size={16} color={colors.primary} />
            </View>
            <Text
              style={[
                styles.infoLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Numero de cuenta
            </Text>
          </View>
          <Text
            style={[
              styles.infoValue,
              { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            {user.accountNumber}
          </Text>
        </View>
      </NeuromorphicView>

      {/* Security & settings */}
      <SectionHeader title="Seguridad y Configuracion" />
      <NeuromorphicView style={styles.settingCard} intensity="medium">

        {/* Notifications */}
        <View style={styles.settingRow}>
          <View style={styles.infoLeft}>
            <View
              style={[
                styles.iconBubble,
                { backgroundColor: colors.primary + "15", borderRadius: 10 },
              ]}
            >
              <Feather name="bell" size={16} color={colors.primary} />
            </View>
            <Text
              style={[
                styles.settingLabel,
                { color: colors.foreground, fontFamily: "Inter_500Medium" },
              ]}
            >
              Notificaciones Push
            </Text>
          </View>
          <AnimatedSwitch
            value={user.notificationsEnabled}
            onValueChange={toggleNotifications}
          />
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        {/* 2FA */}
        <View style={styles.settingRow}>
          <View style={styles.infoLeft}>
            <View
              style={[
                styles.iconBubble,
                { backgroundColor: colors.primary + "15", borderRadius: 10 },
              ]}
            >
              <Feather name="shield" size={16} color={colors.primary} />
            </View>
            <Text
              style={[
                styles.settingLabel,
                { color: colors.foreground, fontFamily: "Inter_500Medium" },
              ]}
            >
              Autenticacion (2FA)
            </Text>
          </View>
          <AnimatedSwitch
            value={twoFaEnabled}
            onValueChange={setTwoFaEnabled}
          />
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        {/* Biometric status */}
        <View style={styles.settingRow}>
          <View style={styles.infoLeft}>
            <View
              style={[
                styles.iconBubble,
                { backgroundColor: colors.success + "15", borderRadius: 10 },
              ]}
            >
              <Feather name="smartphone" size={16} color={colors.success} />
            </View>
            <Text
              style={[
                styles.settingLabel,
                { color: colors.foreground, fontFamily: "Inter_500Medium" },
              ]}
            >
              Seguridad biometrica
            </Text>
          </View>
          <View style={styles.badgeActive}>
            <Feather name="check" size={12} color={colors.successForeground} />
            <Text
              style={[
                styles.badgeText,
                { color: colors.successForeground, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              Activa
            </Text>
          </View>
        </View>
      </NeuromorphicView>

      <View style={styles.logoutSection}>
        <NeumorphicButton
          title="Cerrar Sesion"
          icon="log-out"
          onPress={logout}
          color={colors.destructive}
          textColor={colors.destructiveForeground}
          fullWidth
          size="large"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  profileCard: {
    alignItems: "center",
    padding: 28,
    marginBottom: 8,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  userEmail: {
    fontSize: 13,
  },
  infoCard: {
    padding: 16,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconBubble: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  separator: {
    height: 1,
  },
  settingCard: {
    padding: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  badgeActive: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#27AE60",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  logoutSection: {
    marginTop: 24,
  },
});
