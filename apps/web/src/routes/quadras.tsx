import { createFileRoute } from '@tanstack/react-router';
import { FloorHeader } from '../components/floor-header.tsx';
import { ScreenTitle } from '../components/screen-title.tsx';

export const Route = createFileRoute('/quadras')({ component: CourtsScreen });

function CourtsScreen() {
  return (
    <FloorHeader>
      <ScreenTitle>Quadras</ScreenTitle>
    </FloorHeader>
  );
}
