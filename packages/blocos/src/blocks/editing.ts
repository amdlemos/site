import { createContext, useContext } from 'react';

/** O que um bloco recebe do editor de blocos: as props como estão no JSON. */
export interface BlockEditingState {
  props: Record<string, unknown>;
}

export const BlockEditing = createContext<BlockEditingState | null>(null);

/**
 * No editor de blocos, devolve as props do bloco como estão no JSON; fora dele, null. Na prévia, um
 * campo editável na própria página chega ao componente como elemento, não como texto: quem precisa
 * do texto (como a janela de código da Abertura) o lê daqui.
 */
export const useBlockEditing = () => useContext(BlockEditing);
