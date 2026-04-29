import React, { useState, useRef } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, Dimensions, Animated, ScrollView, ImageBackground } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

type AppState = 'home' | 'camera' | 'scanning' | 'results';

export default function SkinCareApp() {
  const [permission, requestPermission] = useCameraPermissions();
  const [appState, setAppState] = useState<AppState>('home');
  const scanBarPos = useRef(new Animated.Value(0)).current;

  // --- Logic Functions ---
  const startCamera = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) return;
    }
    setAppState('camera');
  };

  const runScan = () => {
    setAppState('scanning');
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanBarPos, { toValue: 300, duration: 1500, useNativeDriver: true }),
        Animated.timing(scanBarPos, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    // Simulate AI Processing
    setTimeout(() => {
      setAppState('results');
    }, 4000);
  };

  // --- SCREEN: HOME ---
  const renderHome = () => (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#E0F7FA', '#FFFFFF']} style={styles.headerBanner}>
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTag}>AI POWERED</Text>
          <Text style={styles.bannerTitle}>Reveal Your{"\n"}Best Skin</Text>
          <Text style={styles.bannerSub}>Get a personalized dermatology report in seconds using 3D face mapping.</Text>
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Why Choose SkinAI?</Text>
        <View style={styles.featureRow}>
          <FeatureIcon icon="shield-checkmark" color="#4CAF50" label="Dermatologist Approved" />
          <FeatureIcon icon="flash" color="#FFB300" label="Instant Analysis" />
          <FeatureIcon icon="leaf" color="#00ACC1" label="Organic Remedies" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Use</Text>
        <Step number="1" text="Ensure you are in a brightly lit room." />
        <Step number="2" text="Remove glasses or hair covering your face." />
        <Step number="3" text="Hold still for 4 seconds during the scan." />
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={startCamera}>
        <LinearGradient colors={['#00838F', '#00ACC1']} style={styles.btnGradient}>
          <Text style={styles.btnText}>Start Skin Scan</Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </LinearGradient>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );

  // --- SCREEN: CAMERA & SCANNING ---
  const renderScanner = () => (
    <View style={styles.fullScreen}>
      <CameraView style={StyleSheet.absoluteFill} facing="front" />
      <View style={styles.scanOverlay}>
        <View style={styles.faceGuide}>
          {appState === 'scanning' && (
            <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanBarPos }] }]} />
          )}
        </View>
        <Text style={styles.scanHint}>
          {appState === 'scanning' ? 'Analyzing layers...' : 'Center your face in the oval'}
        </Text>
        {appState === 'camera' && (
          <TouchableOpacity style={styles.captureBtn} onPress={runScan}>
            <View style={styles.captureInner} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  // --- SCREEN: RESULTS & SUGGESTIONS ---
  const renderResults = () => (
    <ScrollView style={styles.container}>
      <View style={styles.resultHeader}>
        <Text style={styles.summaryTitle}>Scan Summary</Text>
        <View style={styles.scoreCircle}>
          <Text style={styles.scoreText}>82</Text>
          <Text style={styles.scoreSub}>Healthy</Text>
        </View>
        <Text style={styles.skinTypeText}>Skin Type: <Text style={{fontWeight:'700'}}>Combination/Oily</Text></Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personalized Suggestions</Text>
        
        <SuggestionCard title="Food & Diet" icon="restaurant" color="#FF7043" 
          items={["Blueberries (Antioxidants)", "Walnuts (Omega-3)", "Limit Refined Sugar"]} />
        
        <SuggestionCard title="Hydration" icon="water" color="#29B6F6" 
          items={["2.5L Water Daily", "Coconut Water", "Morning Lemon Water"]} />
        
        <SuggestionCard title="Creams & Serums" icon="color-fill" color="#AB47BC" 
          items={["Niacinamide Serum", "Gel-based Moisturizer", "SPF 50 (Crucial)"]} />
        
        <SuggestionCard title="Supplements" icon="medical" color="#66BB6A" 
          items={["Vitamin C", "Zinc Gluconate", "Consult Dr. for Retinoids"]} />
      </View>

      <TouchableOpacity style={styles.resetBtn} onPress={() => setAppState('home')}>
        <Text style={styles.resetBtnText}>Done</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <View style={styles.fullScreen}>
      {appState === 'home' && renderHome()}
      {(appState === 'camera' || appState === 'scanning') && renderScanner()}
      {appState === 'results' && renderResults()}
    </View>
  );
}

// --- Sub-Components ---
const FeatureIcon = ({ icon, color, label }: any) => (
  <View style={styles.featureItem}>
    <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={styles.featureLabel}>{label}</Text>
  </View>
);

const Step = ({ number, text }: any) => (
  <View style={styles.stepRow}>
    <View style={styles.stepNumber}><Text style={styles.stepNumText}>{number}</Text></View>
    <Text style={styles.stepText}>{text}</Text>
  </View>
);

const SuggestionCard = ({ title, icon, color, items }: any) => (
  <View style={styles.sugCard}>
    <View style={styles.sugHeader}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.sugTitle, { color }]}>{title}</Text>
    </View>
    {items.map((item: string) => (
      <Text key={item} style={styles.sugItem}>• {item}</Text>
    ))}
  </View>
);

