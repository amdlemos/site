import { execFile } from 'node:child_process';
import { dirname } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

/** De onde o site é publicado: a branch do remoto do git cujo deploy gera o site. */
export interface PublishTarget {
  remote: string;
  branch: string;
}

/** O commit enviado, ou o motivo de a página não ter ido para o site. */
export type PublishResult = { commit: string } | { reason: string };

/** A linha que explica a falha de um comando do git. */
function gitError(error: unknown) {
  const output = (error as { stderr?: string }).stderr?.trim() || (error instanceof Error ? error.message : String(error));
  const lines = output.split('\n').map((line) => line.trim()).filter(Boolean);
  return lines.find((line) => /^(fatal|error):/.test(line)) ?? lines.at(-1) ?? 'erro desconhecido';
}

/**
 * Publica no site uma página já gravada: faz o commit só do arquivo dela na branch do site e o envia ao
 * remoto, cujo deploy atualiza o site. Só publica com a branch atual igual à do site e à do remoto, para
 * nunca enviar outros commits nem precisar de merge; nos demais casos, devolve o motivo.
 */
export async function publishPage(file: string, message: string, { remote, branch }: PublishTarget): Promise<PublishResult> {
  const git = async (...args: string[]) => {
    const { stdout } = await run('git', args, {
      cwd: dirname(file),
      timeout: 60_000,
      // Sem terminal para pedir senha: se faltar credencial, o comando falha em vez de esperar.
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    });
    return stdout.trim();
  };
  try {
    const current = await git('rev-parse', '--abbrev-ref', 'HEAD');
    if (current !== branch) return { reason: `o site é publicado da branch ${branch}, e você está em ${current}.` };
    if (!(await git('status', '--porcelain', '--', file))) return { reason: 'a página não mudou desde o último commit.' };
    await git('fetch', '--quiet', remote, branch);
    const [ahead, behind] = (await git('rev-list', '--left-right', '--count', `HEAD...${remote}/${branch}`)).split(/\s+/).map(Number);
    if (behind > 0) return { reason: `o ${remote} tem commits que você ainda não tem. Rode git pull e publique de novo.` };
    if (ahead > 0) return { reason: `a ${branch} tem commits que ainda não foram enviados. Envie-os com git push e publique de novo.` };
    await git('add', '--', file);
    await git('commit', '--quiet', '-m', message, '--', file);
    const commit = await git('rev-parse', '--short', 'HEAD');
    try {
      await git('push', '--quiet', remote, branch);
    } catch (error) {
      return { reason: `o commit ${commit} foi feito, mas o envio falhou (${gitError(error)}). Rode git push.` };
    }
    return { commit };
  } catch (error) {
    return { reason: `o git falhou (${gitError(error)}).` };
  }
}
