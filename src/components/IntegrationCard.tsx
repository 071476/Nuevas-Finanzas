import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "../hooks/useColors";

interface IntegrationCardProps {
  name: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  onPress: () => void;
}

export function IntegrationCard({
  name,
  icon,
  color,
  onPress,
}: IntegrationCardProps) {
  const colors = useColors();

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const webShadow = Platform.OS === "web"
    ? {
        // @ts-ignore
        boxShadow: `3px 3px 8px ${colors.shadowDark}, -3px -3px 8px ${colors.shadowLight}`,
      }
    : {
        shadowColor: colors.shadowDark,
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
      };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={[
        styles.card,
        {
          backgroundColor: colors.background,
          borderRadius: colors.radius,
        },
        webShadow,
      ]}
    >
      <View
        style={[
          styles.iconBg,
          { backgroundColor: color + "15", borderRadius: 12 },
        ]}
      >
        <Feather name={icon} size={20} color={color} />
      </View>
      <Text
        style={[
          styles.name,
          { color: colors.foreground, fontFamily: "Inter_500Medium" },
        ]}
        numberOfLines={1}
      >
        {name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 8,
  },
  iconBg: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: "500",
  },
});
