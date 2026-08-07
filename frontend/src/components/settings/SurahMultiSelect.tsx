/**
 * SurahMultiSelect
 * ────────────────
 * Modal picker used by the Memorization Range screen to let the user
 * hand-pick surahs. Includes a search box, select-all / clear controls
 * and a two-column checkbox list.
 *
 * Uses FlatList for smooth scrolling through all 114 surahs.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import { SURAHS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";

interface SurahMultiSelectProps {
  visible: boolean;
  initialSelection: number[];
  onCancel: () => void;
  onDone: (surahs: number[]) => void;
}

export function SurahMultiSelect({
  visible,
  initialSelection,
  onCancel,
  onDone,
}: SurahMultiSelectProps) {
  const { colors } = useTheme();
  const [selected, setSelected] = useState<Set<number>>(new Set(initialSelection));
  const [query, setQuery] = useState("");

  // Reset internal state whenever the modal re-opens.
  useMemo(() => {
    if (visible) setSelected(new Set(initialSelection));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr");
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.name.toLocaleLowerCase("tr").includes(q) ||
        String(s.number).includes(q),
    );
  }, [query]);

  const toggle = (n: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(SURAHS.map((s) => s.number)));
  const clear = () => setSelected(new Set());

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <SafeAreaView
        edges={["top", "bottom"]}
        style={{ flex: 1, backgroundColor: colors.background }}
        testID="surah-picker-modal"
      >
        <View style={styles.container}>
          <ScreenHeader
            title={t("settings.memorizationRange.surahsPickerTitle")}
            subtitle={t("settings.memorizationRange.surahsSelected", { count: selected.size })}
            onBack={onCancel}
          />

          <View
            style={[
              styles.searchWrap,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
            ]}
          >
            <Ionicons name="search" size={17} color={colors.textSecondary} />
            <TextInput
              testID="surah-search"
              value={query}
              onChangeText={setQuery}
              placeholder={t("settings.memorizationRange.surahsSearchPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              style={[styles.searchInput, { color: colors.textPrimary }]}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {query ? (
              <TouchableOpacity onPress={() => setQuery("")} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              testID="surah-select-all"
              onPress={selectAll}
              style={[styles.actionBtn, { borderColor: colors.border }]}
            >
              <Ionicons name="checkmark-done" size={14} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                {t("settings.memorizationRange.surahsSelectAll")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="surah-clear"
              onPress={clear}
              style={[styles.actionBtn, { borderColor: colors.border }]}
            >
              <Ionicons name="close" size={14} color={colors.error} />
              <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                {t("settings.memorizationRange.surahsClear")}
              </Text>
            </TouchableOpacity>
          </View>

          <FlatList
            testID="surah-list"
            data={filtered}
            keyExtractor={(item) => String(item.number)}
            contentContainerStyle={{ paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item, index }) => {
              const isSelected = selected.has(item.number);
              return (
                <TouchableOpacity
                  testID={`surah-item-${item.number}`}
                  onPress={() => toggle(item.number)}
                  activeOpacity={0.7}
                  style={[
                    styles.row,
                    index > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.numBadge,
                      { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.numText, { color: colors.textPrimary }]}>
                      {item.number}
                    </Text>
                  </View>
                  <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <View
                    style={[
                      styles.check,
                      {
                        borderColor: isSelected ? colors.primary : colors.border,
                        backgroundColor: isSelected ? colors.primary : "transparent",
                      },
                    ]}
                  >
                    {isSelected ? <Ionicons name="checkmark" size={15} color={colors.textOnPrimary} /> : null}
                  </View>
                </TouchableOpacity>
              );
            }}
          />

          <View style={styles.footer}>
            <Button
              testID="surah-done"
              title={t("common.ok")}
              fullWidth
              onPress={() => onDone(Array.from(selected).sort((a, b) => a - b))}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
  },
  searchInput: { flex: 1, fontSize: 15 },
  actionsRow: { flexDirection: "row", gap: 8, marginTop: 12, marginBottom: 8 },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionText: { fontSize: 12, fontWeight: "600" },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 10,
    gap: 12,
  },
  numBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { fontSize: 12, fontWeight: "700" },
  name: { flex: 1, fontSize: 15, fontWeight: "500" },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: { marginTop: 8 },
});
