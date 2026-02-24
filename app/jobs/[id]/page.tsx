import JobDetailClient from './JobDetailClient';

// Static export requires all dynamic params to be enumerated.
// At build time, fetch published job IDs from the API.
// Falls back to empty array if the API is unavailable (dev mode handles dynamic routes).
export async function generateStaticParams() {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${API_BASE}/api/jobs?status=published`, { cache: 'no-store' });
    if (res.ok) {
      const jobs = await res.json();
      if (jobs.length > 0) return jobs.map((j: any) => ({ id: j.id }));
    }
  } catch {
    // API not available at build time — fall back to placeholder
  }
  return [{ id: 'placeholder' }];
}

export default function JobDetailPage() {
  return <JobDetailClient />;
}
