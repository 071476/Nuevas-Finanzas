import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TextInput,
  Platform,
  Alert,
  Animated,
  BackHandler,
  AppState,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  type AppStateStatus,
} from "react-native";
import type { Transaction } from "../components/TransactionItem";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "../hooks/useColors";
import { useApp } from "../context/AppContext";
import { DigitalCard } from "../components/DigitalCard";
import { ActionGrid } from "../components/ActionGrid";
import { SectionHeader } from "../components/SectionHeader";
import { IntegrationCard } from "../components/IntegrationCard";
import { NeuromorphicView } from "../components/NeuromorphicView";
import { NeumorphicButton } from "../components/NeumorphicButton";
import { TransactionItem } from "../components/TransactionItem";
import { EmptyActivity } from "../components/EmptyActivity";

// ── WebView import (React Native only — web uses an <iframe> approach) ────
let WebView: React.ComponentType<any> | null = null;
if (Platform.OS !== "web") {
  // Dynamic require so Metro doesn't error on web bundler
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  WebView = require("react-native-webview").WebView;
}

export default function WalletScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, usdBalance, mxnBalance, transactions, sendMoney } = useApp();
  const [showSend, setShowSend] = useState(false);
  const [showReceive, setShowReceive] = useState(false);
  const [sendAmount, setSendAmount] = useState("");
  const [sendCurrency, setSendCurrency] = useState<"USD" | "MXN">("MXN");

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  // ── In-app store browser state ───────────────────────────────────────────
  const [isWebViewVisible, setIsWebViewVisible] = useState(false);
  const [storeInfo, setStoreInfo] = useState({ url: "", name: "" });
  const [webLoading, setWebLoading] = useState(false);

  // ── "Recibir de Plataformas" bottom sheet ────────────────────────────────
  const [showPlatforms, setShowPlatforms] = useState(false);
  const platformsAnim = useRef(new Animated.Value(0)).current;

  const openPlatforms = () => {
    setShowPlatforms(true);
    Animated.spring(platformsAnim, {
      toValue: 1,
      useNativeDriver: Platform.OS !== "web",
      tension: 70,
      friction: 12,
    }).start();
  };

  const closePlatforms = () => {
    Animated.timing(platformsAnim, {
      toValue: 0,
      duration: 220,
      useNativeDriver: Platform.OS !== "web",
    }).start(() => setShowPlatforms(false));
  };

  // ── "Módulo en Desarrollo" Modal ─────────────────────────────────────────
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState("");
  const comingSoonAnim = useRef(new Animated.Value(0)).current;

  const openComingSoon = (featureName: string) => {
    setComingSoonFeature(featureName);
    setShowComingSoon(true);
    Animated.spring(comingSoonAnim, {
      toValue: 1,
      useNativeDriver: Platform.OS !== "web",
      tension: 80,
      friction: 10,
    }).start();
  };

  const closeComingSoon = () => {
    Animated.timing(comingSoonAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: Platform.OS !== "web",
    }).start(() => setShowComingSoon(false));
  };

  // Close the store (called by BackHandler, close button, AND onRequestClose)
  const closeStore = useCallback(() => {
    setIsWebViewVisible(false);
    setWebLoading(false);
  }, []);

  // ── CÓDIGO MAESTRO: BackHandler unificado — mismo patrón para todas las capas
  // "isCameraVisible" no aplica en la Billetera, pero la estructura es idéntica
  // al solicitado para mantener coherencia total del proyecto.
  useEffect(() => {
    if (Platform.OS === "web") return;

    const backAction = () => {
      // Prioridad 1: Modal "Módulo en Desarrollo"
      if (showComingSoon) { closeComingSoon(); return true; }
      // Prioridad 2: Bottom sheet de plataformas
      if (showPlatforms) { closePlatforms(); return true; }
      // Prioridad 3: WebView de tiendas
      if (isWebViewVisible) { setIsWebViewVisible(false); return true; }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [isWebViewVisible, showComingSoon, showPlatforms]);

  // ── AppState guard: si la app fue a segundo plano, limpiar al regresar ───
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active" && isWebViewVisible) closeStore();
    });
    return () => sub.remove();
  }, [isWebViewVisible, closeStore]);

  // ── Open store in the in-app WebView Modal ────────────────────────────────
  const openStore = (name: string, url: string) => {
    showToastMsg(`Abriendo ${name}…`);
    if (Platform.OS === "web") {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    // Todos los botones (Amazon, Walmart, eBay, Best Buy) usan EXACTAMENTE
    // la misma función y el mismo Modal. Cero lógica diferenciada.
    setStoreInfo({ url, name });
    setWebLoading(true);
    setIsWebViewVisible(true);
  };

  const handleSend = () => {
    const val = parseFloat(sendAmount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido");
      return;
    }
    sendMoney(val, sendCurrency);
    setSendAmount("");
    setShowSend(false);
    Alert.alert("Enviado", `Se envio $${val.toFixed(2)} ${sendCurrency}`);
  };

  const walletActions = [
    {
      icon: "send" as const,
      label: "Enviar",
      color: colors.primary,
      onPress: () => {
        setShowSend(!showSend);
        setShowReceive(false);
      },
    },
    {
      icon: "download" as const,
      label: "Recibir",
      color: colors.success,
      onPress: () => {
        setShowReceive(!showReceive);
        setShowSend(false);
      },
    },
    {
      icon: "shopping-cart" as const,
      label: "Pagar",
      color: colors.destructive,
      onPress: () => openComingSoon("Pagar (NFC / QR)"),
    },
  ];

  const stores = [
    { name: "Amazon USA",   icon: "package" as const,      color: "#FF9900", url: "https://www.amazon.com" },
    { name: "Walmart USA",  icon: "shopping-bag" as const,  color: "#0071CE", url: "https://www.walmart.com/?country=US" },
    { name: "Best Buy USA", icon: "monitor" as const,       color: "#0046BE", url: "https://www.bestbuy.com" },
    { name: "eBay USA",     icon: "tag" as const,           color: "#E53238", url: "https://www.ebay.com" },
  ];

  // ── Toast ─────────────────────────────────────────────────────────────────
  const [toastMsg, setToastMsg] = useState("");
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToastMsg = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMsg(msg);
    Animated.timing(toastAnim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: Platform.OS !== "web",
    }).start();
    toastTimer.current = setTimeout(() => {
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    }, 2200);
  };

  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const externalPayments = [
    { name: "PayPal",      icon: "dollar-sign" as const, color: "#003087" },
    { name: "Upwork",      icon: "briefcase" as const,   color: "#14A800" },
    { name: "Etsy",        icon: "gift" as const,        color: "#F56400" },
    { name: "Freelancer",  icon: "user-check" as const,  color: "#29B2FE" },
  ];

  const recentWalletTx = transactions.filter(
    (tx) => tx.type === "send" || tx.type === "receive" || tx.type === "purchase"
  );

  const toastTranslateY = toastAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  // ── Bottom sheet de plataformas — animación translateY ───────────────────
  const platformsTranslateY = platformsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });
  const platformsOverlayOpacity = platformsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  // ── "Módulo en Desarrollo" Modal animation values ────────────────────────
  const csScale = comingSoonAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1],
  });
  const csOpacity = comingSoonAnim;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>

      {/* ── Toast ─────────────────────────────────────────────────────── */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toast,
          {
            opacity: toastAnim,
            transform: [{ translateY: toastTranslateY }],
            bottom: insets.bottom + 90,
          },
          Platform.OS === "web"
            ? ({ boxShadow: "0 8px 28px rgba(0,0,0,0.22)" } as any)
            : {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.22,
                shadowRadius: 14,
                elevation: 14,
              },
        ]}
      >
        <Feather name="external-link" size={15} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.toastText}>{toastMsg}</Text>
      </Animated.View>

      {/* ── Bottom Sheet: Recibir de Plataformas ──────────────────────── */}
      <Modal
        visible={showPlatforms}
        transparent
        animationType="none"
        onRequestClose={closePlatforms}
        statusBarTranslucent
      >
        {/* Fondo oscuro tappable */}
        <Animated.View style={[styles.sheetOverlay, { opacity: platformsOverlayOpacity }]}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={closePlatforms} />
        </Animated.View>

        {/* Tarjeta que sube desde abajo */}
        <Animated.View
          style={[
            styles.sheetCard,
            {
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + 20,
              transform: [{ translateY: platformsTranslateY }],
            },
          ]}
        >
          {/* Handle */}
          <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />

          {/* Encabezado */}
          <View style={styles.sheetHeader}>
            <View>
              <Text style={[styles.sheetTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                Recibir de Plataformas
              </Text>
              <Text style={[styles.sheetSubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Conecta tu cuenta para recibir pagos
              </Text>
            </View>
            <TouchableOpacity onPress={closePlatforms} activeOpacity={0.7} style={styles.sheetCloseBtn}>
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          {/* Plataformas */}
          <View style={styles.sheetGrid}>
            {externalPayments.map((p) => (
              <TouchableOpacity
                key={p.name}
                activeOpacity={0.8}
                onPress={() => openComingSoon(p.name)}
                style={[
                  styles.sheetPlatformBtn,
                  {
                    backgroundColor: colors.background,
                    borderRadius: 16,
                  },
                  Platform.OS === "web"
                    ? ({ boxShadow: `3px 3px 8px ${colors.shadowDark}, -3px -3px 8px ${colors.shadowLight}` } as any)
                    : {
                        shadowColor: colors.shadowDark,
                        shadowOffset: { width: 3, height: 3 },
                        shadowOpacity: 0.2,
                        shadowRadius: 6,
                        elevation: 4,
                      },
                ]}
              >
                <View style={[styles.sheetPlatformIcon, { backgroundColor: p.color + "18", borderRadius: 14 }]}>
                  <Feather name={p.icon} size={22} color={p.color} />
                </View>
                <Text style={[styles.sheetPlatformName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                  {p.name}
                </Text>
                <View style={[styles.sheetBadge, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.sheetBadgeText, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
                    Próximo
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      </Modal>

      {/* ── "Módulo en Desarrollo" Modal ──────────────────────────────── */}
      <Modal
        visible={showComingSoon}
        transparent
        animationType="none"
        onRequestClose={closeComingSoon}
        statusBarTranslucent
      >
        <TouchableOpacity
          style={styles.csOverlay}
          activeOpacity={1}
          onPress={closeComingSoon}
        >
          <Animated.View
            style={[
              styles.csCard,
              {
                backgroundColor: colors.background,
                borderRadius: colors.radius + 4,
                opacity: csOpacity,
                transform: [{ scale: csScale }],
              },
              Platform.OS === "web"
                ? ({ boxShadow: `8px 8px 20px ${colors.shadowDark}, -8px -8px 20px ${colors.shadowLight}` } as any)
                : {
                    shadowColor: colors.shadowDark,
                    shadowOffset: { width: 8, height: 8 },
                    shadowOpacity: 0.3,
                    shadowRadius: 18,
                    elevation: 18,
                  },
            ]}
          >
            {/* Icono */}
            <View style={[styles.csIconWrap, { backgroundColor: colors.primary + "15" }]}>
              <Feather name="clock" size={32} color={colors.primary} />
            </View>

            {/* Texto */}
            <Text style={[styles.csTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Módulo en Desarrollo
            </Text>
            {comingSoonFeature !== "" && (
              <Text style={[styles.csFeature, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
                {comingSoonFeature}
              </Text>
            )}
            <Text style={[styles.csBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Esta función estará disponible en la siguiente actualización de FronteraPay.
            </Text>

            {/* Botón */}
            <TouchableOpacity
              onPress={closeComingSoon}
              activeOpacity={0.8}
              style={[
                styles.csBtn,
                { backgroundColor: colors.primary, borderRadius: colors.radius },
              ]}
            >
              <Text style={[styles.csBtnText, { fontFamily: "Inter_600SemiBold" }]}>
                Entendido
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* ── In-app Store Browser Modal ────────────────────────────────── */}
      {/* Todos los botones (Amazon, Walmart, eBay, Best Buy) comparten este
          mismo Modal. onRequestClose asegura que el sistema también llame
          a closeStore si intenta cerrarlo por su propia cuenta. */}
      {Platform.OS !== "web" && WebView && (
        <Modal
          visible={isWebViewVisible}
          animationType="slide"
          onRequestClose={closeStore}
          statusBarTranslucent
        >
          {/* Header bar */}
          <View style={[styles.browserBar, { paddingTop: insets.top + 8 }]}>
            <TouchableOpacity
              onPress={closeStore}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.browserClose}
            >
              <Feather name="x" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={styles.browserTitleWrap}>
              <Text style={styles.browserTitle} numberOfLines={1}>
                {storeInfo.name}
              </Text>
              <Text style={styles.browserUrl} numberOfLines={1}>
                {storeInfo.url.replace(/^https?:\/\//, "")}
              </Text>
            </View>
            <View style={{ width: 36 }} />
          </View>

          {/* Loading bar */}
          {webLoading && (
            <View style={styles.webLoadingBar}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.webLoadingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Cargando tienda…
              </Text>
            </View>
          )}

          {/* ────────────────────────────────────────────────────────────
               WebView — the user NEVER leaves FronteraPay.

               Amazon (and others) use several escape techniques:
               1. intent:// / market:// deep-links  → blocked by onShouldStartLoadWithRequest
               2. window.open()                      → overridden by injectedJavaScript
               3. New-window popups                  → blocked by setSupportMultipleWindows={false}
               4. Back button                        → caught by BackHandler above + onRequestClose
               ──────────────────────────────────────────────────────────── */}
          <WebView
            source={{ uri: storeInfo.url }}
            style={styles.webview}

            // ── Load events ────────────────────────────────────────────────
            onLoadStart={() => setWebLoading(true)}
            onLoadEnd={() => setWebLoading(false)}
            onError={() => {
              setWebLoading(false);
              Alert.alert(
                "Sin conexión",
                "Verifica tu conexión e intenta de nuevo.",
                [{ text: "Cerrar", onPress: closeStore }]
              );
            }}

            // ── Core flags ─────────────────────────────────────────────────
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState={false}
            // Block any attempt to open a second WebView / Chrome tab
            setSupportMultipleWindows={false}
            // Allow ANY origin to redirect inside (http + https) — needed for
            // Amazon's many sub-domains (images-na.ssl-images-amazon.com, etc.)
            originWhitelist={["*"]}

            // ── Navigation guard (runs BEFORE the WebView follows any link) ─
            // Amazon uses intent:// and market:// URIs to open the app store
            // or Chrome. We intercept every request: only http/https passes.
            onShouldStartLoadWithRequest={(request) => {
              const { url } = request;
              if (url.startsWith("http://") || url.startsWith("https://")) {
                return true; // ✓ normal web navigation — stay inside WebView
              }
              // ✗ intent://, market://, about:blank#Intent, etc. → silently drop
              return false;
            }}

            // ── JavaScript injection ────────────────────────────────────────
            // Overrides window.open() so any popup or "open in browser" attempt
            // stays inside the WebView by redirecting to window.location instead.
            injectedJavaScript={`
              (function() {
                // Redirect window.open() back into the same WebView
                window.open = function(url) {
                  if (url && typeof url === 'string') {
                    window.location.href = url;
                  }
                };
                // Prevent Meta App Links / app-argument redirects
                document.querySelectorAll('meta[property="al:android:url"]').forEach(function(el) {
                  el.setAttribute('content', '');
                });
              })();
              true; // required — last expression must be truthy
            `}
          />
        </Modal>
      )}

      {/* ── Main scroll ─────────────────────────────────────────────────── */}
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{
          paddingTop: insets.top + webTopInset + 16,
          paddingBottom: insets.bottom + webBottomInset + 100,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={[
            styles.title,
            { color: colors.foreground, fontFamily: "Inter_700Bold" },
          ]}
        >
          Billetera
        </Text>

        <DigitalCard
          cardNumber={user.cardNumber}
          holderName={user.name}
          usdBalance={usdBalance}
          mxnBalance={mxnBalance}
        />

        {/* ── Botón "Recibir de Plataformas" ── */}
        <TouchableOpacity
          onPress={openPlatforms}
          activeOpacity={0.82}
          style={[
            styles.platformsBtn,
            { backgroundColor: "#6366F1", borderRadius: 15 },
            Platform.OS === "web"
              ? ({ boxShadow: "0 6px 20px rgba(99,102,241,0.4)" } as any)
              : {
                  shadowColor: "#6366F1",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.38,
                  shadowRadius: 14,
                  elevation: 10,
                },
          ]}
        >
          <View style={styles.platformsBtnIcon}>
            <Feather name="layers" size={22} color="rgba(255,255,255,0.9)" />
          </View>
          <View style={styles.platformsBtnText}>
            <Text style={[styles.platformsBtnTitle, { fontFamily: "Inter_700Bold" }]}>
              Recibir de Plataformas
            </Text>
            <Text style={[styles.platformsBtnSub, { fontFamily: "Inter_400Regular" }]}>
              PayPal, Upwork, Etsy y más
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>

        <View style={styles.section}>
          <ActionGrid items={walletActions} columns={3} />
        </View>

        {showSend && (
          <NeuromorphicView style={styles.formCard} inset>
            <Text
              style={[
                styles.formLabel,
                { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              Enviar dinero (P2P)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.foreground,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              placeholder="Numero de tarjeta o cuenta"
              placeholderTextColor={colors.mutedForeground}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  color: colors.foreground,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              value={sendAmount}
              onChangeText={setSendAmount}
              keyboardType="numeric"
              placeholder="Monto"
              placeholderTextColor={colors.mutedForeground}
            />
            <View style={styles.currencyRow}>
              <NeumorphicButton
                title="MXN"
                onPress={() => setSendCurrency("MXN")}
                color={sendCurrency === "MXN" ? colors.destructive : undefined}
                textColor={sendCurrency === "MXN" ? colors.destructiveForeground : colors.foreground}
                size="small"
                style={styles.currencyBtn}
              />
              <NeumorphicButton
                title="USD"
                onPress={() => setSendCurrency("USD")}
                color={sendCurrency === "USD" ? colors.primary : undefined}
                textColor={sendCurrency === "USD" ? colors.primaryForeground : colors.foreground}
                size="small"
                style={styles.currencyBtn}
              />
            </View>
            <NeumorphicButton
              title="Enviar"
              onPress={handleSend}
              color={colors.primary}
              textColor={colors.primaryForeground}
              fullWidth
              icon="send"
            />
          </NeuromorphicView>
        )}

        {showReceive && (
          <NeuromorphicView style={styles.formCard} inset>
            <Text
              style={[
                styles.formLabel,
                { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              Datos para recibir
            </Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Tarjeta
              </Text>
              <Text style={[styles.infoValue, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                {user.cardNumber}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Cuenta
              </Text>
              <Text style={[styles.infoValue, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                {user.accountNumber}
              </Text>
            </View>
          </NeuromorphicView>
        )}

        <SectionHeader title="Comprar en" subtitle="Tiendas disponibles" />
        <View style={styles.storeGrid}>
          {stores.map((store) => (
            <View key={store.name} style={styles.storeItem}>
              <IntegrationCard
                name={store.name}
                icon={store.icon}
                color={store.color}
                onPress={() => openStore(store.name, store.url)}
              />
            </View>
          ))}
        </View>


        <SectionHeader title="Historial" subtitle="Billetera" />

        {/*
          ── FlatList preparada para Firebase ────────────────────────────
          Cuando conectes Firestore, filtra y pasa el array del snapshot:
            data={walletTransactions}  // onSnapshot listener result
          keyExtractor usa tx.id = Firestore document ID → sin cambios.
        */}
        <FlatList<Transaction>
          data={recentWalletTx}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionItem transaction={item} />}
          ListEmptyComponent={<EmptyActivity colors={colors} />}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: "relative",
  },
  container: {
    flex: 1,
  },

  // ── Toast ──────────────────────────────────────────────────────────────────
  toast: {
    position: "absolute",
    left: 24,
    right: 24,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 18,
    zIndex: 999,
  },
  toastText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },

  // ── In-app browser chrome ──────────────────────────────────────────────────
  browserBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  browserClose: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  browserTitleWrap: {
    flex: 1,
    alignItems: "center",
  },
  browserTitle: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  browserUrl: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  webLoadingBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
    backgroundColor: "#f3f6fb",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  webLoadingText: {
    fontSize: 13,
  },
  webview: {
    flex: 1,
  },

  // ── Main content ───────────────────────────────────────────────────────────
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  section: {
    marginTop: 20,
    marginBottom: 8,
  },
  formCard: {
    marginTop: 12,
    marginBottom: 8,
    padding: 16,
  },
  formLabel: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  input: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  currencyRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  currencyBtn: {
    flex: 1,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  storeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  storeItem: {
    width: "48%",
  },

  // ── Botón "Recibir de Plataformas" ────────────────────────────────────────
  platformsBtn: {
    flexDirection: "row",
    alignItems: "center",
    height: 65,
    marginTop: 16,
    marginBottom: 4,
    paddingHorizontal: 18,
  },
  platformsBtnIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  platformsBtnText: {
    flex: 1,
  },
  platformsBtnTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
  platformsBtnSub: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    marginTop: 2,
  },

  // ── Bottom sheet "Recibir de Plataformas" ─────────────────────────────────
  sheetOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.48)",
  },
  sheetCard: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sheetSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  sheetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 8,
  },
  sheetPlatformBtn: {
    width: "47%",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 12,
  },
  sheetPlatformIcon: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  sheetPlatformName: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  sheetBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  sheetBadgeText: {
    fontSize: 11,
    fontWeight: "500",
  },

  // ── "Módulo en Desarrollo" Modal ──────────────────────────────────────────
  csOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  csCard: {
    width: "100%",
    padding: 28,
    alignItems: "center",
  },
  csIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  csTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },
  csFeature: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  csBody: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
  },
  csBtn: {
    width: "100%",
    paddingVertical: 14,
    alignItems: "center",
  },
  csBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
});
