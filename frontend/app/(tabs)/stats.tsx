import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { BarChart, BarData } from "@/src/components/BarChart";
import { Card } from "@/src/components/Card";
import { ProgressBar } from "@/src/components/ProgressBar";
import { useTheme } from "@/src/context/ThemeContext";
import { DailyStats } from "@/src/types";
import {
  AggregateStats,
  computeAggregate,
  getMonthlyStats,
  getWeeklyStats,
  loadDailyStats,
} from "@/src/utils/progress";

const TURKISH_DAYS = ["Pa", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"];

type Range = "week" | "month" | "all";

export default function StatsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [agg, setAgg] = useState<AggregateStats | null>(null);
  const [range, setRange] = useState<Range>("week");

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const daily = await loadDailyStats();
        setAgg(computeAggregate(daily));
      })();
    }, []),
  );

  const series: DailyStats[] = !agg
    ? []
    : range === "week"
      ? getWeeklyStats(agg.daily)
      : range === "month"
        ? getMonthlyStats(agg.daily)
        : agg.daily.slice().sort((a, b) => a.date.localeCompare(b.date));

  const chartData: BarData[] = series.map((d, i) => {
    const dt = new Date(d.date);
    const label =
      range === "week"
        ? TURKISH_DAYS[dt.getDay()]
        : range === "month"
          ? i % 5 === 0
            ? String(dt.getDate())
            : ""
          : i % Math.max(1, Math.ceil(series.length / 6)) === 0
            ? String(dt.getDate())
            : "";
    return { label, value: d.correct, goldHighlight: false };
  });

  const maxIdx = chartData.reduce((acc, d, i, arr) => (d.value > arr[acc].value ? i : acc), 0);
  if (chartData.length > 0 && chartData[maxIdx].value > 0) chartData[maxIdx].goldHighlight = true;

  const periodTotals = series.reduce(
    (acc, d) => ({
      total: acc.total + d.total,
      correct: acc.correct + d.correct,
      wrong: acc.wrong + d.wrong,
    }),
    { total: 0, correct: 0, wrong: 0 },
  );
  const periodAccuracy = periodTotals.total > 0 ? Math.round((periodTotals.correct / periodTotals.total) * 100) : 0;

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="stats-screen"
    >
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: 28 + insets.bottom + 60 }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: colors.secondary }]}>İLERLEME</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>İstatistikler</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Hafızlık çalışmandaki tutarlılığını izle.
        </Text>

        {/* Big stat grid */}
        <View style={styles.grid}>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>TOPLAM SORU</Text>
            <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
              {agg?.total ?? 0}
            </Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>İSABET %</Text>
            <Text style={[styles.metricValue, { color: colors.primary }]}>
              {agg?.accuracy ?? 0}%
            </Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>DOĞRU</Text>
            <Text style={[styles.metricValue, { color: colors.success }]}>
              {agg?.correct ?? 0}
            </Text>
          </Card>
          <Card style={styles.metricCard}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>YANLIŞ</Text>
            <Text style={[styles.metricValue, { color: colors.error }]}>
              {agg?.wrong ?? 0}
            </Text>
          </Card>
        </View>

        {/* Streak */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.streakRow}>
            <View>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                GÜNLÜK SERİ
              </Text>
              <Text style={[styles.metricValue, { color: colors.secondary }]}>
                {agg?.streak ?? 0} gün
              </Text>
            </View>
            <View style={{ flex: 1, marginLeft: 18 }}>
              <ProgressBar value={Math.min(1, (agg?.streak ?? 0) / 30)} label="30 günlük hedef" goldFill />
            </View>
          </View>
        </Card>

        {/* Chart */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.chartHead}>
            <Text style={[styles.chartTitle, { color: colors.textPrimary }]}>İlerleme Grafiği</Text>
          </View>

          {/* Range pills */}
          <View style={styles.pillRow}>
            {(["week", "month", "all"] as const).map((r) => {
              const active = range === r;
              const label = r === "week" ? "Hafta" : r === "month" ? "Ay" : "Tüm";
              return (
                <TouchableOpacity
                  key={r}
                  testID={`range-${r}`}
                  onPress={() => setRange(r)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primary : "transparent",
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: active ? "#fff" : colors.textPrimary,
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ marginTop: 12 }}>
            <BarChart data={chartData} height={140} testID="progress-chart" />
          </View>

          {/* Period totals */}
          <View style={styles.periodRow}>
            <View style={styles.periodItem}>
              <Text style={[styles.periodLabel, { color: colors.textSecondary }]}>Soru</Text>
              <Text style={[styles.periodValue, { color: colors.textPrimary }]}>
                {periodTotals.total}
              </Text>
            </View>
            <View style={styles.periodItem}>
              <Text style={[styles.periodLabel, { color: colors.textSecondary }]}>Doğru</Text>
              <Text style={[styles.periodValue, { color: colors.success }]}>
                {periodTotals.correct}
              </Text>
            </View>
            <View style={styles.periodItem}>
              <Text style={[styles.periodLabel, { color: colors.textSecondary }]}>İsabet</Text>
              <Text style={[styles.periodValue, { color: colors.secondary }]}>
                {periodAccuracy}%
              </Text>
            </View>
          </View>
        </Card>

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 28 },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  metricCard: {
    width: "47.5%",
    flexGrow: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "700",
    marginTop: 6,
    letterSpacing: -0.5,
  },
  streakRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  chartHead: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  periodRow: {
    flexDirection: "row",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(150,150,150,0.2)",
  },
  periodItem: { flex: 1 },
  periodLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  periodValue: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 4,
  },
});
