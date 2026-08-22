import { StyleSheet, View } from "react-native";

export const TOUR_HIGHLIGHT_COLOR = "#E8B84A";
const TOUR_HIGHLIGHT_OUTER_COLOR = "#6B4E16";

/** Absolute visual rings: they never occupy layout space or intercept touches. */
export function TourHighlight({ active, radius = 16 }: { active: boolean; radius?: number }) {
  if (!active) return null;

  return (
    <View pointerEvents="none" style={[styles.outerRing, { borderRadius: radius + 3 }]}>
      <View pointerEvents="none" style={[styles.innerRing, { borderRadius: radius }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  outerRing: {
    position: "absolute",
    top: -7,
    right: -7,
    bottom: -7,
    left: -7,
    borderWidth: 1,
    borderColor: TOUR_HIGHLIGHT_OUTER_COLOR,
    backgroundColor: "transparent",
    zIndex: 50,
  },
  innerRing: {
    position: "absolute",
    top: 3,
    right: 3,
    bottom: 3,
    left: 3,
    borderWidth: 3,
    borderColor: TOUR_HIGHLIGHT_COLOR,
    backgroundColor: "transparent",
  },
});
