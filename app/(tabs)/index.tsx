import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {
  Apple,
  ArrowRight,
  Camera,
  Download,
  Droplets,
  Filter,
  MessageSquare,
  Moon,
  Pill,
  Plus,
  ScanFace,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  User,
  X,
  Zap
} from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

type ScanResult = {
  hydration: number;
  acneRisk: number;
  pigmentation: number;
  texture: number;
  sensitivity: number;
  glowScore: number;
  dominantConcern: string;
  concernKey: string;
  routineFocus: string;
  skincare: string;
  food: string;
  water: string;
  supplements: string;
  imageUri?: string | null;
  scannedAt: string;
};

const COLORS = {
  bg: '#100525',
  card: '#1D0C3B',
  card2: '#2A125D',
  stroke: '#3F1B7E',
  text: '#F8F4FF',
  muted: '#D9C8F3',
  muted2: '#B8A3D8',
  lime: '#FFE16A',
  mint: '#8EE6FF',
  pink: '#FF5ECF',
  coral: '#FFB94D',
  blue: '#6FB3FF',
  red: '#FF6AA8',
  yellow: '#FFD84D',
  success: '#81E6FF',
  black: '#000000',
  neonPurple: '#FF31B8',
  electricBlue: '#4DB9FF',
  hotPink: '#FF5CA8',
  brightOrange: '#FFDD6A',
  turquoise: '#80E8FF',
  magenta: '#FF3EC0',
  cyan: '#67D8FF',
  violet: '#9A7BFF',
  emerald: '#74D8FF',
  gold: '#FFD565',
};

const APP_NAME = 'SKINCTRL';
const APP_TAGLINE = 'scan. decode. glow.';

const initialDoctors = [
  {
    id: '1',
    name: 'Dr. Aris Thorne',
    spec: 'Dermatologist (MD)',
    rating: '4.9',
    online: true,
    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80',
    bio: 'Barrier repair, acne mapping, pigmentation recovery.',
  },
  {
    id: '2',
    name: 'Dr. Elena Glass',
    spec: 'Cosmetic Skin Specialist',
    rating: '4.8',
    online: false,
    img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80',
    bio: 'Glow optimization, texture smoothing, post-acne recovery.',
  },
  {
    id: '3',
    name: 'Dr. Nia Bloom',
    spec: 'Clinical Nutrition for Skin',
    rating: '4.9',
    online: true,
    img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
    bio: 'Food, hydration and supplement-led skin routines.',
  },
];

const initialProducts = [
  {
    id: '1',
    name: 'Barrier Bounce Cleanser',
    category: 'Cleanser',
    price: 28,
    accent: COLORS.lime,
    img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    description: 'Low-foam cleanser for barrier-safe daily reset.',
    tags: ['Ceramide', 'Low pH'],
  },
  {
    id: '2',
    name: 'Melafade Serum',
    category: 'Treatment',
    price: 46,
    accent: COLORS.pink,
    img: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80',
    description: 'Pigmentation support with niacinamide + tranexamic vibe.',
    tags: ['Pigmentation', 'Brightening'],
  },
  {
    id: '3',
    name: 'Aqua Lock Gel Cream',
    category: 'Moisturizer',
    price: 34,
    accent: COLORS.mint,
    img: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80',
    description: 'Hydration shield for dehydrated and combo skin.',
    tags: ['Hydration', 'Barrier'],
  },
  {
    id: '4',
    name: 'Sun Veil SPF 50+',
    category: 'Sunscreen',
    price: 31,
    accent: COLORS.yellow,
    img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80',
    description: 'Invisible daily SPF with no white cast energy.',
    tags: ['SPF', 'Daily Use'],
  },
  {
    id: '5',
    name: 'Night Reset Retinoid',
    category: 'Night Repair',
    price: 41,
    accent: COLORS.blue,
    img: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80',
    description: 'Slow-release night renewal for texture and marks.',
    tags: ['Texture', 'Night'],
  },
];

const foodLibrary = {
  acne: ['Pumpkin seeds', 'Greek yogurt', 'Berries', 'Leafy greens'],
  dehydration: ['Cucumber', 'Watermelon', 'Coconut water', 'Oranges'],
  pigmentation: ['Citrus fruits', 'Tomatoes', 'Spinach', 'Bell peppers'],
  sensitivity: ['Oats', 'Avocado', 'Salmon', 'Sweet potato'],
  dullness: ['Pomegranate', 'Carrots', 'Eggs', 'Nuts'],
};

const supplementLibrary = {
  acne: ['Zinc', 'Omega-3'],
  dehydration: ['Electrolytes', 'Hyaluronic-support blend'],
  pigmentation: ['Vitamin C', 'Glutathione support'],
  sensitivity: ['Omega-3', 'Vitamin D'],
  dullness: ['Collagen peptides', 'Biotin'],
};

