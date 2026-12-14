# Stacks e referências da arena

O cliente do protótipo usa HTML, JavaScript e Three.js r170, fornecido em vendor com a licença MIT. O cliente atual usa InstancedMesh nativo para os alvos. A simulação horizontal em `src/movement.mjs` é JavaScript do próprio projeto. Ela recebe a intenção de movimento, a orientação e o tempo decorrido. O navegador usa essa função durante a partida e o Node.js executa os testes com `node --test`. A arena continua solo.

## Comparação para este rooftop

Na consulta de 13/12/2026, os cinco repositórios listados abaixo estavam ativos no sentido de não estarem arquivados. A coluna de atividade indica o último envio observado no GitHub. Em espelhos, essa data pode representar uma sincronização.

| Projeto | Uso recomendado na arena | Licença e atividade observada |
|---|---|---|
| [AssaultCube](https://github.com/assaultcube/AC) | Referência principal para resposta de movimento e escala de uma arena compacta. O cliente nativo serve para comparação de jogabilidade. | O projeto descreve o código como *zlib-like*. Mapas, áudio e outros recursos têm termos próprios. Último envio em 20/02/2026. [Licenças](https://assault.cubers.net/docs/license.html) · [Política de segurança](https://github.com/assaultcube/AC/blob/master/SECURITY.md) |
| [OpenArena](https://github.com/OpenArena/engine) | Comparar navegação e movimento em arenas 3D. A referência aqui é o repositório do motor. | O motor traz a GPL v2 e avisos por componente. Último envio em 15/11/2026. [Licença](https://github.com/OpenArena/engine/blob/master/COPYING.txt) |
| [Xonotic](https://github.com/xonotic/xonotic) | Estudar o ritmo de arenas multiplayer e como um servidor dedicado organiza a partida. | A distribuição oficial documenta GPL v3 ou posterior para os fontes em seu escopo e GPL v2 ou posterior para DarkPlaces. Último envio em 13/12/2026. [Licenciamento](https://github.com/xonotic/xonotic/blob/master/COPYING) |
| [Suroi](https://github.com/HasangerGames/suroi) | Principal referência para uma futura sala web de até cinco jogadores. As pastas de cliente, servidor e código comum são úteis mesmo sendo um jogo 2D. | GPL v3. Último envio em 09/12/2026. [Licença](https://github.com/HasangerGames/suroi/blob/master/LICENSE) |
| [Veloren](https://gitlab.com/veloren/veloren) | Referência de longo prazo para organizar dados de mundo e regiões. O mapa pequeno da primeira missão cabe no motor atual. | Rust e GPL v3. O repositório canônico está no GitLab. Último envio no espelho em 13/12/2026. [Espelho e licença](https://github.com/veloren/veloren/blob/master/LICENSE) |

## Evolução do multiplayer

A proposta para o primeiro teste cooperativo é um cliente WebSocket nativo do navegador e um servidor de salas que receba intenções de movimento e valide os resultados. A simulação de movimento isolada já pode rodar nos dois contextos. Para a prova de conceito, dois navegadores devem entrar na mesma sala, ver o outro se mover e terminar a rodada com a mesma pontuação confirmada pelo servidor. A escolha da biblioteca de servidor e o limite de cinco participantes dependem desse teste.

## Segurança e direitos

Em 13/12/2026, a API de avisos **publicados pelos repositórios** retornou listas vazias para os cinco projetos e para a arena. No [GitHub Advisory Database](https://github.com/advisories), a consulta por versão também retornou listas vazias para os três pacotes do mapa de importação: `three@0.170.0`, `@three.ez/instanced-mesh@0.3.15` e `bvh.js@0.0.13`. O último passou a ter versão explícita no HTML. A verificação cobriu avisos públicos disponíveis na data. Alertas privados de Dependabot, análise de código e segredos ficaram fora da consulta. [API de avisos por repositório](https://docs.github.com/en/rest/security-advisories/repository-advisories)

Os cinco jogos são referências de projeto. A implementação de movimento foi escrita para a arena. A licença de distribuição do código original aguarda decisão do titular. Música, marca e artes da BLVCK MINDZ têm direitos próprios.

Na integração visual, a arena passou a carregar Three.js localmente. O protótipo da branch usa menu, arsenal, mira circular e faixa privada. O personagem e o elevador continuam provisórios, e o fluxo cooperativo aguarda implementação.
