import ChatClient from './ChatClient';

// Conversations are user-specific and auth-gated, so we can't enumerate at build time.
// Provide a placeholder so the dynamic route template is generated for static export.
// The client component reads the real conversation ID from the URL at runtime.
export function generateStaticParams() {
  return [{ id: 'placeholder' }];
}

export default function ChatPage() {
  return <ChatClient />;
}
