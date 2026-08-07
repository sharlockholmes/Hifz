/**
 * Reusable settings row primitives.
 *
 * Every row in the Settings hub screen uses one of these — never a raw
 * `<TouchableOpacity>` inside the settings file. This keeps type-and-tap
 * targets consistent (44 pt), sizing predictable, and typography aligned.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { ReactNode } from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface SettingSectionProps {
  title: string;
  children: ReactNode;
  footer?: string;
}

/**
 * Grouped card containing a stack of settings rows. Follows the classic
 * iOS "grouped list" pattern: a header label, a rounded container, and
 * an optional footer help text.
 */
export function SettingSection({ title, children, footer }: SettingSectionProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{title.toLocaleUpperCase("tr-TR")}</Text>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {children}
      </View>
      {footer ? (
        <Text style={[styles.sectionFooter, { color: colors.textSecondary }]}>{footer}</Text>
      ) : null}
    </View>
  );
}

interface SettingRowProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: ReactNode;
  testID?: string;
  disabled?: boolean;
  /** Displays the standard chevron indicator on the right. */
  showChevron?: boolean;
  /** Renders a top border for stacked rows (skip on the first row). */
  divider?: boolean;
}

export function SettingRow({
  icon,
  iconColor,
  title,
  subtitle,
  onPress,
  right,
  testID,
  disabled,
  showChevron,
  divider,
}: SettingRowProps) {
  const { colors } = useTheme();
  const Container: typeof TouchableOpacity | typeof View = onPress ? TouchableOpacity : View;
  return (
    <Container
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={onPress ? 0.7 : 1}
      style={[
        styles.row,
        divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
        disabled && { opacity: 0.5 },
      ]}
    >
      {icon ? (
        <View
          style={[
            styles.icon,
            { backgroundColor: (iconColor ?? colors.primary) + "22" },
          ]}
        >
          <Ionicons name={icon} size={18} color={iconColor ?? colors.primary} />
        </View>
      ) : null}
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {showChevron ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      ) : null}
    </Container>
  );
}

interface SwitchRowProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  testID?: string;
  divider?: boolean;
}

export function SettingSwitchRow(props: SwitchRowProps) {
  const { colors } = useTheme();
  return (
    <SettingRow
      icon={props.icon}
      iconColor={props.iconColor}
      title={props.title}
      subtitle={props.subtitle}
      divider={props.divider}
      testID={props.testID}
      right={
        <Switch
          value={props.value}
          onValueChange={props.onValueChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.textOnPrimary}
        />
      }
    />
  );
}

interface PillGroupProps<T extends string | number> {
  value: T;
  options: { key: T; label: string; icon?: keyof typeof Ionicons.glyphMap }[];
  onChange: (v: T) => void;
  compareEpsilon?: number;
  testIDPrefix?: string;
}

/**
 * Segmented pill selector used for enum-like settings (Theme, Difficulty,
 * Font Size). Selected pill is highlighted in the primary color.
 */
export function SettingPillGroup<T extends string | number>({
  value,
  options,
  onChange,
  compareEpsilon,
  testIDPrefix,
}: PillGroupProps<T>) {
  const { colors } = useTheme();
  return (
    <View style={styles.pillGroup}>
      {options.map((opt) => {
        const active =
          compareEpsilon !== undefined && typeof value === "number" && typeof opt.key === "number"
            ? Math.abs(value - opt.key) < compareEpsilon
            : opt.key === value;
        return (
          <TouchableOpacity
            key={String(opt.key)}
            testID={testIDPrefix ? `${testIDPrefix}-${String(opt.key)}` : undefined}
            onPress={() => onChange(opt.key)}
            style={[
              styles.pill,
              {
                backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                borderColor: active ? colors.primary : colors.border,
              },
            ]}
          >
            {opt.icon ? (
              <Ionicons
                name={opt.icon}
                size={15}
                color={active ? colors.textOnPrimary : colors.textPrimary}
              />
            ) : null}
            <Text
              style={{
                color: active ? colors.textOnPrimary : colors.textPrimary,
                fontWeight: "600",
                fontSize: 13,
              }}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionFooter: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
    marginLeft: 4,
  },
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: { flex: 1 },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: -0.1,
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  pillGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 38,
  },
});
