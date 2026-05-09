import React from "react";
import { View, StyleSheet, Platform, ViewStyle } from "react-native";
import { useColors } from "../hooks/useColors";

interface NeuromorphicViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: "soft" | "medium" | "strong";
  inset?: boolean;
}

export function NeuromorphicView({
  children,
  style,
  intensity = "medium",
  inset = false,
}: NeuromorphicViewProps) {
  const colors = useColors();

  const shadowSize = intensity === "soft" ? 4 : intensity === "medium" ? 8 : 14;

  const shadowStyle: ViewStyle = inset
    ? Platform.OS === "web"
      ? ({
          boxShadow: `inset ${shadowSize}px ${shadowSize}px ${shadowSize * 2}px ${colors.shadowDark}, inset -${shadowSize}px -${shadowSize}px ${shadowSize * 2}px ${colors.shadowLight}`,
        } as any)
      : {
          shadowColor: colors.shadowDark,
          shadowOffset: { width: shadowSize / 2, height: shadowSize / 2 },
          shadowOpacity: 0.2,
          shadowRadius: shadowSize,
          elevation: 1,
        }
    : Platform.OS === "web"
    ? ({
        boxShadow: `${shadowSize}px ${shadowSize}px ${shadowSize * 2}px ${colors.shadowDark}, -${shadowSize}px -${shadowSize}px ${shadowSize * 2}px ${colors.shadowLight}`,
      } as any)
    : {
        shadowColor: colors.shadowDark,
        shadowOffset: { width: shadowSize, height: shadowSize },
        shadowOpacity: 0.4,
        shadowRadius: shadowSize * 1.5,
        elevation: shadowSize,
      };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, borderRadius: colors.radius },
        shadowStyle,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
});
