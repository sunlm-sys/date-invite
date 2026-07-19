import { AnimatePresence } from "framer-motion";
import { useDateStore, STEPS } from "@/store/dateStore";
import { useAuthStore } from "@/store/authStore";
import ProgressHeader from "@/components/ProgressHeader";
import CoverPage from "@/pages/CoverPage";
import IntroPage from "@/pages/IntroPage";
import AcceptPage from "@/pages/AcceptPage";
import TimePage from "@/pages/TimePage";
import FoodPage from "@/pages/FoodPage";
import FoodOtherPage from "@/pages/FoodOtherPage";
import LocationPage from "@/pages/LocationPage";
import LocationOtherPage from "@/pages/LocationOtherPage";
import DetailsPage from "@/pages/DetailsPage";
import AuthPage from "@/pages/AuthPage";

const pages: Record<number, () => JSX.Element> = {
  [STEPS.COVER]: () => <CoverPage />,
  [STEPS.INTRO]: () => <IntroPage />,
  [STEPS.ACCEPT]: () => <AcceptPage />,
  [STEPS.TIME]: () => <TimePage />,
  [STEPS.FOOD]: () => <FoodPage />,
  [STEPS.FOOD_OTHER]: () => <FoodOtherPage />,
  [STEPS.LOCATION]: () => <LocationPage />,
  [STEPS.LOCATION_OTHER]: () => <LocationOtherPage />,
  [STEPS.DETAILS]: () => <DetailsPage />,
};

export default function App() {
  const currentStep = useDateStore((s) => s.currentStep);
  const isAuthed = useAuthStore((s) => s.isAuthed);

  // 未登录显示登录/注册页
  if (!isAuthed) {
    return (
      <div className="relative min-h-screen w-full no-select">
        <div className="top-glow" />
        <div className="middle-glow" />
        <div className="decor-heart h1">💗</div>
        <div className="decor-heart h2">💕</div>
        <div className="decor-heart h3">💖</div>
        <div className="decor-heart h4">💘</div>
        <div className="decor-heart h5">💝</div>
        <div className="decor-heart h6">💞</div>
        <div className="decor-star s1">✨</div>
        <div className="decor-star s2">⭐</div>
        <div className="decor-star s3">🌟</div>
        <div className="decor-star s4">✨</div>
        <div className="decor-star s5">💫</div>
        <div className="decor-star s6">⭐</div>
        <div className="decor-petal p1">🌸</div>
        <div className="decor-petal p2">🌺</div>
        <div className="decor-petal p3">🌸</div>
        <div className="decor-petal p4">🌷</div>
        <div className="decor-petal p5">🌸</div>
        <div className="decor-petal p6">🌺</div>
        <div className="decor-firefly f1"></div>
        <div className="decor-firefly f2"></div>
        <div className="decor-firefly f3"></div>
        <div className="decor-firefly f4"></div>
        <AnimatePresence mode="wait">
          <AuthPage key="auth" />
        </AnimatePresence>
      </div>
    );
  }

  const CurrentPage = pages[currentStep] ?? pages[STEPS.COVER];

  return (
    <div className="relative min-h-screen w-full no-select">
      <div className="top-glow" />
      <div className="middle-glow" />
      <div className="decor-heart h1">💗</div>
      <div className="decor-heart h2">💕</div>
      <div className="decor-heart h3">💖</div>
      <div className="decor-heart h4">💘</div>
      <div className="decor-heart h5">💝</div>
      <div className="decor-heart h6">💞</div>
      <div className="decor-star s1">✨</div>
      <div className="decor-star s2">⭐</div>
      <div className="decor-star s3">🌟</div>
      <div className="decor-star s4">✨</div>
      <div className="decor-star s5">💫</div>
      <div className="decor-star s6">⭐</div>
      <div className="decor-petal p1">🌸</div>
      <div className="decor-petal p2">🌺</div>
      <div className="decor-petal p3">🌸</div>
      <div className="decor-petal p4">🌷</div>
      <div className="decor-petal p5">🌸</div>
      <div className="decor-petal p6">🌺</div>
      <div className="decor-firefly f1"></div>
      <div className="decor-firefly f2"></div>
      <div className="decor-firefly f3"></div>
      <div className="decor-firefly f4"></div>
      <ProgressHeader />
      <main className="relative">
        <AnimatePresence mode="wait">
          <CurrentPage key={currentStep} />
        </AnimatePresence>
      </main>
    </div>
  );
}
