import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

export interface BarData {
  label: string;
  value: number;
  goldHighlight?: boolean;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  testID?: string;
  showValues?: boolean;
}

export function BarChart({ data, height = 140, testID, showValues = false }: BarChartProps) {
  const { colors } = useTheme();
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <View testID={testID} style={[styles.wrap, { height: height + 36 }]}>
      <View style={[styles.barsRow, { height }]}>
        {data.map((d, i) => {
          const h = Math.max(2, (d.value / max) * height);
          const color = d.goldHighlight ? colors.secondary : colors.primary;
          return (
            <View key={i} style={styles.col}>
              {showValues && d.value > 0 ? (
                <Text style={[styles.val, { color: colors.textSecondary }]}>{d.value}</Text>
              ) : null}
              <View
                style={{
                  height: h,
                  width: "70%",
                  backgroundColor: color,
                  borderTopLeftRadius: 6,
                  borderTopRightRadius: 6,
                  opacity: d.value === 0 ? 0.18 : 1,
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.labelsRow}>
        {data.map((d, i) => (
          <View key={i} style={styles.col}>
            <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={1}>
              {d.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%" },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  labelsRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  col: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
  },
  val: {
    fontSize: 10,
    marginBottom: 4,
  },
});
