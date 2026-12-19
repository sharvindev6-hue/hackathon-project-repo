/**
 * WidgetRenderer — the one widget dispatch used by Lesson's "Explore it"
 * and QuestionVisual's embedded widget. Component-only exports
 * (fast-refresh friendly); the components + Math Lab gallery live in
 * ./registry.ts, the load-failure boundary in ./WidgetErrorBoundary.tsx.
 */
import { Suspense } from "react";
import type { WidgetKey } from "../../lib/widget-map";
import { WIDGET_COMPONENTS } from "./registry";
import { WidgetErrorBoundary } from "./WidgetErrorBoundary";

export interface WidgetRendererProps {
  widgetKey: WidgetKey;
  topicId: string;
  onComplete: (success: boolean) => void;
}

/** Shared lazy-loading fallback for every Suspense boundary around widgets. */
export function WidgetLoadingFallback({ label }: { label: string }) {
  return (
    <div className="small" style={{ padding: 16 }} role="status">
      {label}
    </div>
  );
}

export function WidgetRenderer({ widgetKey, topicId, onComplete }: WidgetRendererProps) {
  const Component = WIDGET_COMPONENTS[widgetKey];
  // The registry types widget props with onComplete: () => void (see
  // registry.ts for the full contract). This dispatch holds the real
  // (success: boolean) => void callback, which is NOT assignable to
  // () => void statically — hence the cast. It is runtime-sound:
  // interactive widgets invoke it with the boolean it expects, static
  // diagrams invoke it with no argument.
  const adapted = onComplete as unknown as () => void;
  return (
    <WidgetErrorBoundary>
      <Suspense fallback={<WidgetLoadingFallback label="Loading the visual…" />}>
        <Component onComplete={adapted} topicId={topicId} />
      </Suspense>
    </WidgetErrorBoundary>
  );
}
