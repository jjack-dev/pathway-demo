import JobApplicantsClient from './JobApplicantsClient';

export function generateStaticParams() {
  return [{ id: 'org-job-1' }, { id: 'org-job-2' }, { id: 'org-job-3' }];
}

export default function JobApplicantsPage({ params }: { params: { id: string } }) {
  return <JobApplicantsClient />;
}
