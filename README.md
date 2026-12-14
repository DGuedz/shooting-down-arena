# Shooting Down Arena

Protótipo solo da BLVCK MINDZ em motor próprio para navegador. O ponto de entrada é `index.html`. A biblioteca Three.js r170 usada pelo projeto acompanha a distribuição em `vendor/`, com sua licença MIT. O jogo requer WebGL 2.

## Jogar localmente

Coloque a faixa autorizada em `private/mission.mp3` na pasta do motor. No workspace do selo, o arquivo de origem é `games/shooting-down/audio/mission.mp3`. A pasta privada é ignorada pelo Git. Na raiz do motor, execute `python3 tools/serve.py` e abra <http://127.0.0.1:3032/>. Nenhuma instalação npm é necessária.

Selecione **Subir ao topo**, leia o briefing, abra o arsenal e escolha personagem, câmera, lente e volume. A faixa começa em **Iniciar missão**. Proteja a base e some 500 pontos até o fim da música para receber o passaporte de demonstração. O placar é local à partida.

No computador, use WASD ou as setas para andar, o mouse para olhar (arraste se o navegador mantiver o cursor livre), clique para disparar e segure o botão direito para mirar. V alterna a câmera, Z muda a lente, R recarrega e Esc pausa. No toque, use o direcional à esquerda, arraste o cenário para olhar e use os botões à direita.

## Direção visual

A arte do menu vem do estudo visual aprovado. Na missão, piso, fachadas, personagens e iluminação são renderizados em 3D. Os avatares All Black são modelos provisórios. A subida de elevador e o briefing são representados por telas. A arena e o horizonte são fictícios, inspirados em Goiânia. Novas faixas, squad e progressão em conta ficam para as próximas versões.

## Desenvolvimento

Execute `node --test` para validar o movimento. A simulação em `src/movement.mjs` respeita a direção da câmera, normaliza diagonais e limita o avanço após suspensão da aba. Corrida e movimento com mira usam a mesma simulação.

[Referências de stack e licenciamento](docs/stacks.md)

O servidor local responde a pedidos HTTP de trechos do áudio (Range), usados pelo navegador para avançar na faixa. Execute `python3 -m unittest discover -s test -p "*_test.py"` para conferir esses intervalos.

## Estudo do lobby

Depois do briefing, o lobby permite girar e aproximar um estudo de personagem humano vestido. A base MakeHuman usa CC0 e sua origem consta em assets/CHARACTER-SOURCE.md. O figurino e a respiração são estudos procedurais. Rig, caminhada e aplicação desse personagem à arena permanecem pendentes. A seleção dos dois avatares da partida continua usando os modelos anteriores.

A conversão pode ser repetida com `python3 tools/build_character.py /caminho/base.obj`. A malha original é obtida na fonte indicada em CHARACTER-SOURCE.md.

## Cena orientada a dados

O manifesto assets/lobby-scene.json define exposição, limite de FPS, cinco posições de squad (planejadas), luzes, estados de câmera e amortecimento da rotação. Os controles Rosto e Roupa interpolam entre esses estados. A interface permanece em HTML/CSS.

O personagem-base é carregado como glTF 2.0 (lobby-human.glb) por GLTFLoader r170. Os módulos oficiais GLTFLoader.js e BufferGeometryUtils.js são distribuídos com a licença do Three.js em vendor/THREE-LICENSE.txt. A única alteração nesses módulos são caminhos de importação para arquivos locais. Se o GLB contiver um clipe chamado Idle, o lobby inicia esse clipe. A malha atual não possui esqueleto ou clipes. A respiração continua procedural.

O fundo é uma imagem de referência em um plano com pilares instanciados. Ele ainda não usa lightmaps assados no Blender. A renderização do lobby é limitada a 30 FPS, suspensa quando o documento está oculto e interrompida ao entrar no arsenal. ACES é usado para o mapeamento de tons. Desfoque de profundidade e conexão de squad aguardam implementação e medição.

Para gerar novamente o GLB a partir do JSON do estudo, execute `blender -b --python tools/export_lobby_glb.py`. O figurino adicional ainda é construído pelo módulo do lobby.

## Material do piso

O lobby usa Concrete Floor Worn 001, do Poly Haven, sob CC0. Três mapas 1K (cor sRGB, normal OpenGL e rugosidade em dados lineares) somam 411.654 bytes. A repetição respeita a captura original de 3 × 3 metros. O acabamento úmido combina roughness com clearcoat; a sombra de contato é um plano transparente. Fonte e hashes constam em assets/materials/SOURCE.md.

A malha GLB tem 16.664 triângulos antes dos acessórios procedurais. A contagem de triângulos precisa incluir instâncias e o figurino do lobby ao validar o orçamento total.