function SectionTitle({ eyebrow, title, action, onPress }: { eyebrow?: string; title: string; action?: string; onPress?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action && onPress ? (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

function GlassCard({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function PillBadge({ label, bg = COLORS.card2, color = COLORS.text, icon }: { label: string; bg?: string; color?: string; icon?: React.ReactNode }) {
  return (
    <View style={[styles.pillBadge, { backgroundColor: bg }]}> 
      {icon && <View style={{ marginRight: 6 }}>{icon}</View>}
      <Text style={[styles.pillBadgeText, { color }]}>{label}</Text>
    </View>
  );
}

function CTAButton({ title, icon: Icon, onPress, type = 'primary', small = false }: { title: string; icon?: any; onPress: () => void; type?: 'primary' | 'secondary'; small?: boolean }) {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.cta,
          type === 'primary' ? styles.ctaPrimary : styles.ctaSecondary,
          small && { paddingVertical: 12, paddingHorizontal: 14 },
        ]}
      >
        <Text style={[styles.ctaText, { color: type === 'primary' ? COLORS.black : COLORS.text }, small && { fontSize: 12 }]}>
          {title.toUpperCase()}
        </Text>
        {Icon ? <Icon color={type === 'primary' ? COLORS.black : COLORS.text} size={16} strokeWidth={3} /> : null}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function SkinCtrlApp() {
  const [tab, setTab] = useState('home');
  const [cameraActive, setCameraActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [captureCountdown, setCaptureCountdown] = useState(0); // seconds remaining before capture
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);
  const countdownTimer = useRef<number | null>(null);

  const [profile, setProfile] = useState({
    name: 'Glow Architect',
    email: 'architect@skinctrl.ai',
    location: 'Bengaluru, India',
    age: '24',
    skinType: 'Combination',
    primaryConcern: 'Hyperpigmentation',
    waterGoal: '3.0',
    sleepGoal: '8',
    spfGoal: '2',
  });

  const [hydrationGoal, setHydrationGoal] = useState(3.0);
  const [waterIntake, setWaterIntake] = useState(1.8);
  const [sleepHours, setSleepHours] = useState(6.5);
  const [spfReapplied, setSpfReapplied] = useState(1);
  const [streak, setStreak] = useState(6);
  const [cart, setCart] = useState<any[]>([]);
  const [activeDoctor, setActiveDoctor] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [favorites, setFavorites] = useState<string[]>(['2', '4']);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [skinGoals, setSkinGoals] = useState(['Barrier repair', 'Even tone']);

  const [chat, setChat] = useState([
    { id: '1', from: 'doctor', text: 'Welcome to SKINCTRL. Your previous scan suggests dehydration + mild pigmentation. Keep SPF consistent today.' },
    { id: '2', from: 'doctor', text: 'Send me a photo scan whenever you want an updated routine.' },
  ]);

  const products = useMemo(() => initialProducts, []);
  const doctors = useMemo(() => initialDoctors, []);

  const overviewMetrics = useMemo(() => {
    if (!scanResult) {
      return {
        hydration: 78,
        acneRisk: 18,
        texture: 82,
        pigmentation: 22,
        glowScore: 84,
        sensitivity: 19,
      };
    }
    return scanResult;
  }, [scanResult]);

  const recommendedProducts = useMemo(() => {
    const concern = (scanResult?.dominantConcern || profile.primaryConcern || '').toLowerCase();
    if (concern.includes('pig')) return products.filter((item) => ['2', '4', '3'].includes(item.id));
    if (concern.includes('acne')) return products.filter((item) => ['1', '4', '5'].includes(item.id));
    if (concern.includes('dehyd')) return products.filter((item) => ['1', '3', '4'].includes(item.id));
    if (concern.includes('sens')) return products.filter((item) => ['1', '3', '4'].includes(item.id));
    return products.slice(0, 3);
  }, [products, profile.primaryConcern, scanResult]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.tags.join(' ').toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'All' || item.category === filter;
      return matchSearch && matchFilter;
    });
  }, [products, search, filter]);

  const routineSteps = useMemo(() => {
    const concern = scanResult?.dominantConcern || profile.primaryConcern;
    const steps = [
      {
        id: '1',
        time: 'AM',
        title: 'Barrier-safe cleanse',
        desc: 'Use a low pH cleanser for 30–40 seconds. Do not over-strip.',
        icon: <Droplets color={COLORS.mint} size={18} />,
      },
      {
        id: '2',
        time: 'AM',
        title: concern?.toLowerCase().includes('pig') ? 'Brightening serum' : 'Hydration serum',
        desc: concern?.toLowerCase().includes('pig')
          ? 'Target dark marks with niacinamide / tranexamic support.'
          : 'Use HA + panthenol to raise moisture retention.',
        icon: <Sparkles color={COLORS.yellow} size={18} />,
      },
      {
        id: '3',
        time: 'AM',
        title: 'Moisturize + lock barrier',
        desc: 'Use ceramide cream or gel moisturizer based on your oil balance.',
        icon: <ShieldCheck color={COLORS.lime} size={18} />,
      },
      {
        id: '4',
        time: 'DAY',
        title: 'SPF 50+ and reapply',
        desc: 'Two-finger rule in morning. Reapply every 2–3 hours if outdoors.',
        icon: <Sun color={COLORS.coral} size={18} />,
      },
      {
        id: '5',
        time: 'PM',
        title: 'Night recovery treatment',
        desc: concern?.toLowerCase().includes('acne')
          ? 'Use acne-safe active 2–3 nights a week.'
          : 'Use retinoid or pigment repair formula gradually.',
        icon: <Moon color={COLORS.blue} size={18} />,
      },
    ];
    return steps;
  }, [profile.primaryConcern, scanResult]);

  const wellnessPlan = useMemo(() => {
    const concernKey = (scanResult?.concernKey || 'pigmentation');
    return {
      foods: foodLibrary[concernKey as keyof typeof foodLibrary] || foodLibrary.pigmentation,
      supplements: supplementLibrary[concernKey as keyof typeof supplementLibrary] || supplementLibrary.pigmentation,
      water: `${Math.max(2.5, Number(profile.waterGoal || 3)).toFixed(1)}L daily`,
      sleep: `${Math.max(7, Number(profile.sleepGoal || 8))} hrs target`,
      sunscreen: `${Math.max(2, Number(profile.spfGoal || 2))} daytime reapplications`,
    };
  }, [profile.sleepGoal, profile.spfGoal, profile.waterGoal, scanResult]);

  const progressData = useMemo(() => {
    const waterPct = Math.min(100, Math.round((waterIntake / hydrationGoal) * 100));
    const sleepPct = Math.min(100, Math.round((sleepHours / Number(profile.sleepGoal || 8)) * 100));
    const spfPct = Math.min(100, Math.round((spfReapplied / Number(profile.spfGoal || 2)) * 100));
    return [
      { label: 'Water', value: waterPct, color: COLORS.mint, icon: <Droplets color={COLORS.mint} size={16} /> },
      { label: 'Sleep', value: sleepPct, color: COLORS.blue, icon: <Moon color={COLORS.blue} size={16} /> },
      { label: 'SPF', value: spfPct, color: COLORS.yellow, icon: <Sun color={COLORS.yellow} size={16} /> },
    ];
  }, [hydrationGoal, profile.sleepGoal, profile.spfGoal, sleepHours, spfReapplied, waterIntake]);

  const updateProfile = (key: string, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const addToCart = (product: any) => {
    setCart((prev) => [...prev, product]);
    Alert.alert('Added to cart', `${product.name} was added to your routine bag.`);
  };

  const startScan = async () => {
    try {
      if (!permission?.granted) {
        const req = await requestPermission();
        if (!req.granted) {
          Alert.alert('Camera permission needed', 'Enable camera access to scan your face.');
          return;
        }
      }
      setCameraActive(true);
    } catch (error) {
      Alert.alert('Camera error', 'Unable to open the scanner right now.');
    }
  };

  // actual photo capture and analysis (called after countdown)
  const performCapture = async () => {
    try {
      if (!cameraRef.current) return;
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, skipProcessing: false });
      setCameraActive(false);
      setScanning(true);
      setTimeout(() => {
        analyzeSkin(photo?.uri || null);
        setScanning(false);
      }, 2600);
    } catch (error) {
      setCameraActive(false);
      setScanning(false);
      Alert.alert('Scan failed', 'Could not capture the image. Please try again.');
    }
  };

  // start a 12‑second countdown before taking the picture
  const handleCapturePress = () => {
    if (captureCountdown > 0) return; // already running
    setCaptureCountdown(12);
    const timer = setInterval(() => {
      setCaptureCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          countdownTimer.current = null;
          performCapture();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    countdownTimer.current = timer as unknown as number;
  };

  // ensure timer is cleaned if camera is dismissed mid-countdown
  React.useEffect(() => {
    if (!cameraActive && countdownTimer.current) {
      clearInterval(countdownTimer.current);
      countdownTimer.current = null;
      setCaptureCountdown(0);
    }
  }, [cameraActive]);

  const analyzeSkin = (uri: string | null) => {
    const hydration = Math.floor(Math.random() * 20) + 71;
    const acneRisk = Math.floor(Math.random() * 24) + 9;
    const pigmentation = Math.floor(Math.random() * 26) + 12;
    const texture = Math.floor(Math.random() * 18) + 78;
    const sensitivity = Math.floor(Math.random() * 22) + 10;
    const glowScore = Math.floor((hydration + texture + (100 - pigmentation)) / 3);

    let dominantConcern = 'Pigmentation';
    let concernKey = 'pigmentation';
    let routineFocus = 'Brightening + SPF discipline';
    if (acneRisk > pigmentation && acneRisk > sensitivity) {
      dominantConcern = 'Acne & congestion';
      concernKey = 'acne';
      routineFocus = 'Oil control + calming actives';
    } else if (hydration < 76) {
      dominantConcern = 'Dehydration';
      concernKey = 'dehydration';
      routineFocus = 'Hydration stack + barrier repair';
    } else if (sensitivity > 24) {
      dominantConcern = 'Sensitivity';
      concernKey = 'sensitivity';
      routineFocus = 'Minimal routine + soothing ingredients';
    }

    const result = {
      hydration,
      acneRisk,
      pigmentation,
      texture,
      sensitivity,
      glowScore,
      dominantConcern,
      concernKey,
      routineFocus,
      skincare: concernKey === 'pigmentation' ? 'Niacinamide + tranexamic serum' : concernKey === 'acne' ? 'Salicylic + barrier balancing routine' : concernKey === 'dehydration' ? 'Hyaluronic + ceramide stack' : 'Centella + ceramide minimal routine',
      food: (foodLibrary[concernKey as keyof typeof foodLibrary] || []).slice(0, 2).join(', '),
      water: `${Math.max(2.8, hydrationGoal).toFixed(1)}L daily`,
      supplements: (supplementLibrary[concernKey as keyof typeof supplementLibrary] || []).join(', '),
      imageUri: uri,
      scannedAt: new Date().toLocaleString(),
    };

    setScanResult(result);
    setScanHistory((prev) => [result, ...prev].slice(0, 8));
    setChat((prev) => [
      ...prev,
      {
        id: String(prev.length + 1),
        from: 'doctor',
        text: `Latest scan decoded: ${result.dominantConcern}. Focus on ${result.routineFocus.toLowerCase()}. Hydration score is ${result.hydration}% and SPF should be non-negotiable today.`,
      },
    ]);
    Alert.alert('Scan complete', `Main concern detected: ${result.dominantConcern}`);
  };

  const generateReport = async () => {
    if (!scanResult) {
      Alert.alert('No report yet', 'Run at least one scan before exporting a report.');
      return;
    }
    try {
      const report = `${APP_NAME} ANALYSIS REPORT\n\nName: ${profile.name}\nLocation: ${profile.location}\nSkin type: ${profile.skinType}\nPrimary concern: ${scanResult.dominantConcern}\nScanned at: ${scanResult.scannedAt}\n\nScores\nHydration: ${scanResult.hydration}%\nAcne risk: ${scanResult.acneRisk}%\nPigmentation: ${scanResult.pigmentation}%\nTexture: ${scanResult.texture}%\nSensitivity: ${scanResult.sensitivity}%\nGlow score: ${scanResult.glowScore}/100\n\nRecommended skincare\n${scanResult.skincare}\n\nFood\n${wellnessPlan.foods.join(', ')}\n\nSupplements\n${wellnessPlan.supplements.join(', ')}\n\nHydration goal\n${wellnessPlan.water}\n\nSleep target\n${wellnessPlan.sleep}\n\nSunscreen target\n${wellnessPlan.sunscreen}`;
      const fileUri = `${(FileSystem as any).documentDirectory ?? ''}skinctrl-report.txt`;
      await FileSystem.writeAsStringAsync(fileUri, report);
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Sharing unavailable', 'File saved, but sharing is not available on this device.');
        return;
      }
      await Sharing.shareAsync(fileUri, { mimeType: 'text/plain', dialogTitle: 'Share SKINCTRL Report' });
    } catch (error) {
      Alert.alert('Export failed', 'Could not generate the report.');
    }
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    const text = message.trim();
    setChat((prev) => [
      ...prev,
      { id: String(prev.length + 1), from: 'user', text },
      {
        id: String(prev.length + 2),
        from: 'doctor',
        text: text.toLowerCase().includes('food')
          ? `For your current profile, focus on ${wellnessPlan.foods.slice(0, 3).join(', ')} and keep hydration near ${wellnessPlan.water}.`
          : text.toLowerCase().includes('spf')
          ? `SPF is your top anti-pigmentation move. Aim for ${wellnessPlan.sunscreen} and reapply on outdoor days.`
          : text.toLowerCase().includes('water')
          ? `Your hydration target is ${wellnessPlan.water}. Split it across morning, afternoon and evening for consistency.`
          : `Got it. Based on your current scan, stay focused on ${scanResult?.routineFocus?.toLowerCase() || 'barrier repair + daily sunscreen'} today.`,
      },
    ]);
    setMessage('');
  };

  const addWater = () => setWaterIntake((prev) => Number(Math.min(hydrationGoal, prev + 0.25).toFixed(2)));
  const addSleep = () => setSleepHours((prev) => Number(Math.min(10, prev + 0.5).toFixed(1)));
  const addSpf = () => setSpfReapplied((prev) => Math.min(5, prev + 1));

  const completeGoal = (goal: string) => {
    if (!skinGoals.includes(goal)) {
      setSkinGoals((prev) => [...prev, goal]);
    }
  };

  function HomeScreen() {
    const scrollY = useRef(new Animated.Value(0)).current;

    const parallaxStyle = {
      transform: [
        {
          translateY: scrollY.interpolate({
            inputRange: [0, height],
            outputRange: [0, -height * 0.5],
            extrapolate: 'clamp',
          }),
        },
      ],
    };

    const fadeInStyle = (index: number) => ({
      opacity: scrollY.interpolate({
        inputRange: [index * 100, index * 100 + 100],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
      transform: [
        {
          translateY: scrollY.interpolate({
            inputRange: [index * 100, index * 100 + 100],
            outputRange: [50, 0],
            extrapolate: 'clamp',
          }),
        },
      ],
    });

    return (
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        <View style={styles.parallaxHeader}>
          <View style={styles.parallaxBackground}>
            <Animated.View style={[styles.floatingOrb1, parallaxStyle]} />
            <Animated.View style={[styles.floatingOrb2, parallaxStyle]} />
            <Animated.View style={[styles.floatingOrb3, parallaxStyle]} />
          </View>
          <View style={styles.heroWrap}>
            <View style={styles.welcomeRow}>
              <View>
                <Text style={styles.eyebrow}>WELCOME LEADER</Text>
                <Text style={styles.heroTitle}>{profile.name.split(' ')[0]}, your {'\n'}skin is in <Text style={{ color: COLORS.neonPurple }}>focus mode</Text>.</Text>
              </View>
              <View style={styles.heroOrb}>
                <ScanFace color={COLORS.black} size={30} strokeWidth={2.6} />
              </View>
            </View>
            <Text style={styles.heroSub}>{APP_NAME} reads facial signals and turns them into skincare, food, water, sleep and SPF guidance.</Text>
            <View style={styles.heroBadgeRow}>
              <PillBadge label={APP_TAGLINE} bg={COLORS.card2} color={COLORS.electricBlue} />
              <PillBadge label={`${streak} day streak`} bg={COLORS.card2} color={COLORS.hotPink} />
            </View>
          </View>
        </View>

        <Animated.View style={fadeInStyle(0)}>
          <GlassCard style={styles.mainScanCard}>
            <View style={styles.scanTopLine}>
              <PillBadge label="LIVE SKIN AI" bg={'rgba(255,94,207,0.14)'} color={COLORS.hotPink} icon={<Zap color={COLORS.hotPink} size={14} fill={COLORS.hotPink} />} />
              <Text style={styles.statusTiny}>front camera enabled</Text>
            </View>
            <Text style={styles.mainScanTitle}>Face scan → smart routine → better glow loop</Text>
            <Text style={styles.mainScanSub}>Detect hydration, congestion, pigmentation, sensitivity and generate a cleaner action plan.</Text>
            <View style={styles.scanActionsRow}>
              <CTAButton title="Start face scan" icon={ArrowRight} onPress={startScan} />
              <CTAButton title="Export report" icon={Download} onPress={generateReport} type="secondary" />
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View style={fadeInStyle(1)}>
          <View style={styles.metricsRow}>
            <GlassCard style={[styles.metricCard, { backgroundColor: COLORS.card2 }]}> 
              <Text style={styles.metricValue}>{overviewMetrics.glowScore}</Text>
              <Text style={styles.metricLabel}>Glow score</Text>
            </GlassCard>
            <GlassCard style={[styles.metricCard, { backgroundColor: '#181329' }]}> 
              <Text style={styles.metricValue}>{overviewMetrics.hydration}%</Text>
              <Text style={styles.metricLabel}>Hydration</Text>
            </GlassCard>
            <GlassCard style={[styles.metricCard, { backgroundColor: '#191125' }]}> 
              <Text style={styles.metricValue}>{100 - overviewMetrics.pigmentation}%</Text>
              <Text style={styles.metricLabel}>Tone balance</Text>
            </GlassCard>
          </View>
        </Animated.View>

        {scanResult ? (
          <Animated.View style={fadeInStyle(2)}>
            <GlassCard style={styles.latestResultCard}>
              <View style={styles.sectionHeaderCompact}>
                <View>
                  <Text style={styles.eyebrow}>LATEST RESULT</Text>
                  <Text style={styles.cardHeadline}>{scanResult.dominantConcern}</Text>
                </View>
                <PillBadge label={scanResult.scannedAt.split(',')[0]} bg={COLORS.bg} color={COLORS.muted} />
              </View>
              <Text style={styles.cardPara}>Focus for now: {scanResult.routineFocus}. Recommended care: {scanResult.skincare}.</Text>
              <View style={styles.latestMetricsGrid}>
                {[
                  { label: 'Hydration', value: `${scanResult.hydration}%`, tint: COLORS.turquoise },
                  { label: 'Acne Risk', value: `${scanResult.acneRisk}%`, tint: COLORS.brightOrange },
                  { label: 'Pigment', value: `${scanResult.pigmentation}%`, tint: COLORS.magenta },
                  { label: 'Texture', value: `${scanResult.texture}%`, tint: COLORS.cyan },
                ].map((item) => (
                  <View key={item.label} style={styles.latestMetricItem}>
                    <Text style={[styles.latestMetricValue, { color: item.tint }]}>{item.value}</Text>
                    <Text style={styles.latestMetricLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          </Animated.View>
        ) : null}

        <Animated.View style={fadeInStyle(3)}>
          <SectionTitle eyebrow="TRACKERS" title="Daily skin drivers" />
          <GlassCard>
            {progressData.map((item) => (
              <View key={item.label} style={styles.progressRowWrap}>
                <View style={styles.progressHeaderLine}>
                  <View style={styles.progressLabelLeft}>
                    {item.icon}
                    <Text style={styles.progressLabel}>{item.label}</Text>
                  </View>
                  <Text style={styles.progressPercent}>{item.value}%</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${item.value}%`, backgroundColor: item.color }]} />
                </View>
              </View>
            ))}
            <View style={styles.quickActionsLine}>
              <TouchableOpacity style={styles.quickAdd} onPress={addWater}><Text style={styles.quickAddText}>+250ml water</Text></TouchableOpacity>
              <TouchableOpacity style={styles.quickAdd} onPress={addSleep}><Text style={styles.quickAddText}>+0.5h sleep</Text></TouchableOpacity>
              <TouchableOpacity style={styles.quickAdd} onPress={addSpf}><Text style={styles.quickAddText}>+1 SPF</Text></TouchableOpacity>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View style={fadeInStyle(4)}>
          <SectionTitle eyebrow="ROUTINE" title="Today's personalized protocol" />
          {routineSteps.map((step, index) => (
            <Animated.View key={step.id} style={fadeInStyle(5 + index)}>
              <GlassCard style={styles.routineCard}>
                <View style={styles.routineLeft}>{step.icon}</View>
                <View style={{ flex: 1 }}>
                  <View style={styles.routineHeaderLine}>
                    <Text style={styles.routineTitle}>{step.title}</Text>
                    <PillBadge label={step.time} bg={COLORS.bg} color={COLORS.muted} />
                  </View>
                  <Text style={styles.routineDesc}>{step.desc}</Text>
                </View>
              </GlassCard>
            </Animated.View>
          ))}
        </Animated.View>

        <Animated.View style={fadeInStyle(10)}>
          <SectionTitle eyebrow="WELLNESS" title="Food, water, sleep, supplements" />
          <GlassCard>
            <View style={styles.wellnessGrid}>
              <View style={styles.wellnessTile}><Apple color={COLORS.emerald} size={18} /><Text style={styles.wellnessTitle}>Foods</Text><Text style={styles.wellnessText}>{wellnessPlan.foods.join(', ')}</Text></View>
              <View style={styles.wellnessTile}><Droplets color={COLORS.electricBlue} size={18} /><Text style={styles.wellnessTitle}>Water</Text><Text style={styles.wellnessText}>{wellnessPlan.water}</Text></View>
              <View style={styles.wellnessTile}><Moon color={COLORS.violet} size={18} /><Text style={styles.wellnessTitle}>Sleep</Text><Text style={styles.wellnessText}>{wellnessPlan.sleep}</Text></View>
              <View style={styles.wellnessTile}><Pill color={COLORS.gold} size={18} /><Text style={styles.wellnessTitle}>Supplements</Text><Text style={styles.wellnessText}>{wellnessPlan.supplements.join(', ')}</Text></View>
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View style={fadeInStyle(11)}>
          <SectionTitle eyebrow="RECOMMENDED" title="Products matched to your scan" action="See all" onPress={() => setTab('products')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 6 }}>
            {recommendedProducts.map((product, index) => (
              <Animated.View key={product.id} style={fadeInStyle(12 + index)}>
                <TouchableOpacity activeOpacity={0.95} style={[styles.productRailCard, { borderColor: product.accent }]} onPress={() => setTab('products')}>
                  <Image source={{ uri: product.img }} style={styles.productRailImage} />
                  <View style={styles.productRailBody}>
                    <PillBadge label={product.category} bg={COLORS.bg} color={product.accent} />
                    <Text style={styles.productRailName}>{product.name}</Text>
                    <Text style={styles.productRailDesc}>{product.description}</Text>
                    <View style={styles.productRailFooter}>
                      <Text style={styles.productRailPrice}>${product.price}</Text>
                      <TouchableOpacity style={[styles.miniAddBtn, { backgroundColor: product.accent }]} onPress={() => addToCart(product)}>
                        <Plus color={COLORS.black} size={18} strokeWidth={3} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>
      </Animated.ScrollView>
    );
  }

  function ShopScreen() {
    const categories = ['All', 'Cleanser', 'Treatment', 'Moisturizer', 'Sunscreen', 'Night Repair'];
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.shopHeaderRow}>
          <View>
            <Text style={styles.eyebrow}>SKIN STORE</Text>
            <Text style={styles.shopBigTitle}>Curated care {'\n'}for your face map</Text>
          </View>
          <View style={styles.cartBubbleWrap}>
            <ShoppingBag color={COLORS.lime} size={22} />
            <View style={styles.cartCount}><Text style={styles.cartCountText}>{cart.length}</Text></View>
          </View>
        </View>

        <GlassCard style={styles.searchCard}>
          <View style={styles.searchInner}>
            <Search color={COLORS.muted2} size={18} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search product, concern, category"
              placeholderTextColor={COLORS.muted2}
              style={styles.searchInput}
            />
            <Filter color={COLORS.lime} size={18} />
          </View>
        </GlassCard>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ marginBottom: 18 }}>
          {categories.map((cat) => (
            <TouchableOpacity key={cat} onPress={() => setFilter(cat)} style={[styles.filterChip, filter === cat && styles.filterChipActive]}>
              <Text style={[styles.filterChipText, filter === cat && { color: COLORS.black }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filteredProducts.map((item) => {
          const liked = favorites.includes(item.id);
          return (
            <GlassCard key={item.id} style={styles.shopCard}>
              <Image source={{ uri: item.img }} style={styles.shopImage} />
              <View style={styles.shopBody}>
                <View style={styles.shopTopMeta}>
                  <PillBadge label={item.category} bg={COLORS.bg} color={item.accent} />
                  <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
                    <Text style={[styles.likeText, liked && { color: COLORS.pink }]}>{liked ? '♥ saved' : '♡ save'}</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.shopName}>{item.name}</Text>
                <Text style={styles.shopDesc}>{item.description}</Text>
                <View style={styles.tagRow}>
                  {item.tags.map((tag) => (
                    <PillBadge key={tag} label={tag} bg={COLORS.card2} color={COLORS.muted} />
                  ))}
                </View>
                <View style={styles.shopBottomLine}>
                  <Text style={styles.shopPrice}>${item.price}</Text>
                  <CTAButton title="Add" icon={Plus} onPress={() => addToCart(item)} small />
                </View>
              </View>
            </GlassCard>
          );
        })}
      </ScrollView>
    );
  }

  function ChatScreen() {
    if (!activeDoctor) {
      return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <SectionTitle eyebrow="CONSULT" title="Pick your skin expert" />
          {doctors.map((dr) => (
            <TouchableOpacity key={dr.id} activeOpacity={0.94} onPress={() => setActiveDoctor(dr)}>
              <GlassCard style={styles.doctorCard}>
                <Image source={{ uri: dr.img }} style={styles.doctorImage} />
                <View style={{ flex: 1 }}>
                  <View style={styles.doctorTopLine}>
                    <Text style={styles.doctorName}>{dr.name}</Text>
                    <View style={styles.ratingWrap}>
                      <Star size={12} color={COLORS.lime} fill={COLORS.lime} />
                      <Text style={styles.ratingLabel}>{dr.rating}</Text>
                    </View>
                  </View>
                  <Text style={styles.doctorSpec}>{dr.spec}</Text>
                  <Text style={styles.doctorBio}>{dr.bio}</Text>
                  <View style={styles.doctorBadgeLine}>
                    <PillBadge label={dr.online ? 'Online now' : 'Replies soon'} bg={COLORS.bg} color={dr.online ? COLORS.success : COLORS.muted} />
                    <PillBadge label='Skin scan aware' bg={COLORS.bg} color={COLORS.blue} />
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </ScrollView>
      );
    }

    return (
      <View style={{ flex: 1 }}>
        <View style={styles.chatHead}>
          <TouchableOpacity onPress={() => setActiveDoctor(null)}>
            <Text style={styles.backText}>BACK</Text>
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.chatName}>{activeDoctor.name.toUpperCase()}</Text>
            <Text style={styles.chatSubtitle}>{activeDoctor.spec}</Text>
          </View>
          <View style={{ width: 42 }} />
        </View>

        <FlatList
          data={chat}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 10 }}
          renderItem={({ item }) => (
            <View style={[styles.msgBubble, item.from === 'user' ? styles.userBubble : styles.doctorBubble]}>
              <Text style={[styles.msgText, { color: item.from === 'user' ? COLORS.black : COLORS.text }]}>{item.text}</Text>
            </View>
          )}
        />

        <View style={styles.chatQuickRow}>
          {['What should I eat?', 'How much SPF?', 'Best for dark spots?'].map((q) => (
            <TouchableOpacity key={q} style={styles.chatQuickPill} onPress={() => setMessage(q)}>
              <Text style={styles.chatQuickPillText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.chatInputBar}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Ask about food, water, sleep, SPF, routine..."
            placeholderTextColor={COLORS.muted2}
            style={styles.chatInput}
          />
          <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
            <Send color={COLORS.black} size={18} strokeWidth={3} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function ProfileScreen() {
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileTop}>
          <View style={styles.avatarRing}>
            <Image source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }} style={styles.avatar} />
          </View>
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileMail}>{profile.email}</Text>
          <View style={styles.profileBadgeLine}>
            <PillBadge label={profile.skinType} bg={COLORS.card2} color={COLORS.lime} />
            <PillBadge label={profile.primaryConcern} bg={COLORS.card2} color={COLORS.pink} />
          </View>
        </View>

        <View style={styles.profileStatsGrid}>
          <GlassCard style={styles.profileStatCard}><Text style={styles.profileStatValue}>{streak}</Text><Text style={styles.profileStatLabel}>Day streak</Text></GlassCard>
          <GlassCard style={styles.profileStatCard}><Text style={styles.profileStatValue}>{scanHistory.length}</Text><Text style={styles.profileStatLabel}>Scans saved</Text></GlassCard>
          <GlassCard style={styles.profileStatCard}><Text style={styles.profileStatValue}>{favorites.length}</Text><Text style={styles.profileStatLabel}>Saved products</Text></GlassCard>
        </View>

        <SectionTitle eyebrow="PROFILE" title="Your skin identity" />
        <GlassCard style={styles.fieldCard}>
          <Text style={styles.fieldLabel}>FULL NAME</Text>
          <TextInput value={profile.name} onChangeText={(v) => updateProfile('name', v)} style={styles.fieldInput} placeholderTextColor={COLORS.muted2} />
        </GlassCard>
        <GlassCard style={styles.fieldCard}>
          <Text style={styles.fieldLabel}>LOCATION</Text>
          <TextInput value={profile.location} onChangeText={(v) => updateProfile('location', v)} style={styles.fieldInput} placeholderTextColor={COLORS.muted2} />
        </GlassCard>
        <GlassCard style={styles.fieldCard}>
          <Text style={styles.fieldLabel}>SKIN TYPE</Text>
          <TextInput value={profile.skinType} onChangeText={(v) => updateProfile('skinType', v)} style={styles.fieldInput} placeholderTextColor={COLORS.muted2} />
        </GlassCard>
        <GlassCard style={styles.fieldCard}>
          <Text style={styles.fieldLabel}>PRIMARY CONCERN</Text>
          <TextInput value={profile.primaryConcern} onChangeText={(v) => updateProfile('primaryConcern', v)} style={styles.fieldInput} placeholderTextColor={COLORS.muted2} />
        </GlassCard>

        <SectionTitle eyebrow="GOALS" title="Target settings" />
        <View style={styles.goalGrid}>
          <GlassCard style={styles.goalBox}><Text style={styles.goalLabel}>Water</Text><Text style={styles.goalValue}>{hydrationGoal.toFixed(1)}L</Text><TouchableOpacity onPress={() => setHydrationGoal((p) => Math.min(5, Number((p + 0.5).toFixed(1))))}><Text style={styles.goalAction}>increase</Text></TouchableOpacity></GlassCard>
          <GlassCard style={styles.goalBox}><Text style={styles.goalLabel}>Sleep</Text><Text style={styles.goalValue}>{profile.sleepGoal}h</Text><TouchableOpacity onPress={() => updateProfile('sleepGoal', String(Math.min(10, Number(profile.sleepGoal) + 1)))}><Text style={styles.goalAction}>increase</Text></TouchableOpacity></GlassCard>
          <GlassCard style={styles.goalBox}><Text style={styles.goalLabel}>SPF</Text><Text style={styles.goalValue}>{profile.spfGoal}x</Text><TouchableOpacity onPress={() => updateProfile('spfGoal', String(Math.min(5, Number(profile.spfGoal) + 1)))}><Text style={styles.goalAction}>increase</Text></TouchableOpacity></GlassCard>
        </View>

        <SectionTitle eyebrow="SCAN HISTORY" title="Recent face reads" />
        {scanHistory.length === 0 ? (
          <GlassCard>
            <Text style={styles.emptyText}>No scans yet. Start your first face scan to unlock recommendations.</Text>
          </GlassCard>
        ) : (
          scanHistory.map((item, index) => (
            <GlassCard key={`${item.scannedAt}-${index}`} style={styles.historyCard}>
              <View style={styles.historyTopLine}>
                <Text style={styles.historyTitle}>{item.dominantConcern}</Text>
                <Text style={styles.historyDate}>{item.scannedAt}</Text>
              </View>
              <Text style={styles.historyMeta}>Hydration {item.hydration}% · Glow {item.glowScore}/100 · Pigment {item.pigmentation}%</Text>
            </GlassCard>
          ))
        )}

        <TouchableOpacity style={styles.logoutBtn}>
          <Text style={styles.logoutBtnText}>LOG OUT</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.bgGlowA} />
      <View style={styles.bgGlowB} />

      <View style={{ flex: 1 }}>
        {tab === 'home' && <HomeScreen />}
        {tab === 'products' && <ShopScreen />}
        {tab === 'chat' && <ChatScreen />}
        {tab === 'profile' && <ProfileScreen />}
      </View>

      {cameraActive && (
        <View style={StyleSheet.absoluteFillObject}>
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFillObject} facing="front">
            <SafeAreaView style={styles.camSafe}>
              <View style={styles.camTopLine}>
                <TouchableOpacity style={styles.camCloseBtn} onPress={() => setCameraActive(false)}>
                  <X color={COLORS.text} size={18} />
                </TouchableOpacity>
                <PillBadge
                  label={
                    captureCountdown > 0
                      ? `SCANNING ${captureCountdown}s`
                      : 'ALIGN FACE WITH FRAME'
                  }
                  bg={'rgba(10,6,20,0.7)'}
                  color={COLORS.lime}
                />
              </View>

              <View style={styles.faceFrameWrap}>
                <View style={styles.faceFrame}>
                  <View style={[styles.corner, styles.leftTop]} />
                  <View style={[styles.corner, styles.rightTop]} />
                  <View style={[styles.corner, styles.leftBottom]} />
                  <View style={[styles.corner, styles.rightBottom]} />
                </View>
                <Text style={styles.frameHelp}>Keep face centered · remove harsh shadows · look straight</Text>
              </View>

              <View style={styles.camBottomLine}>
                <TouchableOpacity
                  style={styles.captureRing}
                  onPress={handleCapturePress}
                  disabled={captureCountdown > 0}
                >
                  <View style={styles.captureCore} />
                </TouchableOpacity>
              </View>
              {captureCountdown > 0 && (
                <View style={styles.countdownOverlay} pointerEvents="none">
                  <Text style={styles.countdownText}>{captureCountdown}</Text>
                  <Text style={styles.countdownHelp}>Hold still while scanning...</Text>
                </View>
              )}
            </SafeAreaView>
          </CameraView>
        </View>
      )}

      {scanning && (
        <View style={styles.scanOverlay}>
          <View style={styles.scanOverlayCard}>
            <ActivityIndicator size="large" color={COLORS.lime} />
            <Text style={styles.scanningTitle}>ANALYZING FACE MAP...</Text>
            <Text style={styles.scanningSub}>Reading hydration, pigmentation, texture and barrier signals.</Text>
            <View style={styles.fakeProgressTrack}>
              <View style={styles.fakeProgressFill} />
            </View>
          </View>
        </View>
      )}

      <View style={styles.bottomTabBar}>
        {[
          { key: 'home', icon: Camera },
          { key: 'products', icon: ShoppingBag },
          { key: 'chat', icon: MessageSquare },
          { key: 'profile', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <TouchableOpacity key={item.key} style={styles.tabItem} onPress={() => setTab(item.key)}>
              <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
                <Icon color={active ? COLORS.black : COLORS.muted2} size={20} strokeWidth={2.4} />
              </View>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.key}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  bgGlowA: {
    position: 'absolute',
    top: -70,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: 'rgba(255,94,207,0.18)',
  },
  bgGlowB: {
    position: 'absolute',
    bottom: 120,
    left: -50,
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: 'rgba(255,217,106,0.12)',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 20 : 10,
    paddingBottom: 120,
  },
  parallaxHeader: {
    minHeight: height * 0.46,
    overflow: 'hidden',
    marginBottom: 10,
  },
  eyebrow: {
    color: COLORS.muted2,
    fontSize: 11,
    letterSpacing: 2.2,
    fontWeight: '800',
    marginBottom: 8,
  },
  heroWrap: {
    marginTop: 16,
    marginBottom: 18,
  },
  welcomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
    maxWidth: width * 0.72,
  },
  heroSub: {
    marginTop: 14,
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    maxWidth: width * 0.88,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    flexWrap: 'wrap',
  },
  heroOrb: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: COLORS.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    shadowColor: COLORS.lime,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  pillBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: 'rgba(21,17,36,0.92)',
    borderRadius: 28,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.stroke,
  },
  mainScanCard: {
    padding: 20,
    backgroundColor: '#171128',
  },
  scanTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statusTiny: {
    color: COLORS.muted2,
    fontSize: 11,
    fontWeight: '700',
  },
  mainScanTitle: {
    color: COLORS.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '900',
    marginBottom: 8,
  },
  mainScanSub: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },
  scanActionsRow: {
    gap: 10,
  },
  cta: {
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaPrimary: {
    backgroundColor: COLORS.lime,
  },
  ctaSecondary: {
    backgroundColor: COLORS.card2,
    borderWidth: 1,
    borderColor: COLORS.stroke,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  metricCard: {
    flex: 1,
    borderRadius: 24,
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: 'flex-start',
  },
  metricValue: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  metricLabel: {
    color: COLORS.muted2,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionHeader: {
    marginTop: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
  },
  sectionAction: {
    color: COLORS.lime,
    fontSize: 12,
    fontWeight: '800',
  },
  latestResultCard: {
    backgroundColor: '#18112A',
  },
  sectionHeaderCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 12,
  },
  cardHeadline: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '900',
  },
  cardPara: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  latestMetricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  latestMetricItem: {
    width: (width - 70) / 2,
    backgroundColor: COLORS.bg,
    padding: 14,
    borderRadius: 18,
  },
  latestMetricValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  latestMetricLabel: {
    color: COLORS.muted2,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
  progressRowWrap: {
    marginBottom: 16,
  },
  progressHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  progressPercent: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.bg,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  quickActionsLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },
  quickAdd: {
    backgroundColor: COLORS.bg,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  quickAddText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  routineCard: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  routineLeft: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routineHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  routineTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
  },
  routineDesc: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  wellnessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  wellnessTile: {
    width: (width - 70) / 2,
    backgroundColor: COLORS.bg,
    borderRadius: 18,
    padding: 14,
    minHeight: 122,
  },
  wellnessTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 6,
  },
  wellnessText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  productRailCard: {
    width: width * 0.72,
    marginRight: 14,
    backgroundColor: COLORS.card,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
  },
  productRailImage: {
    width: '100%',
    height: 180,
  },
  productRailBody: {
    padding: 14,
  },
  productRailName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 10,
  },
  productRailDesc: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  productRailFooter: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productRailPrice: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '900',
  },
  miniAddBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopHeaderRow: {
    marginTop: 10,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  shopBigTitle: {
    color: COLORS.text,
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '900',
  },
  cartBubbleWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.stroke,
  },
  cartCount: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.lime,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  cartCountText: {
    color: COLORS.black,
    fontSize: 11,
    fontWeight: '900',
  },
  searchCard: {
    padding: 14,
  },
  searchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  filterChip: {
    marginRight: 10,
    backgroundColor: COLORS.card2,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  filterChipActive: {
    backgroundColor: COLORS.lime,
  },
  filterChipText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  shopCard: {
    overflow: 'hidden',
    padding: 0,
  },
  shopImage: {
    width: '100%',
    height: 210,
  },
  shopBody: {
    padding: 16,
  },
  shopTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  likeText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  shopName: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '900',
  },
  shopDesc: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 12,
  },
  shopBottomLine: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shopPrice: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '900',
  },
  doctorCard: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  doctorImage: {
    width: 74,
    height: 74,
    borderRadius: 22,
  },
  doctorTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 10,
  },
  doctorName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
    flex: 1,
  },
  ratingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingLabel: {
    color: COLORS.lime,
    fontSize: 11,
    fontWeight: '900',
  },
  doctorSpec: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  doctorBio: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  doctorBadgeLine: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chatHead: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.stroke,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backText: {
    color: COLORS.lime,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  chatName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  chatSubtitle: {
    color: COLORS.muted2,
    fontSize: 11,
    marginTop: 4,
  },
  msgBubble: {
    maxWidth: '82%',
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
  },
  doctorBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 6,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.lime,
    borderTopRightRadius: 6,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  chatQuickRow: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  chatQuickPill: {
    backgroundColor: COLORS.card2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  chatQuickPillText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  chatInputBar: {
    margin: 16,
    marginTop: 0,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chatInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileTop: {
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 18,
  },
  avatarRing: {
    width: 104,
    height: 104,
    borderRadius: 999,
    backgroundColor: COLORS.lime,
    padding: 4,
    marginBottom: 14,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
  profileName: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '900',
  },
  profileMail: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 12,
  },
  profileBadgeLine: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  profileStatsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  profileStatCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  profileStatValue: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '900',
  },
  profileStatLabel: {
    color: COLORS.muted2,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  fieldCard: {
    paddingVertical: 14,
  },
  fieldLabel: {
    color: COLORS.muted2,
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '900',
    marginBottom: 8,
  },
  fieldInput: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  goalGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  goalBox: {
    flex: 1,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  goalLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  goalValue: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '900',
  },
  goalAction: {
    color: COLORS.lime,
    fontSize: 12,
    fontWeight: '900',
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  historyCard: {
    paddingVertical: 14,
  },
  historyTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  historyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
    flex: 1,
  },
  historyDate: {
    color: COLORS.muted2,
    fontSize: 11,
    fontWeight: '700',
  },
  historyMeta: {
    color: COLORS.muted,
    fontSize: 12,
  },
  logoutBtn: {
    marginTop: 24,
    marginBottom: 30,
    backgroundColor: '#25131E',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A2231',
  },
  logoutBtnText: {
    color: COLORS.red,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
  camSafe: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  camTopLine: {
    paddingHorizontal: 20,
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  camCloseBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(15,10,60,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceFrameWrap: {
    alignItems: 'center',
  },
  faceFrame: {
    width: width * 0.72,
    height: height * 0.48,
    borderRadius: 30,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 54,
    height: 54,
    borderColor: COLORS.lime,
  },
  leftTop: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 24,
  },
  rightTop: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 24,
  },
  leftBottom: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 24,
  },
  rightBottom: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 24,
  },
  frameHelp: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
    backgroundColor: 'rgba(15,10,60,0.55)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    marginTop: 18,
    overflow: 'hidden',
  },
  camBottomLine: {
    alignItems: 'center',
    paddingBottom: 42,
  },
  captureRing: {
    width: 90,
    height: 90,
    borderRadius: 999,
    borderWidth: 5,
    borderColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  captureCore: {
    width: 66,
    height: 66,
    borderRadius: 999,
    backgroundColor: COLORS.text,
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,8,45,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  scanOverlayCard: {
    width: width * 0.82,
    backgroundColor: COLORS.card,
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.stroke,
    alignItems: 'center',
  },
  scanningTitle: {
    color: COLORS.lime,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 18,
    marginBottom: 8,
  },
  scanningSub: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 72,
    color: COLORS.lime,
    fontWeight: '700',
  },
  countdownHelp: {
    marginTop: 8,
    fontSize: 16,
    color: COLORS.text,
  },
  fakeProgressTrack: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: COLORS.bg,
    overflow: 'hidden',
  },
  fakeProgressFill: {
    width: '72%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.lime,
  },
  bottomTabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    backgroundColor: 'rgba(10,8,45,0.98)',
    borderWidth: 1,
    borderColor: COLORS.stroke,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tabIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.lime,
  },
  tabText: {
    color: COLORS.muted2,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  tabTextActive: {
    color: COLORS.text,
  },
  parallaxBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.bg,
  },
  floatingOrb1: {
    position: 'absolute',
    top: 50,
    left: 50,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,94,207,0.25)',
  },
  floatingOrb2: {
    position: 'absolute',
    top: 150,
    right: 30,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,217,106,0.27)',
  },
  floatingOrb3: {
    position: 'absolute',
    bottom: 100,
    left: 100,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(111,179,255,0.18)',
  },
});
