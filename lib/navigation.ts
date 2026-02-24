// lib/navigation.ts
// Navigation helpers for Next.js static export + Capacitor.
//
// IMPORTANT: We use Next.js client-side router (AppRouterInstance.push)
// instead of window.location.href because Capacitor's WKWebView with
// the capacitor:// scheme does NOT reliably handle window.location.href
// assignments for full-page navigation. The custom scheme handler fails
// to resolve the target HTML file, causing the current page to reload.
//
// Client-side router.push() works because it swaps the React component
// tree in-place without requiring the WKWebView to load a new HTML file.

import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

let _router: AppRouterInstance | null = null;

/** Called once from AuthGuard/layout to register the Next.js router instance */
export function setRouter(router: AppRouterInstance) {
  _router = router;
}

/** Navigate to a job detail page using client-side routing */
export function navigateToJob(jobId: string) {
  if (_router) {
    _router.push(`/job-detail/?id=${jobId}`);
  } else {
    // Fallback if router not yet registered
    window.location.href = `/job-detail/?id=${jobId}`;
  }
}

/** Navigate to a training detail page using client-side routing */
export function navigateToTraining(trainingId: string) {
  if (_router) {
    _router.push(`/training-detail/?id=${trainingId}`);
  } else {
    window.location.href = `/training-detail/?id=${trainingId}`;
  }
}

/** Navigate to a chat/conversation page using client-side routing */
export function navigateToChat(conversationId: string) {
  if (_router) {
    _router.push(`/chat/?id=${conversationId}`);
  } else {
    window.location.href = `/chat/?id=${conversationId}`;
  }
}
