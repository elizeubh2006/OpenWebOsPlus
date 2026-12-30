# Open WebOS Plus

Open WebOS Plus (OWP) é um launcher independente e personalizável para televisores LG webOS. O objetivo é reunir aplicativos favoritos, entradas, relógio e previsão do tempo em uma tela organizada, acessível pelo controle remoto.

A versão **1.0.0** inicia esta distribuição, baseada na cópia local 0.0.122. O projeto é independente da LG. A numeração não indica homologação ou estabilidade.

## Como usar

- **Aplicativos** — fixe apps instalados, crie atalhos por ID ou importe a lista da tela inicial da LG na ordem original. As teclas de 1 a 9 abrem os itens da primeira fileira. É possível desativar os números, ocultar o atalho TV Settings e usar os ícones da TV com root.
- **Entradas e canais** — renomeie entradas HDMI e TV, adicione entradas ausentes ou desmarque todas para esconder a fileira. Com canais sintonizados, Channels mostra a programação atual e os favoritos da LG ou todos os canais.
- **Aparência** — ajuste tamanho, alinhamento, cor, contorno e destaque dos ícones. Escolha relógio de 12 ou 24 horas, data, papéis de parede, apresentação de slides e protetor de tela.
- **Clima** — busque a cidade, escolha °C ou °F e veja a previsão para hoje e os próximos quatro dias pelo Open-Meteo, sem chave de API.
- **Som** — ouça música ambiente enquanto navega ou abre as configurações. A barra de faixa é opcional. Ajuste volumes distintos para o launcher e os aplicativos ou mantenha “Don’t change” para preservar o volume do controle.

Em **Settings**, use ↑ e ↓ para escolher a categoria, → ou OK para entrar e ← ou Back para voltar. As categorias incluem Look, Music, Screensaver, Apps, Inputs & channels, Weather, System, AI Voice e Tools.

## Capturas de tela

As duas capturas são herdadas da versão original e podem mostrar a identidade anterior. Ainda não há capturas desta distribuição na TV.

![Tela inicial da versão original](docs/screenshots/screengrab1.jpg)
![Configurações da versão original](docs/screenshots/screengrab2.jpg)

## Arquitetura e diretórios

| Caminho | Responsabilidade |
| --- | --- |
| `appinfo.json`, `version.md` | Manifesto webOS e versão usada na compilação |
| `src/index.html`, `src/styles/` | Interface em tela cheia e estilos |
| `src/js/` | Entrada em `main.js`, navegação, mídia, configurações, compatibilidade, serviços Luna e voz |
| `assets/` | Ícones, fotos locais e músicas com seus manifestos |
| `scripts/` | Compilação, verificação de IPK, atividades do webOS, inicialização e diagnóstico |
| `voice/daemon/` | Serviço opcional de voz em Python 3 |
| `voice/overlay/` | Aplicativo web oculto que apresenta a resposta de voz |
| `test/` | Testes locais com Vitest e jsdom |
| `docs/` | Capturas e fontes de imagens |
| `dist/` | Saída gerada novamente a cada compilação |

O esbuild reúne os módulos em `main.js` com alvo ES2015. O launcher usa a biblioteca webOSTV e serviços Luna. O pacote principal contém o daemon e o IPK do cartão de voz como `voice/card.pkg`. A ativação da voz instala o cartão.

## Requisitos e compatibilidade

Para desenvolver, use Git, Node.js e npm. O jsdom do arquivo de bloqueio requer Node.js `^22.22.2`, `^24.15.0` ou `>=26.0.0`. Os comandos abaixo funcionam no PowerShell 5.1 com `npm.cmd` no lugar de `npm`. Bash é necessário para os instaladores shell. Python com Pillow é usado apenas para regenerar ícones no computador.

Para o fluxo completo na TV, a base pressupõe acesso root, [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel) com serviço elevado e SSH. A voz requer Python 3 na TV. Clima, provedores de voz e conteúdo remoto dependem de rede.

| Plataforma | Evidência disponível na base original |
| --- | --- |
| webOS 25 | Plataforma de referência LG OLED55C56LB |
| webOS 6–9 / 22–24 | Compatibilidade esperada pela origem, com cobertura incompleta |
| webOS 5.x | Relatos de uso. O monitor da tecla Home para a tela sobreposta ainda dependia de confirmação física |
| webOS 4.x | Relatos de uso com alternativas de `luna-send` para a inicialização e Home |

O alvo local é a **LG 50UN8000PSD com webOS 5.6.2-21 e Chromium 68**. A versão 1.0.0 ainda precisa de teste físico nesse aparelho, inclusive para Home, retomada do modo de espera, áudio e voz.

## Preparação, testes e empacotamento

Na raiz do repositório, execute em ordem os comandos abaixo.

```powershell
npm ci
npm test
npm run build
npm run pack
npm run verify-ipk
```

