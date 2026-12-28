
"use client";

import dynamic from "next/dynamic";

const FlowScene = dynamic(
  () => import("./flow-scene"),
  {
    ssr: false,

    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </div>
    ),
  }
);

export function SceneWrapper() {
  return (
    <div className="relative h-[340px] w-full sm:h-[420px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 m-auto h-64 w-64 rounded-full bg-primary/15 blur-[90px]"
      />

      <FlowScene />
    </div>
  );
}
