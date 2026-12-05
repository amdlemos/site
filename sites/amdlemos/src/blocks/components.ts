import type { BlockComponents } from '@amdlemos/blocos/blocks';
import Hero from '../components/Hero';
import ServiceOverview from '../components/ServiceOverview';
import Services from '../components/Services';
import Benefits from '../components/Benefits';
import CymhCase from '../components/CymhCase';
import Process from '../components/Process';
import About from '../components/About';
import AsciiDivider from '@amdlemos/blocos/ascii/AsciiDivider';
import Faq from '../components/Faq';
import Contact from '../components/Contact';
import type { schemas } from './schemas';

/** Componente de cada tipo de bloco; o tipo confere que as props de cada schema servem ao componente. */
export const components: BlockComponents<typeof schemas> = {
  hero: Hero,
  'service-overview': ServiceOverview,
  services: Services,
  benefits: Benefits,
  'cymh-case': CymhCase,
  process: Process,
  about: About,
  'ascii-divider': AsciiDivider,
  faq: Faq,
  contact: Contact,
};