const styles = StyleSheet.create({
  fullScreen: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, backgroundColor: '#F8FAFB' },
  
  // Home Styles
  headerBanner: { padding: 30, paddingTop: 80, borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  bannerTag: { color: '#00838F', fontWeight: 'bold', fontSize: 12, letterSpacing: 1.5, marginBottom: 8 },
  bannerTitle: { fontSize: 36, fontWeight: '800', color: '#1A237E', lineHeight: 42 },
  bannerSub: { fontSize: 16, color: '#546E7A', marginTop: 12, lineHeight: 22 },
  section: { padding: 25 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#263238', marginBottom: 20 },
  featureRow: { flexDirection: 'row', justifyContent: 'space-between' },
  featureItem: { alignItems: 'center', width: '30%' },
  iconCircle: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  featureLabel: { fontSize: 11, textAlign: 'center', color: '#455A64', fontWeight: '600' },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  stepNumber: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#00ACC1', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  stepNumText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  stepText: { color: '#546E7A', fontSize: 14 },
  primaryBtn: { marginHorizontal: 25, borderRadius: 16, overflow: 'hidden', elevation: 5 },
  btnGradient: { padding: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  // Scanner Styles
  scanOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)' },
  faceGuide: { width: 260, height: 340, borderRadius: 130, borderWidth: 2, borderColor: '#00F2FE', overflow: 'hidden' },
  scanLine: { width: '100%', height: 4, backgroundColor: '#00F2FE', shadowColor: '#00F2FE', shadowRadius: 10, shadowOpacity: 1, elevation: 10 },
  scanHint: { color: '#fff', marginTop: 30, fontWeight: '600', fontSize: 16 },
  captureBtn: { position: 'absolute', bottom: 50, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff' },

  // Results Styles
  resultHeader: { alignItems: 'center', padding: 40, backgroundColor: '#fff', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  summaryTitle: { fontSize: 24, fontWeight: '800', color: '#1A237E', marginBottom: 20 },
  scoreCircle: { width: 120, height: 120, borderRadius: 60, borderOrigin: 'center', borderWidth: 8, borderColor: '#00ACC1', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  scoreText: { fontSize: 42, fontWeight: '900', color: '#00838F' },
  scoreSub: { fontSize: 12, color: '#00ACC1', fontWeight: 'bold' },
  skinTypeText: { fontSize: 16, color: '#546E7A' },
  sugCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, marginBottom: 15, elevation: 2 },
  sugHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  sugTitle: { fontSize: 16, fontWeight: 'bold' },
  sugItem: { color: '#455A64', marginBottom: 4, fontSize: 14 },
  resetBtn: { margin: 25, padding: 18, alignItems: 'center', backgroundColor: '#ECEFF1', borderRadius: 16 },
  resetBtnText: { fontWeight: 'bold', color: '#455A64' }
});