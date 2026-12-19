import { createFileRoute, redirect } from '@tanstack/react-router';

// Quadras is the only section with content. The entrance moves to Início when it has some.
export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({ to: '/quadras', replace: true });
  },
});
