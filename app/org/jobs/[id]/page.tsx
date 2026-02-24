import OrgJobDetailClient from './OrgJobDetailClient';

export function generateStaticParams() {
  return [{ id: 'org-job-1' }, { id: 'org-job-2' }, { id: 'org-job-3' }];
}

export default function OrgJobDetailPage({ params }: { params: { id: string } }) {
  return <OrgJobDetailClient />;
}
