import { Component, Suspense, lazy, useEffect, useState } from "react";
import "@designcodeio/threeui/style.css";

const LazyPredictiveArcCanvas = lazy(() =>
  import("@designcodeio/threeui").then((mod) => ({
    default: mod.PredictiveArcCanvas,
  }))
);

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticArcFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#09090F]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_65%,rgba(139,92,246,0.28),transparent_60%),radial-gradient(circle_at_70%_35%,rgba(34,211,238,0.2),transparent_55%)]" />
      <svg
        viewBox="0 0 600 400"
        className="relative z-10 h-full w-full opacity-80"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <path
          d="M 40 320 Q 300 40 560 320"
          fill="none"
          stroke="url(#arcGrad)"
          strokeWidth="2.5"
          strokeDasharray="6 8"
        />
        <path
          d="M 80 340 Q 300 90 520 340"
          fill="none"
          stroke="url(#arcGrad)"
          strokeWidth="1.5"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}

export default function PredictiveArcScene({ className = "" }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasSupported, setCanvasSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handleChange);

    try {
      const testCanvas = document.createElement("canvas");
      const has2d = Boolean(testCanvas.getContext && testCanvas.getContext("2d"));
      setCanvasSupported(has2d);
    } catch {
      setCanvasSupported(false);
    }

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  if (reducedMotion || !canvasSupported) {
    return (
      <div className={`pointer-events-none select-none ${className}`}>
        <StaticArcFallback />
      </div>
    );
  }

  return (
    <div className={`pointer-events-none select-none ${className}`}>
      <CanvasErrorBoundary fallback={<StaticArcFallback />}>
        <Suspense fallback={<StaticArcFallback />}>
          <div className="shader-frame h-full w-full overflow-hidden">
            <LazyPredictiveArcCanvas
              mode="dark"
              speed={1.0}
              hue={255}
              saturation={1.0}
              brightness={1.0}
            />
          </div>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
