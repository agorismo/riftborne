# Riftborne Online · Lua de Sangue

[Jogar pelo GitHub Pages](https://agorismo.github.io/riftborne/) · [Abrir o servidor de partidas](https://riftborne-arena.workspace-527307.chatgpt.site/)

MOBA 5v5 em português para computador e celular. Escolha entre seis heróis na Academia do Eclipse. As duas turmas começam como rivais. Quando o Regente das Cinzas desperta, elas precisam unir forças.

## Fases da partida

1. Escolha uma rota ou entre na selva. A Turma do Dia recebe mais ouro pelo último golpe em tropas. A Turma da Noite começa no nível 1 com os três itens e duas poções. Vampiros roubam vida à noite. Durante o dia, proteja-se do sol na base, perto de torres aliadas ou nos arbustos.
2. Use sentinelas para revelar emboscadas. Caçar Exilados de nível E dá ouro e 33 s de roubo de vida. Os dois acampamentos do rio concedem dano ou velocidade à turma por 70 s. Cada rota tem uma torre externa e uma interna. Derrube as duas para expor o núcleo.
3. A primeira Astra do Dia desperta e passa para a Noite aos 90 s. A partir de 65 s, Vesper da Noite pode antecipar o despertar com R. Esse evento só acontece quando há uma Astra na Turma do Dia.
4. Aos 2min35 ou na queda de um núcleo, a batalha entre as turmas termina. Cada torre destruída reduz a vida do Regente em 950. Vá ao centro do minimapa e ataque o chefe. Pelo menos um jogador precisa acertá-lo para remover o selo dos 20% finais. Desvie dos círculos de fogo. Se o Regente sobreviver por 70 s, todos perdem.
5. Depois da partida online, participantes de ambas as turmas podem conversar por até dez minutos e criar outra sala. O chat guarda até 26 mensagens no estado da sala. O prazo limita o acesso e não implica exclusão automática dos dados.

## Jogar com amigos

1. Escolha um herói e clique em **Criar sala**. Use **Criar conta**, entre com seu apelido ou jogue como visitante.
2. Use **Copiar convite** ou compartilhe o código de seis caracteres com os outros jogadores. Pelo menu, eles podem usar **Entrar na sala**.
3. Mantenha pelo menos um jogador de cada lado. O líder pode clicar em **Começar partida** assim que houver um adversário. Bots ocupam as vagas livres.

**Partida rápida** procura adversários e inicia uma contagem quando há jogadores nos dois times. Para jogar sozinho, escolha **Treinar com bots**. O treino roda no navegador e não altera o ranking.

Com uma conta do jogo, você pode consultar suas últimas dez partidas, vitórias e abates. O ranking mostra os 30 primeiros por vitórias, com desempate por abates. O apelido e o placar são públicos. Use senha exclusiva e guarde-a, pois ainda não há recuperação por e-mail. A sessão de visitante vale para a aba aberta e não acumula histórico.

Se a internet cair, o jogo tenta reconectar. Depois de oito segundos sem resposta, um bot assume o controle. Para voltar, abra **Reconectar** na mesma aba. Sair pelo menu durante a partida entrega o personagem ao bot e conta como derrota quando a partida termina.

## Controles

| Ação | Computador | Celular |
| --- | --- | --- |
| Movimento | Clique no chão ou use as setas | Arraste o direcional esquerdo |
| Ataque | Clique em um adversário ou pressione Espaço | Toque no alvo ou no botão de ataque |
| Habilidades | Q, W, E e R | Toque nos ícones ou arraste Q, E e R para mirar |
| Sentinela | D na direção do cursor | Toque no olho para colocar aos seus pés |
| Retorno e poção | B e F | Toque nos respectivos ícones |
| Loja, placar e menu | P, Tab e Esc | Use os botões na tela |

Os ataques básicos são automáticos. A habilidade R requer nível 5. Clique ou toque no minimapa para andar até o destino. A partida online continua com o menu aberto. Na aba **Heróis**, arraste o rosto para girar a câmera, alterne para **Corpo inteiro** e toque nos ícones Q, W, E e R para consultar cada habilidade, o custo em mana e a recarga.

| Herói | Estilo de jogo |
| --- | --- |
| Astra | Use Q para atordoar na Turma do Dia e W para curar aliados e controlar a sede de Nix. |
| Bastion | Use W perto dos aliados para protegê-los e interrompa um avanço com E. |
| Nix | Na Turma do Dia, a sede chega a 100% e causa 4 s de ataques aos aliados. Use a poção, retorne à base ou procure Astra. |
| Kael | Ative W e acerte vários inimigos com Q para se curar. Guarde R para adversários com menos de 40% de vida. |
| Vesper | W revela posições inimigas por 4 s. Na Noite, R pode quebrar o selo de Astra. |
| Orion | Enfraqueça inimigos com Q e proteja a turma com W, E e R. |

## Executar no computador

Use Node.js 22.13 ou posterior, com suporte a SQLite. Não há pacotes externos para instalar.

```sh
npm test
npm run dev
```

Abra [localhost na porta 5173](http://localhost:5173). Para simular dois jogadores, abra duas abas independentes e entre como visitante. Os dados locais ficam em `.local/arena.db`. O servidor de desenvolvimento usa HTTP e deve ser usado em uma rede de confiança. Para contas em produção, use HTTPS e um banco persistente.

## Publicação e arquitetura

O GitHub Pages serve a branch `main`. A entrada na raiz encaminha para a pasta `docs`, que também funciona sozinha como diretório de publicação. O menu, os modelos e o treino funcionam diretamente no Pages. As opções online abrem o servidor HTTPS do Riftborne com a seleção de herói e a ação escolhida. O formulário de conta e as sessões ficam no domínio do servidor. O link de convite vai direto para esse domínio. Para trocar o servidor, ajuste `live` em `docs/lobby.js`.

- `docs/` contém o jogo, a interface, as artes, as fontes e as bibliotecas locais. As malhas 3D são montadas com Three.js e renderizadas com câmera ortográfica, rasterização em software e composição em Canvas 2D.
- `server/api.js` controla partidas, filas, sessões e resultados. O cliente antecipa comandos durante a espera pelo próximo quadro do servidor. A simulação avança em passos de 1/30 s durante a sincronização por HTTP. Há previsão local e correção de posição. As salas inativas expiram após 30 minutos. A névoa de guerra é visual. O cliente recebe a simulação completa para prever movimentos. Essa versão é adequada para partidas casuais.
- `drizzle/0001_multiplayer.sql` cria as tabelas para SQLite ou D1. O ambiente de produção precisa de um banco D1 vinculado como `DB`.
- `npm run build` gera um Worker com os arquivos de jogo incorporados em `dist/server/index.js`. A publicação do servidor e as migrações são independentes do Pages.
- `tests/` cobre regras de combate, simulação completa, contas, fila e partidas simultâneas. Os testes de rede usam SQLite em memória.

## Arte com fal

No menu da partida, abra **Aparência** e baixe o gerador. Em seu computador, defina `FAL_KEY` somente no ambiente local e execute, por exemplo, `node riftborne-fal.mjs astra "aurora boreal"`. Cada execução com chave faz uma chamada ao fal e pode gerar cobrança. Também há opções para arena, q, w, e e r. Importe o JPG na mesma tela para personalizar a sessão. Os testes simulam a resposta do fal. O jogo inclui as artes padrão e dispensa chave para jogar.

As licenças de Three.js, Inter e Cinzel acompanham os respectivos arquivos nas pastas `vendor` e `art`.
