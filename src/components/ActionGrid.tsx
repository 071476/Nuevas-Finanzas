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

interface ActionItem {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  color?: string;
  onPress: () => void;
}

interface ActionGridProps {
  items: ActionItem[];
  columns?: number;
}

export function ActionGrid({ items, columns = 3 }: ActionGridProps) {
  const colors = useColors();

  const handlePress = (onPress: () => void) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const webShadow = Platform.OS === "web"
    ? {
        // @ts-ignore
        boxShadow: `4px 4px 10px ${colors.shadowDark}, -4px -4px 10px ${colors.shadowLight}`,
      }
    : {
        shadowColor: colors.shadowDark,
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
      };

  return (
    <View style={styles.grid}>
      {items.map((item, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => handlePress(item.onPress)}
          activeOpacity={0.8}
          style={[
            styles.item,
            {
              width: `${100 / columns - 4}%` as any,
              backgroundColor: colors.background,
              borderRadius: colors.radius,
            },
            webShadow,
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: (item.color || colors.primary) + "15",
                borderRadius: 16,
              },
            ]}
          >
            <Feather
              name={item.icon}
              size={22}
              color={item.color || colors.primary}
            />
          </View>
          <Text
            style={[
              styles.label,
              { color: colors.foreground, fontFamily: "Inter_500Medium" },
            ]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  item: {
    alignItems: "center",
    padding: 16,
    marginBottom: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
});