`npm ci` instala as versões fixadas no `package-lock.json`. Os testes usam um DOM simulado. `build` recria `dist/` e inclui a versão e hashes nos endereços dos recursos para renovar o cache da TV. `pack` repete a compilação, gera os dois pacotes e verifica suas datas. Execute `verify-ipk` depois de `pack`, pois outro `build` limpa a saída.

Use o `@webos-tools/cli` local. A combinação antiga de `@webosose/ares-cli` e Node.js 22 ou superior pode gravar datas de 1970, levando o webOS 5 a rejeitar o IPK. A verificação de datas não comprova instalação.

- Launcher — `dist/io.github.elizeubh2006.openwebosplus_1.0.0_all.ipk`
- Open WebOS Plus Voice — `io.github.elizeubh2006.openwebosplus.voice` versão `1.0.0`, incorporado ao pacote principal.

## Instalação na TV

Esta etapa é separada da compilação. Confira o dispositivo cadastrado no ares e o acesso SSH antes de instalar. Para um dispositivo cadastrado como `webos`, o comando manual é

```powershell
.\node_modules\.bin\ares-install.cmd --device webos .\dist\io.github.elizeubh2006.openwebosplus_1.0.0_all.ipk
```

Em ambientes Bash, `npm run deploy` usa o dispositivo padrão do ares, empacota, transfere por SSH e instala pelo serviço do webOS. É uma opção quando o Dropbear recusa a execução remota do ares-install. Use `ARES_DEVICE` para escolher o dispositivo e `LAUNCH=0` para evitar a abertura automática.

No macOS, o instalador `TV_IP=<endereço-da-TV> ./install2tvfrommacos.sh` também prepara chaves SSH e pode substituir o cadastro do dispositivo. Substitua o marcador pelo endereço real. `SSH_ONLY=1` limita o fluxo à configuração e `SETUP_DEVICE=0` preserva o cadastro. Revise os valores padrão e o uso do diretório temporário da TV antes de executá-lo.

### Permissões, Home e inicialização

A consulta completa de apps por `luna://com.webos.applicationManager/listApps` depende do serviço elevado `luna://org.webosbrew.hbchannel.service/exec`. Sem ele, a busca pode retornar vazia. Em uma TV já preparada, o procedimento original usa por SSH o auxiliar `/media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service/elevate-service`. Para persistir, a base orienta copiar o `startup.sh` desse serviço para `/var/lib/webosbrew/startup.sh`. Revise qualquer arquivo existente antes de substituí-lo. O procedimento opcional de reelevação usa um script executável `30-open-webos-plus-elevate` em `/var/lib/webosbrew/init.d/` que chama o mesmo auxiliar. Atualizações de firmware podem remover o acesso root.

**Launch on Home button** e **Boot on TV start** usam atividades persistentes e scripts em `/var/lib/webosbrew/init.d/`. O Home da LG pode aparecer brevemente. Com Quick Start+ a TV pode apenas suspender, e o monitor de inicialização reabre o launcher ao despertar. Se necessário, desative a opção, salve, reative e salve novamente após uma atualização.

