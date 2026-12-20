'use client';

// Botão "voltar" do site: volta pra página anterior quando ela é do próprio
// Riffnote. Se a pessoa chegou direto (link de fora, aba nova, recarregou),
// não há pra onde voltar dentro do site, então vai pro `fallback`.
//
// NavHistory (no layout) anota as páginas visitadas dentro do site.

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

// Pilha das páginas visitadas nesta aba, só dentro do site. Voltar (pelo
// botão ou pelo navegador) tira o topo; ir pra uma página nova empilha.
// Com uma página só na pilha, voltar sairia do site: aí vale o `fallback`.
const visited = [];

/** Fica no layout: anota cada troca de página feita dentro do site. */
export function NavHistory() {
  const pathname = usePathname();
  useEffect(() => {
    if (visited.at(-1) === pathname) return;
    if (visited.at(-2) === pathname) visited.pop();
    else visited.push(pathname);
  }, [pathname]);
  return null;
}

export default function BackLink({ fallback = '/', className, children, ...props }) {
  const router = useRouter();

  function handleClick(e) {
    // Ctrl/Cmd + clique abre o destino em outra aba, como um link normal.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (visited.length < 2) return;
    e.preventDefault();
    router.back();
  }

  return (
    <Link href={fallback} prefetch={false} className={className} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
