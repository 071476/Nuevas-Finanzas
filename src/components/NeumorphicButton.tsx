import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  Platform,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "../hooks/useColors";

interface NeumorphicButtonProps {
  title: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  icon?: keyof typeof Feather.glyphMap;
  style?: ViewStyle;
  size?: "small" | "medium" | "large";
  fullWidth?: boolean;
}

export function NeumorphicButton({
  title,
  onPress,
  color,
  textColor,
  icon,
  style,
  size = "medium",
  fullWidth = false,
}: NeumorphicButtonProps) {
  const colors = useColors();
  const bgColor = color || colors.background;
  const txtColor = textColor || colors.foreground;
  const isColored = !!color && color !== colors.background;

  const paddingVertical = size === "small" ? 10 : size === "medium" ? 14 : 18;
  const paddingHorizontal = size === "small" ? 16 : size === "medium" ? 24 : 32;
  const fontSize = size === "small" ? 13 : size === "medium" ? 15 : 17;

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const shadowStyle: ViewStyle = isColored
    ? {
        shadowColor: bgColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
      }
    : Platform.OS === "web"
    ? {
        // @ts-ignore
        boxShadow: `4px 4px 12px ${colors.shadowDark}, -4px -4px 12px ${colors.shadowLight}`,
      }
    : {
        shadowColor: colors.shadowDark,
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
      };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: bgColor,
          borderRadius: colors.radius,
          paddingVertical,
          paddingHorizontal,
        },
        shadowStyle,
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {icon && (
        <Feather
          name={icon}
          size={size === "small" ? 16 : 20}
          color={txtColor}
          style={styles.icon}
        />
      )}
      <Text
        style={[
          styles.text,
          {
            color: txtColor,
            fontSize,
            fontFamily: "Inter_600SemiBold",
          },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    width: "100%",
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: "600",
  },
});
