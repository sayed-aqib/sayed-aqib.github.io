import { Suspense } from 'react';
import Shell from '@/components/Shell';
import Hero from '@/components/sections/Hero';
import Manifesto from '@/components/sections/Manifesto';
import Philosophy from '@/components/sections/Philosophy';
import Bio from '@/components/sections/Bio';
import NineTails from '@/components/sections/NineTails';
import Journey from '@/components/sections/Journey';
import Observe from '@/components/sections/Observe';
import Contact from '@/components/sections/Contact';

export const metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return <Shell>
    <main id="main">
      <Hero />
      {/* Hydrate the pinned sections together before ScrollTrigger wraps their stages. */}
      <Manifesto />
      <Philosophy />
      <Bio />
      <div id="work"><NineTails /></div>
      <div id="experience"><Journey /></div>
      <Observe />
      <Suspense fallback={null}><Contact /></Suspense>
    </main>
  </Shell>;
}
