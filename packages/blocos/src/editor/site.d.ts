/// <reference types="vite/client" />

/** Componentes e estilos do site, que a integração do editor entrega ao cliente. */
declare module 'virtual:@amdlemos/blocos/editor/site' {
  import type { FunctionComponent } from 'react';

  /** Componente React de cada tipo de bloco. */
  export const components: Record<string, FunctionComponent<any>>;
  /** Endereço de cada folha de estilo global do site, para a prévia. */
  export const styles: string[];
}
