
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Layers3 } from "lucide-react";

function VisualFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-primary/20 bg-primary/10 text-primary-light">
        <Layers3 size={44} strokeWidth={1.5} />
      </div>
    </div>
  );
}

const DashboardScene = dynamic(
  () =>
    import(
      "@/components/three/dashboard-scene"
    ).then((module) => module.DashboardScene),
  {
    ssr: false,
    loading: () => <VisualFallback />,
  }
);

export function DashboardVisual() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 1024px)"
    );

    function update() {
      setEnabled(media.matches);
    }

    update();

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative hidden h-[280px] w-full select-none lg:block"
    >
      <div className="absolute inset-10 rounded-full bg-primary/15 blur-[70px]" />

      <div className="relative h-full w-full">
        {enabled ? (
          <DashboardScene />
        ) : (
          <VisualFallback />
        )}
      </div>
    </div>
  );
}
