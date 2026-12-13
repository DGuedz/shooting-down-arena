# AGENTS.md — Shooting Down Arena

Motor leve próprio em Three.js para o jogo de defesa no rooftop (Shooting Down Arena / BLVCK MINDZ).  
Este arquivo é a fonte canônica de instruções para agentes de código (Codex, Claude Code, Grok, Cursor, etc.).

## Visão do projeto
- **Objetivo**: Motor próprio leve (não Godot/Unity/Unreal) para a IA trabalhar com eficiência de tokens e controle total.
- **Stack**: Three.js (WebGL) + HTML/JS vanilla (single-file starter por enquanto). TypeScript modular planejado.
- **Gameplay**: Defesa solo no rooftop (sniper 1ª/3ª pessoa). Inimigos escaladores + snipers distantes. Cidade noturna Goiânia (concreto molhado, luzes carmim, skyline).
- **Prioridade**: Performance no navegador (mobile + desktop), draw calls baixos, culling espacial, instancing.

## Comandos e estrutura
- Arquivo principal: `index.html` (starter jogável).
- Abrir localmente: servir por HTTP (não file://).
- Futuro: modularizar em `/src/core`, `/src/player`, `/src/world`, `/src/enemies`, `/src/weapons`.

## Regras de arquitetura e performance (obrigatórias)
1. **Instancing e batching**: Sempre preferir `InstancedMesh` ou `BatchedMesh` para objetos repetidos (skyline, inimigos, props). Nunca criar dezenas de `Mesh` individuais.
2. **Culling espacial**:
   - Dividir skyline e props em **chunks** (4–8 zonas) para frustum culling nativo funcionar.
   - Sempre chamar `computeBoundingSphere()` / `computeBoundingBox()` após posicionar instâncias.
   - `BatchedMesh` tem `perObjectFrustumCulled = true` por padrão — usar para props mistos.
   - Para raycast de tiro: usar three-mesh-bvh ou InstancedMesh2 quando o número crescer.
3. **Mobile first**:
   - Pixel ratio: desktop ≤ 1.5, mobile ≤ 1.0–1.25.
   - Sombras: só 1 directional (lua), desligar no mobile.
   - Draw calls alvo: < 80 mobile, < 150 desktop.
4. **Iluminação e visual**:
   - Manter mood board: penumbra, concreto molhado (roughness baixo), luzes carmim (#c41e3a), skyline Goiânia.
   - PointLights carmim **sem** sombra.
5. **Código**:
   - Manter o starter como single-file enquanto for protótipo.
   - Evitar alocações dentro do loop de animação.
   - Sempre atualizar `instanceMatrix.needsUpdate` só quando necessário.
   - Comentários em português para decisões de gameplay/visual.

## Estratégia de culling (chunks + BVH)
- Skyline atual: dividido em 4 chunks (NW, NE, SW, SE) — cada um é um `InstancedMesh` independente.
- Isso permite que o frustum culling nativo descarte prédios fora da visão do jogador no rooftop.
- Próximo passo (quando modularizar): avaliar `@three.ez/instanced-mesh` (InstancedMesh2) para culling por instância + BVH.
- Props do rooftop: migrar para `BatchedMesh` quando houver geometrias diferentes.

## O que NÃO fazer
- Não voltar para Godot/Unity como motor principal.
- Não criar muitos materiais únicos (compartilhar materiais).
- Não ativar sombras em PointLights.
- Não aumentar pixel ratio acima dos limites sem profiling.
- Não adicionar post-processing pesado no starter.

## Definição de pronto (para mudanças)
- O jogo continua rodando no navegador sem travar.
- Draw calls e FPS melhoram ou se mantêm (verificar no painel de stats).
- Visual continua alinhado com as pranchas (carmim, molhado, skyline).
- Código comentado nas partes de performance/culling.

## Contatos / contexto
- Repo: https://github.com/DGuedz/shooting-down-arena
- Visual refs: Google Drive (mood boards rooftop, Goiânia, streetwear All Black).
- Filosofia: motor próprio leve para a IA performar melhor (Uniday Studio approach).
