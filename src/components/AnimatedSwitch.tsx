import React, { useEffect, useRef } from "react";
import {
  Animated,
  TouchableWithoutFeedback,
  StyleSheet,
  Platform,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "../hooks/useColors";

interface AnimatedSwitchProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
}

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 30;
const THUMB_SIZE = 22;
const THUMB_PADDING = 4;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - THUMB_PADDING * 2;

export function AnimatedSwitch({ value, onValueChange }: AnimatedSwitchProps) {
  const colors = useColors();
  const translateX = useRef(new Animated.Value(value ? THUMB_TRAVEL : 0)).current;
  const trackColor = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: value ? THUMB_TRAVEL : 0,
        useNativeDriver: false,
        tension: 80,
        friction: 8,
      }),
      Animated.timing(trackColor, {
        toValue: value ? 1 : 0,
        duration: 220,
        useNativeDriver: false,
      }),
    ]).start();
  }, [value]);

  const interpolatedTrack = trackColor.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.muted, colors.primary + "80"],
  });

  const interpolatedThumb = trackColor.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.mutedForeground, colors.primary],
  });

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onValueChange(!value);
  };

  const trackShadow =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow: `inset 3px 3px 6px ${colors.shadowDark}, inset -3px -3px 6px ${colors.shadowLight}`,
        }
      : {
          shadowColor: colors.shadowDark,
          shadowOffset: { width: 2, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 2,
        };

  const thumbShadow =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow: `2px 2px 5px ${colors.shadowDark}, -1px -1px 3px ${colors.shadowLight}`,
        }
      : {
          shadowColor: colors.shadowDark,
          shadowOffset: { width: 2, height: 2 },
          shadowOpacity: 0.35,
          shadowRadius: 3,
          elevation: 4,
        };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <Animated.View
        style={[
          styles.track,
          { backgroundColor: interpolatedTrack, borderRadius: TRACK_HEIGHT / 2 },
          trackShadow,
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: interpolatedThumb,
              transform: [{ translateX }],
              borderRadius: THUMB_SIZE / 2,
            },
            thumbShadow,
          ]}
        />
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    justifyContent: "center",
    paddingHorizontal: THUMB_PADDING,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    backgroundColor: "#fff",
  },
});