Em uma TV com root por outra via, como [slopbro](https://github.com/throwaway96/slopbro) no [webos-tv](https://github.com/spereyra-dev/webos-tv), o helper instalado permite gerenciar somente as atividades do sistema. Na pasta `/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/`, use `sh activities.sh arm boot` ou `sh activities.sh arm home`. A primeira pode disparar imediatamente. A segunda observa o app Home da LG e não substitui a leitura da tecla em sistemas com Home sobreposto.

Liste os IDs com `sh activities.sh list`. Cada chamada de `luna-send` pode ter um criador diferente, por isso o helper cancela por ID. **Antes de desinstalar**, desative as opções e a voz. Se armou as atividades manualmente, use `sh activities.sh disarm boot` e `sh activities.sh disarm home`. Elas sobrevivem a reinícios e não fecham a tela inicial da LG.

## Mídia e backup

Os JPEGs locais ficam em `assets/backgrounds/` na pasta de instalação, inclusive no webOS 4. O modo de desempenho tenta obter cópias de 1920 px pelo jsDelivr e recorre aos originais 4K locais se necessário. A galeria online aceita URLs HTTPS diretas. Os vídeos aéreos da Apple usam streaming e exigem mais rede e decodificação. Consulte as [fontes e opções de exibição](docs/background-sources.md).

No USB, use `openwebosplus/backgrounds/` com `images.json` e `openwebosplus/music/` com `playlist.m3u` ou `tracks.json`. A raiz também pode conter `config.json`.

Em **Settings → Tools → Backup & restore**, com root, salve as preferências em `/home/root/.config/open-webos-plus/settings-backup.json` e no USB em `openwebosplus/open-webos-plus-settings.json`. O diretório `auto/` na TV guarda a cópia anterior à restauração e as anteriores às três últimas atualizações. Escolha a cópia e confirme em **Restore this backup**.

O backup registra a versão e o esquema de configuração. Dados antigos passam pelas migrações existentes. Campos desconhecidos podem ficar sem uso e valores incompatíveis preservam a configuração atual. Confira o resumo da restauração. A ativação da voz pertence à TV e as credenciais ficam fora da cópia. O novo ID e os novos caminhos separam os dados desta distribuição dos da base original. Não há migração automática entre produtos.

## Voz opcional

A integração com xAI, Gemini e OpenRouter está desativada nesta versão. O launcher funciona sem credenciais. A configuração pela TV e o armazenamento seguro estão previstos no [roadmap](docs/ROADMAP.md).

Os detalhes abaixo descrevem a implementação de referência para desenvolvimento futuro.

O daemon roda como root, reinicia após atualização e usa `/var/lib/webosbrew/init.d/45-open-webos-plus-voice`. Desativar a voz interrompe o serviço e remove o cartão e o script de inicialização. Os dados em `/home/root/.config/open-webos-plus-voice/` permanecem. O log fica em `/tmp/open-webos-plus-voice.log`. Evite dois assistentes ativos na mesma tecla, inclusive VoxRelay, ou outra distribuição na mesma porta.

O launcher envia `{"type":"hello","params":{"role":"launcher"}}` a `ws://127.0.0.1:8678` e espera `open-webos-plus-voice`. As mensagens trazem `event` e `payload`.

| Evento | Ação |
| --- | --- |
| `sessionStarted`, `sessionCatchup` | Exibir o microfone ao detectar escuta ou acionamento |
| `listeningEnded`, `sessionEnded`, `error` | Ocultar o indicador |
| `appLaunch` | Abrir o app solicitado pelo ID ou pelos IDs candidatos |
| `transcriptFinal` | Comparar o comando com os apps da tela inicial |

As requisições usam `type`, `params` e `id`. A resposta `configResult` traz `id`, `ok` e `result` ou `error`. As operações são `getConfig`, `setConfig`, `getStatus`, `startSuperGrokLogin`, `cancelSuperGrokLogin`, `signOutSuperGrok` e `importSuperGrokAuth`.

## Segurança e privacidade

Os scripts de instalação podem alterar o acesso SSH e executar comandos como root. O instalador legado para macOS exige destino explícito e não fornece senha padrão. Revise a verificação da identidade do host e os arquivos de inicialização antes de usar. Não publique chaves, tokens, logs ou backups pessoais. O clima consulta serviços externos com a localização escolhida. A cidade e suas coordenadas permanecem nas preferências. A previsão fica em memória e precisa de rede na primeira consulta após reabrir o aplicativo. A voz pode enviar áudio, transcrições e perguntas aos provedores configurados. Imagens e vídeos remotos envolvem conexões diretas da TV aos respectivos servidores.

## Licenciamento

O código é distribuído sob a [licença MIT](LICENSE). O aviso original e o das modificações estão separados. Fotos, vídeos, músicas, marcas, ícones e bibliotecas conservam seus próprios termos.

O [manifesto musical](assets/music/manifest.json) credita as faixas ambiente a FreePD.com e Pixabay via SoundSafari/CC0-1.0-Music (CC0 1.0) e as faixas Jazz e Relaxing a Kevin MacLeod (incompetech.com), sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). O catálogo aéreo deriva de [conreo/couchy-launcher](https://github.com/conreo/couchy-launcher). A previsão utiliza [Open-Meteo](https://open-meteo.com/).

O pacote inclui o webOSTV.js da LGE TV Lab com a licença Apache 2.0 e o gerador de QR Code de Kazuhiko Arase sob MIT. QR Code é marca registrada da DENSO WAVE INCORPORATED.

Antes de redistribuir, confirme as licenças e os avisos das adaptações de Atmosphere (clima), macos-grok-agent (OAuth) e couchy-launcher (catálogo aéreo). Confira a procedência das fotos locais, os créditos por faixa, os ícones e marcas de aplicativos, as capturas, as licenças das bibliotecas empacotadas e os termos dos provedores de mídia e IA.

## Autor e mantenedor

**Elizeu de Souza Ferreira**

- E-mail: elizeubh2006@gmail.com
- Website: https://www.atendius.com.br/
- GitHub: https://github.com/elizeubh2006
- Repositório: https://github.com/elizeubh2006/OpenWebOsPlus
- [Problemas e sugestões](https://github.com/elizeubh2006/OpenWebOsPlus/issues)

## Origem e créditos

Open WebOS Plus é uma distribuição independente baseada no projeto open source webOS Launch Home, originalmente desenvolvido por gprot42 e disponibilizado sob licença MIT.

Projeto original:
https://github.com/gprot42/webos-launch-home
