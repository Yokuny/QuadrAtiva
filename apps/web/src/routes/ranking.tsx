import { createFileRoute } from '@tanstack/react-router';
import { ComingSoonScreen } from '../components/coming-soon-screen.tsx';

export const Route = createFileRoute('/ranking')({ component: () => <ComingSoonScreen section="Ranking" /> });
