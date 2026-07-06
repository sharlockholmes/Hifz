/**
 * IleGitLevelPicker
 * ─────────────────
 * Modal picker for selecting one of the five "İle Git" (Dönüş Modu) levels:
 * 1 / 2 / 3 / 5 / 10. Keeps the main Settings screen short by hiding
 * these five options behind a single row.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";
import { MemorizationRangeKind } from "@/src/types";

type IleGitKind = Extract<
  MemorizationRangeKind,
  "ile_git_1" | "ile_git_2" | "ile_git_3" | "ile_git_5" | "ile_git_10"
>;

const OPTIONS: { kind: IleGitKind; titleKey: string; descKey: string }[] = [
  { kind: "ile_git_1", titleKey: "settings.memorizationRange.kindIleGit1", descKey: "settings.memorizationRange.kindIleGit1Desc" },
  { kind: "ile_git_2", titleKey: "settings.memorizationRange.kindIleGit2", descKey: "settings.memorizationRange.kindIleGit2Desc" },
  { kind: "ile_git_3", titleKey: "settings.memorizationRange.kindIleGit3", descKey: "settings.memorizationRange.kindIleGit3Desc" },
  { kind: "ile_git_5", titleKey: "settings.memorizationRange.kindIleGit5", descKey: "settings.memorizationRange.kindIleGit5Desc" },
  { kind: "ile_git_10", titleKey: "settings.memorizationRange.kindIleGit10", descKey: "settings.memorizationRange.kindIleGit10Desc" },
];

interface IleGitLevelPickerProps {
  visible: boolean;
  currentKind: MemorizationRangeKind | null;
  onCancel: () => void;
  onSelect: (kind: IleGitKind) => void;
}

export function IleGitLevelPicker({
  visible,
  currentKind,
  onCancel,
  onSelect,
}: IleGitLevelPickerProps) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <SafeAreaView
        edges={["top", "bottom"]}
        style={{ flex: 1, backgroundColor: colors.background }}
        testID="ile-git-level-picker"
      >
        <View style={styles.container}>
          <ScreenHeader
            title={t("settings.memorizationRange.donusModuTitle")}
            subtitle={t("settings.memorizationRange.donusModuSubtitle")}
            onBack={onCancel}
          />

          <View style={{ height: 12 }} />

          {OPTIONS.map((opt, i) => {
            const active = currentKind === opt.kind;
            return (
              <TouchableOpacity
                key={opt.kind}
                testID={`ilegit-option-${opt.kind}`}
                onPress={() => onSelect(opt.kind)}
                activeOpacity={0.7}
                style={[
                  styles.row,
                  i > 0 && { marginTop: 10 },
                  {
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.primary + "10" : colors.surface,
                    borderWidth: active ? 2 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.icon,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Ionicons name="flash" size={20} color={active ? "#fff" : colors.textPrimary} />
                </View>
                <View style={styles.body}>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>
                    {t(opt.titleKey as never)}
                  </Text>
                  <Text style={[styles.desc, { color: colors.textSecondary }]}>
                    {t(opt.descKey as never)}
                  </Text>
                </View>
                <Ionicons
                  name={active ? "radio-button-on" : "radio-button-off"}
                  size={22}
                  color={active ? colors.primary : colors.border}
                />
              </TouchableOpacity>
            );
          })}

          <View style={{ flex: 1 }} />

          <Button
            testID="ilegit-cancel"
            title={t("common.cancel")}
            variant="secondary"
            fullWidth
            onPress={onCancel}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: "700" },
  desc: { fontSize: 12, marginTop: 3, lineHeight: 16 },
});
