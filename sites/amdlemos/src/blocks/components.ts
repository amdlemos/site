import type { BlockComponents } from '@amdlemos/blocos/blocks';
import Hero from '../components/Hero.astro';
import ServiceOverview from '../components/ServiceOverview.astro';
import Services from '../components/Services.astro';
import Benefits from '../components/Benefits.astro';
import CymhCase from '../components/CymhCase.astro';
import Process from '../components/Process.astro';
import About from '../components/About.astro';
import AsciiDivider from '@amdlemos/blocos/ascii/AsciiDivider.astro';
import Faq from '../components/Faq.astro';
import Contact from '../components/Contact.astro';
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
