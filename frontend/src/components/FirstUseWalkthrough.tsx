import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { Animated, PanResponder, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/context/ThemeContext";

const STEPS = [
  { title: "Ezber Aralığı", body: "Buradan çalışmak istediğin cüzleri veya sûreleri seçerek soruların hangi ezber aralığından geleceğini belirleyebilirsin." },
  { title: "Sınav Modu", body: "Ezberini sınav şeklinde test et. Belirlediğin ezber aralığından gelen sorularla kendini deneyebilirsin." },
  { title: "7 Farklı Çalışma Modu", body: "Farklı soru türleriyle hafızanı çeşitli yönlerden çalıştırabilir ve ezberini pekiştirebilirsin." },
  { title: "İstatistikler", body: "Çalışmalarını, başarı durumunu ve gelişimini buradan takip edebilirsin." },
  { title: "Hata Defteri", body: "Yanlış cevapladığın sorular burada kaydedilir. Zorlandığın yerleri daha sonra tekrar çalışabilirsin." },
  { title: "Sayfa Başları / Sonları", body: "Tüm cüzlerde sayfa başlarını ve sonlarını çalışabilirsin. 30. cüzde surelerin başladığı ve bittiği sayfaları da görebilirsin." },
  { title: "Ayarlar", body: "Ezber düzenini, hatırlatmaları, görünümü ve diğer uygulama tercihlerini buradan düzenleyebilirsin." },
];

const DRAG_HOLD_MS = 120;
const SCREEN_EDGE_GAP = 8;

type Point = { x: number; y: number };
type CardSize = { width: number; height: number };

export function FirstUseWalkthrough() {
  const { colors, walkthroughVisible, walkthroughStep, setWalkthroughStep, completeWalkthrough } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const translation = useRef(new Animated.ValueXY()).current;
  const settledOffset = useRef<Point>({ x: 0, y: 0 });
  const pressStartedAt = useRef(0);
  const cardSizeRef = useRef<CardSize>({ width: 0, height: 0 });
  const [cardSize, setCardSize] = useState<CardSize>({ width: 0, height: 0 });

  // The seven product steps are followed by their own completion screen.
  const final = walkthroughStep >= STEPS.length;
  const step = STEPS[walkthroughStep] ?? STEPS[0];
  const close = () => void completeWalkthrough();
  const next = () => final ? close() : setWalkthroughStep(walkthroughStep + 1);
  const previous = () => setWalkthroughStep(Math.max(0, walkthroughStep - 1));
  // Top targets explain from the bottom; modes and the tab bar explain from above.
  const cardAtTop = walkthroughStep >= 2;

  const dragContextRef = useRef({
    windowWidth: window.width,
    windowHeight: window.height,
    insetTop: insets.top,
    insetBottom: insets.bottom,
    cardAtTop,
  });
  dragContextRef.current = {
    windowWidth: window.width,
    windowHeight: window.height,
    insetTop: insets.top,
    insetBottom: insets.bottom,
    cardAtTop,
  };

  const clampOffset = (point: Point): Point => {
    const context = dragContextRef.current;
    const size = cardSizeRef.current;
    if (size.width <= 0 || size.height <= 0) return point;

    const baseX = (context.windowWidth - size.width) / 2;
    const baseY = context.cardAtTop
      ? context.insetTop + 16
      : context.windowHeight - (context.insetBottom + 84) - size.height;
    const minX = SCREEN_EDGE_GAP - baseX;
    const maxX = context.windowWidth - SCREEN_EDGE_GAP - baseX - size.width;
    const minY = context.insetTop + SCREEN_EDGE_GAP - baseY;
    const maxY = context.windowHeight - context.insetBottom - SCREEN_EDGE_GAP - baseY - size.height;

    return {
      x: Math.min(maxX, Math.max(minX, point.x)),
      y: Math.min(maxY, Math.max(minY, point.y)),
    };
  };

  const finishDrag = (_event: unknown, gesture: { dx: number; dy: number }) => {
    const nextOffset = clampOffset({
      x: settledOffset.current.x + gesture.dx,
      y: settledOffset.current.y + gesture.dy,
    });
    settledOffset.current = nextOffset;
    translation.flattenOffset();
    Animated.spring(translation, {
      toValue: nextOffset,
      useNativeDriver: false,
      speed: 24,
      bounciness: 3,
    }).start();
  };

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponderCapture: () => {
      pressStartedAt.current = Date.now();
      return false;
    },
    onMoveShouldSetPanResponderCapture: (_event, gesture) => {
      const heldLongEnough = Date.now() - pressStartedAt.current >= DRAG_HOLD_MS;
      const movedEnough = Math.abs(gesture.dx) + Math.abs(gesture.dy) >= 3;
      return heldLongEnough && movedEnough;
    },
    onPanResponderGrant: () => {
      translation.setOffset(settledOffset.current);
      translation.setValue({ x: 0, y: 0 });
    },
    onPanResponderMove: (_event, gesture) => {
      translation.setValue({ x: gesture.dx, y: gesture.dy });
    },
    onPanResponderRelease: finishDrag,
    onPanResponderTerminate: finishDrag,
    onPanResponderTerminationRequest: () => true,
  })).current;

  useEffect(() => {
    translation.stopAnimation();
    translation.setOffset({ x: 0, y: 0 });
    translation.setValue({ x: 0, y: 0 });
    settledOffset.current = { x: 0, y: 0 };
  }, [translation, walkthroughStep]);

  if (!walkthroughVisible) return null;

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Animated.View
        {...panResponder.panHandlers}
        pointerEvents="auto"
        onLayout={(event) => {
          const nextSize = {
            width: event.nativeEvent.layout.width,
            height: event.nativeEvent.layout.height,
          };
          cardSizeRef.current = nextSize;
          if (nextSize.width !== cardSize.width || nextSize.height !== cardSize.height) setCardSize(nextSize);
        }}
        style={[
          styles.card,
          cardAtTop ? { top: insets.top + 16 } : { bottom: insets.bottom + 84 },
          { backgroundColor: colors.surfaceElevated, borderColor: "rgba(232, 184, 74, 0.42)" },
          { transform: translation.getTranslateTransform() },
        ]}
        accessible
        accessibilityLabel={final ? "Hazırsın. Hafızanı pekiştirmeye başlayabilirsin." : `${walkthroughStep + 1} / ${STEPS.length}. ${step.title}. ${step.body}`}
        accessibilityHint="Bilgi kartını kısa süre basılı tutup sürükleyerek taşıyabilirsin."
      >
        <View pointerEvents="none" style={styles.dragHandle} />
        <View pointerEvents="none" style={styles.cornerTopRight}>
          <View style={styles.cornerDiamond} />
        </View>
        <View pointerEvents="none" style={styles.cornerBottomLeft}>
          <View style={styles.cornerDiamond} />
        </View>
        {!final && <View style={styles.header}>
          <Text style={styles.counter}>{walkthroughStep + 1} / {STEPS.length}</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Tanıtımı atla" hitSlop={10} onPress={close}>
            <Text style={[styles.skip, { color: colors.textSecondary }]}>Atla</Text>
          </TouchableOpacity>
        </View>}
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{final ? "Hazırsın!" : step.title}</Text>
          <View pointerEvents="none" style={styles.titleAccent} />
        </View>
        <Text style={[styles.body, { color: colors.textSecondary }]}>{final ? "Hafızanı pekiştirmeye başlayabilirsin." : step.body}</Text>
        <View style={[styles.actions, final && styles.finalActions]}>
          {!final && (walkthroughStep > 0 ? (
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Önceki adım" onPress={previous} style={[styles.back, { borderColor: colors.border }]}>
              <Ionicons name="arrow-back" size={17} color={colors.textPrimary} />
              <Text style={[styles.backText, { color: colors.textPrimary }]}>Geri</Text>
            </TouchableOpacity>
          ) : <View />)}
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={final ? "Çalışmaya başla" : "Sonraki adım"} onPress={next} style={[styles.next, { backgroundColor: final ? colors.primary : "#E8B84A" }]}>
            <Text style={[styles.nextText, { color: final ? colors.textOnPrimary : "#1D1607" }]}>{final ? "Çalışmaya Başla" : "İleri"}</Text>
            <Ionicons name={final ? "checkmark" : "arrow-forward"} size={17} color={final ? colors.textOnPrimary : "#1D1607"} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, zIndex: 20, elevation: 20 },
  card: { position: "absolute", left: 16, right: 16, maxWidth: 480, alignSelf: "center", padding: 16, borderRadius: 18, borderWidth: 1, elevation: 25, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 9 }, overflow: "visible" },
  dragHandle: { position: "absolute", top: 6, left: "50%", width: 34, height: 3, marginLeft: -17, borderRadius: 999, backgroundColor: "#E8B84A", opacity: 0.28 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  counter: { color: "#E8B84A", fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  skip: { minHeight: 28, fontSize: 13, fontWeight: "700", textAlignVertical: "center" },
  title: { fontSize: 19, lineHeight: 25, fontWeight: "800" },
  titleWrap: { position: "relative", alignSelf: "flex-start" },
  titleAccent: { position: "absolute", left: 0, bottom: -3, width: 30, height: StyleSheet.hairlineWidth, backgroundColor: "#E8B84A", opacity: 0.72 },
  cornerTopRight: { position: "absolute", top: 9, right: 9, width: 24, height: 24, borderTopWidth: 1, borderRightWidth: 1, borderColor: "#E8B84A", opacity: 0.1 },
  cornerBottomLeft: { position: "absolute", bottom: 9, left: 9, width: 24, height: 24, borderBottomWidth: 1, borderLeftWidth: 1, borderColor: "#E8B84A", opacity: 0.1 },
  cornerDiamond: { position: "absolute", width: 7, height: 7, borderWidth: 1, borderColor: "#E8B84A", transform: [{ rotate: "45deg" }], top: 7, right: 7 },
  body: { marginTop: 6, fontSize: 14, lineHeight: 20 },
  actions: { marginTop: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  finalActions: { justifyContent: "flex-end" },
  back: { minHeight: 42, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 6 },
  backText: { fontSize: 14, fontWeight: "700" },
  next: { minHeight: 44, borderRadius: 12, paddingHorizontal: 15, flexDirection: "row", alignItems: "center", gap: 7 },
  nextText: { fontSize: 14, fontWeight: "800" },
});
