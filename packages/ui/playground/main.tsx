import '@fontsource-variable/unbounded';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Badge, Button, Card, EmptyState, Skeleton, Spinner, VisuallyHidden } from '../src';
import './playground.css';

function Playground() {
  return (
    <main className="playground">
      <h1>@epimultiverse/ui</h1>

      <section className="playground__section">
        <h2 className="playground__title">Button</h2>
        <Button>Comenzar</Button>
        <Button variant="secondary">Elegir personaje</Button>
        <Button variant="ghost">Limpiar búsqueda</Button>
        <Button size="sm">Sólo</Button>
        <Button disabled>Bloqueado</Button>
        <Button variant="ghost" size="sm" aria-label="Cambiar personaje #1">
          ✎<VisuallyHidden>Cambiar personaje #1</VisuallyHidden>
        </Button>
      </section>

      <section className="playground__section">
        <h2 className="playground__title">Badge</h2>
        <Badge status="alive">Alive</Badge>
        <Badge status="dead">Dead</Badge>
        <Badge status="unknown">Unknown</Badge>
        <Badge>Human</Badge>
      </section>

      <section className="playground__section">
        <h2 className="playground__title">Card</h2>
        <div className="playground__window playground__section">
          <Card>Ink</Card>
          <Card tone="glass">Glass</Card>
          <Card tone="acid">Acid</Card>
        </div>
      </section>

      <section className="playground__section">
        <h2 className="playground__title">Skeleton · Spinner</h2>
        <Skeleton width={180} height={120} radius={16} />
        <Skeleton width={180} height={16} />
        <Spinner />
      </section>

      <section className="playground__section">
        <h2 className="playground__title">EmptyState</h2>
        <Card tone="glass">
          <EmptyState
            title="Nunca coincidieron"
            description="Estos personajes no comparten ningún episodio. Probá cambiar uno de los dos."
            action={<Button variant="secondary">Cambiar #1</Button>}
          />
        </Card>
      </section>
    </main>
  );
}

const root = document.getElementById('root');

if (root) {
  createRoot(root).render(
    <StrictMode>
      <Playground />
    </StrictMode>,
  );
}
