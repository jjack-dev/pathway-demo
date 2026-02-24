import TrainingDetailClient from './TrainingDetailClient';

export function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }, { id: '3' }];
}

export default function TrainingDetailPage() {
  return <TrainingDetailClient />;
}
