# Open WebOS Plus — Substituição da Home e inicialização automática

Guia de instalação e configuração para proprietários de televisores LG com webOS e acesso root já configurado.

## 1. O que este guia faz

Ao final, o botão Home do controle abre o Open WebOS Plus e o serviço de inicialização do webOS seleciona o launcher personalizado ao ligar a TV. O arquivo original do firmware é preservado.

Este procedimento **não** reinstala o sistema operacional, não desinstala a Home da LG, não remove aplicativos de fábrica, não desativa telemetria e não comprova redução no uso de memória.

### Ambiente homologado

| Item | Valor |
| --- | --- |
| Modelo | LG 50UN8000PSD |
| Firmware | 04.64.00 |
| webOS | 5.6.2 |
| Arquitetura | ARMv7 |
| Homebrew Channel | 0.7.3 |
| Open WebOS Plus | 1.0.0 |
| Identificador do aplicativo | `io.github.elizeubh2006.openwebosplus` |
| Data da homologação | 30/12/2026 |

Outros modelos e versões não foram homologados neste procedimento. Confira a compatibilidade antes de fazer alterações.

## 2. Antes de começar

- A TV deve ser sua ou estar sob sua administração autorizada.
- **É necessário acesso root funcional**, com SSH habilitado e autenticação configurada. A obtenção do root e a preparação das credenciais serão tratadas em documentação separada; este guia não ensina a obter privilégios administrativos.
- Homebrew Channel instalado e funcionando com root (a versão 0.7.3 foi a utilizada).
- Computador Windows com PowerShell, OpenSSH, Node.js e npm. Para compilar, tenha o código-fonte do Open WebOS Plus no computador.
- Computador e TV na mesma rede local. Descubra o endereço IP local da TV em suas configurações de rede.
- Se possível, mantenha o acesso SSH disponível durante a configuração e confira a seção de restauração antes de prosseguir.

Para obter acesso root execute usando o ip de sua tv e informando a versão do seu webOs:

1. **Verifique se o Python 3.8 ou superior está instalado:**
```bash
python --version

```


*(Se o comando não for reconhecido, tente `python3 --version`.)*
2. **Clone o repositório do SlopBro:**
```bash
git clone https://github.com/throwaway96/slopbro.git

```


3. **Acesse a pasta do projeto:**
```bash
cd slopbro

```


4. **Confira se o script e os arquivos estão presentes:**
* No Windows (PowerShell/CMD): `dir`
* No Linux/macOS: `ls`
*(Você deve ver o arquivo `slopbro.py` e a pasta `wwwroot`.)*


5. **Execute o script apontando para o IP da sua TV (webOS 5):**
```bash
python slopbro.py --webos-version 5 <IP_DA_SUA_TV>

```


* **Opcional (se precisar de logs detalhados):** adicione `--debug`.
* **Opcional (se o script escolher a interface de rede errada):** adicione `--local-ip <IP_DO_SEU_PC>`.


6. **Aceite o aviso de pareamento na tela da TV** usando o controle remoto e aguarde a conclusão automática do processo.



> **Importante:** comandos executados como root têm acesso administrativo completo. Não sobrescreva partições KERNEL, ROOTFS ou TVSERVICE. Não exponha o SSH à Internet. Não publique chaves privadas, senhas, códigos de pareamento ou arquivos de credenciais. Atualizações de firmware podem alterar a compatibilidade e o acesso root.

### Onde executar os comandos?

- **PowerShell:** comandos executados no computador Windows.
- **Terminal da TV:** comandos executados dentro da conexão SSH; o prompt costuma aparecer como `root@LGwebOSTV:~#`.

Não copie o texto do prompt. Copie apenas o comando apresentado no bloco.

## 3. Confirme a conexão SSH existente

Abra o PowerShell e ajuste o endereço IP e o caminho da chave conforme sua instalação. Os valores abaixo são exemplos; não são credenciais reais.

**PowerShell:**

```powershell
$TV_IP = "192.168.1.50"
$Chave = "$env:USERPROFILE\.ssh\openwebosplus_tv"
ssh -i "$Chave" -o IdentitiesOnly=yes root@$TV_IP "id"
```

O resultado deve conter `uid=0(root)`. Isso confirma o acesso administrativo já existente. Caso falhe, consulte a documentação de acesso root e SSH antes de continuar.

## 4. Prepare o pacote Open WebOS Plus

Se já possui um IPK compatível que declara a categoria Home, pode ir para a etapa 5. Caso esteja compilando a versão 1.0.0 a partir do código-fonte, siga os passos abaixo.

1. Abra a pasta do repositório OpenWebOsPlus no VS Code.
2. Localize o arquivo principal `appinfo.json` (não o manifesto do componente de voz).
3. Confirme que o identificador é `io.github.elizeubh2006.openwebosplus`.
4. Adicione ou ajuste a propriedade abaixo no objeto JSON, mantendo todas as outras propriedades e as vírgulas necessárias. Não substitua todo o conteúdo do arquivo por este trecho.

```json
"appCategory": ["home"]
```

Essa declaração permite que o Home Chooser reconheça o aplicativo como uma Home alternativa.

5. No terminal do VS Code, aberto na raiz do repositório, execute os comandos de compilação. Se for a primeira vez e as dependências não estiverem instaladas, execute antes `npm ci`.

**PowerShell:**

```powershell
npm run build
npm run pack
npm run verify-ipk
```

Na versão homologada, o pacote gerado foi:

```text
dist/io.github.elizeubh2006.openwebosplus_1.0.0_all.ipk
```

Confirme que os três comandos terminaram com sucesso. Se a versão do projeto for outra, use o nome real do IPK gerado.

## 5. Instale ou atualize o Open WebOS Plus

O procedimento que funcionou na TV homologada utilizou SCP para transferir o pacote, seguido do instalador nativo do webOS. Não é necessário instalar novamente se o pacote atualizado já estiver instalado.

### 5.1. Transfira o IPK

No PowerShell, na raiz do repositório, com as variáveis da etapa 3 definidas:

```powershell
scp -O -i "$Chave" ".\dist\io.github.elizeubh2006.openwebosplus_1.0.0_all.ipk" "root@${TV_IP}:/tmp/openwebosplus.ipk"
```

A transferência deverá chegar a 100%. A opção `-O` seleciona o protocolo SCP tradicional, utilizado com sucesso na TV homologada.

### 5.2. Entre no terminal da TV

**PowerShell:**

```powershell
ssh -i "$Chave" root@$TV_IP
```

### 5.3. Instale o pacote

**Terminal da TV:**

```bash
luna-send -i luna://com.webos.appInstallService/dev/install '{"id":"com.ares.defaultName","ipkUrl":"/tmp/openwebosplus.ipk","subscribe":true}'
```

O instalador envia várias mensagens de progresso. Aguarde a mensagem final com `"state":"installed"` e o identificador correto do pacote. Só então encerre a consulta com Ctrl+C, se ela continuar aberta.

Na homologação, o pacote foi instalado em `/media/developer`. Caso a instalação falhe, não prossiga para a configuração de inicialização: verifique a preparação do ambiente de instalação na documentação separada de acesso e configuração da TV.

### 5.4. Verifique o aplicativo

Abra o Open WebOS Plus pela lista de aplicativos da televisão. Confira se a interface abre normalmente antes de defini-la como Home.

## 6. Defina o Open WebOS Plus como Home padrão

Na própria televisão:

1. Abra o Homebrew Channel.
2. Encontre o aplicativo **Home Chooser** e instale-o.
3. Abra o Home Chooser na lista de aplicativos.
4. Selecione **Open WebOS Plus** na lista de launchers.
5. Pressione o botão Home (ícone de casa) no controle remoto.

**Resultado esperado:** o botão Home passa a abrir o Open WebOS Plus.

Se aparecerem apenas LG Home (Ribbon) e LG Home (Fullscreen), confira a propriedade `appCategory` na etapa 4 e se a versão atualizada do pacote da etapa 5 foi instalada.

A Home original da LG permanece disponível no Home Chooser. Em webOS 5, ela pode permanecer em memória até uma reinicialização, conforme a documentação do Home Chooser.

## 7. Configure a inicialização direta pelo serviço bootd

O botão Home e o aplicativo escolhido no momento em que a televisão é ligada são configurações distintas.

Depois da etapa 6, a TV homologada ainda começava na Live TV (chuvisco) e só posteriormente mostrava o launcher. A solução foi configurar o serviço nativo `bootd`, sem alterar seu arquivo original.

### 7.1. Consulte a configuração original

**Terminal da TV:**

```bash
cat /etc/palm/bootd.json
```

Na TV homologada, o bloco `firstAppByPowerOnReason` continha as entradas `netflix`, `amazon`, `ivi`, `remoteKey` e `localKey`. As duas últimas apontavam para `{LAST_APP}`.

Verifique se o serviço reconhece o caminho da configuração personalizada:

```bash
strings /usr/sbin/bootd | grep -i bootd.json
```

Saída observada:

```text
/etc/palm/bootd.json
/var/luna/preferences/bootd.json
```

Se o formato do arquivo ou os caminhos forem diferentes, pare. Este roteiro foi validado para o formato encontrado no webOS 5.6.2.

### 7.2. Verifique se já existe uma configuração personalizada

```bash
ls -l /var/luna/preferences/bootd.json
```

Na instalação homologada o resultado foi `No such file or directory`.

**Se o arquivo existir, não o sobrescreva.** Pode pertencer a outra personalização. Guarde uma cópia e revise sua origem antes de continuar. Os comandos seguintes pressupõem que o arquivo ainda não existe.

### 7.3. Crie a configuração personalizada

Execute no terminal da TV, copiando o bloco completo:

```bash
sed \
  -e 's/"remoteKey": "{LAST_APP}"/"remoteKey": "io.github.elizeubh2006.openwebosplus"/' \
  -e 's/"localKey": "{LAST_APP}"/"localKey": "io.github.elizeubh2006.openwebosplus"/' \
  /etc/palm/bootd.json > /var/luna/preferences/bootd.json
```

O comando cria uma cópia do arquivo original na área de preferências. O arquivo `/etc/palm/bootd.json` permanece intacto.

Na homologação, os logs mostraram que a TV também utilizava `micomPower` como motivo de inicialização. Essa entrada foi necessária para eliminar a passagem inicial pela Live TV.

Ainda no terminal da TV, execute uma única vez:

```bash
sed -i '/"localKey":/i\            "micomPower": "io.github.elizeubh2006.openwebosplus",' /var/luna/preferences/bootd.json
```

Não repita esse comando se a entrada `micomPower` já existir.

### 7.4. Valide antes de reiniciar

```bash
grep -A 8 firstAppByPowerOnReason /var/luna/preferences/bootd.json
```

O bloco deve ficar assim:

```json
"firstAppByPowerOnReason": {
    "netflix": "netflix",
    "amazon": "amazon",
    "ivi": "ivi",
    "remoteKey": "io.github.elizeubh2006.openwebosplus",
    "micomPower": "io.github.elizeubh2006.openwebosplus",
    "localKey": "io.github.elizeubh2006.openwebosplus"
},
```

As entradas dos aplicativos Netflix, Amazon e IVI permanecem com os valores originais. O restante do arquivo também deve permanecer igual ao original. Se houver diferenças inesperadas ou se a entrada estiver duplicada, não reinicie até corrigir.

### 7.5. Reinicie a televisão

```bash
reboot
```

A conexão SSH será encerrada. Aguarde a TV terminar de iniciar.

O procedimento foi validado com o Quick Start+ ativado e, após a inclusão de `micomPower`, o proprietário confirmou que o Open WebOS Plus carregou diretamente.

Teste também o botão Home e, posteriormente, um ciclo normal de desligar e ligar pelo controle. Não é preciso iniciar ensaios prolongados.

## 8. Diagnóstico se a TV ainda abrir na Live TV

Caso o launcher esteja instalado e a configuração tenha sido validada, consulte os logs sem alterar o sistema:

```bash
ls -lh /var/log/ | grep -Ei 'boot|messages|legacy'
grep -inE 'openwebosplus|livetv|firstapp|poweron|bootd.json|launch|error|fail' /var/log/bootd.log
```

Na TV homologada, o log anterior à correção mostrava:

- Motivo de inicialização: `micomPower`.
- Live TV assumindo a tela por volta de 17 segundos.
- Open WebOS Plus assumindo a tela por volta de 48 segundos.

Após incluir `micomPower` na configuração, o proprietário confirmou a inicialização direta do launcher. Os tempos acima são registros anteriores à correção, não uma medição de desempenho do estado final.

A atividade automática criada durante a investigação inicial não faz parte deste roteiro de instalação. Em uma instalação limpa, não a crie. Na televisão original ela ainda estava presente quando o resultado foi confirmado; sua remoção e a validação sem ela permanecem pendentes.

## 9. Como voltar à configuração anterior

São duas configurações independentes: a Home do controle e o aplicativo que é iniciado ao ligar a TV.

1. Abra o Home Chooser e selecione LG Home (Ribbon ou Fullscreen, conforme sua preferência).
2. Entre no terminal da TV via SSH.
3. Remova apenas a configuração personalizada criada neste guia (se você verificou que ela pertence a esta instalação).

```bash
rm /var/luna/preferences/bootd.json
reboot
```

O `bootd` voltará a usar sua configuração original. Caso já existisse uma personalização anterior, restaure o backup correspondente em vez de remover o arquivo.

Se optar por desinstalar o Open WebOS Plus, restaure primeiro as duas configurações e reinicie. Não removemos nem sobrescrevemos o arquivo original `/etc/palm/bootd.json`.

A restauração é o procedimento previsto para essas alterações; não foi executada fisicamente após a validação bem-sucedida. Se a TV não estiver acessível por SSH, não tente sobrescrever partições de sistema.

Antes de atualizar o firmware, restaure a configuração de inicialização original e verifique a documentação do Home Chooser.

## 10. Referências e créditos

- [Open WebOS Plus](https://github.com/elizeubh2006/OpenWebOsPlus) — projeto e distribuição.
- [Home Chooser](https://github.com/webosbrew/home-chooser) — escolha da Home, requisitos e limitações.
- [webOS Homebrew](https://www.webosbrew.org/) — ferramentas e comunidade.
- [webOS Launch Home](https://github.com/gprot42/webos-launch-home) — base original do aplicativo.
- [Hearth: documentação de inicialização](https://github.com/rudra-avatar/Hearth/blob/main/src/poweron/README.md) — referência para a configuração personalizada do bootd e sua reversão.

Este guia descreve o resultado observado no modelo homologado. O acesso root é um pré-requisito e sua obtenção será documentada separadamente.

ATUALIZAÇÕES: 
## Inicialização automática após falta de energia e preservação do root

Em testes realizados na LG 50UN8000PSD, com firmware 04.64.00
e webOS 5.6.2, identificamos mecanismos redundantes de inicialização
do Open WebOS Plus.

### 1. Evitar inicialização redundante

Nas configurações do Open WebOS Plus:

1. Acesse **Settings → System**.
2. Desative **Boot on TV start**.
3. Desative **Launch on Home button**, caso esteja ativo.
4. Salve as configurações.

Mantenha o Home Chooser responsável pelo botão Home e o serviço
nativo `bootd` responsável pela inicialização do launcher.

Não modifique os scripts originais de inicialização do Homebrew
Channel, responsáveis pelos serviços administrativos e SSH.

### 2. Configurar todos os motivos de inicialização

Edite somente a configuração personalizada:

`/var/luna/preferences/bootd.json`

O bloco `firstAppByPowerOnReason` deverá conter:

```json
"firstAppByPowerOnReason": {
    "netflix": "netflix",
    "amazon": "amazon",
    "ivi": "ivi",
    "remoteKey": "io.github.elizeubh2006.openwebosplus",
    "micomPower": "io.github.elizeubh2006.openwebosplus",
    "lastPowerOn": "io.github.elizeubh2006.openwebosplus",
    "localKey": "io.github.elizeubh2006.openwebosplus"
},
```

O parâmetro `lastPowerOn` foi identificado nos logs do sistema
como o motivo de inicialização após uma interrupção de energia.

Preserve o arquivo original `/etc/palm/bootd.json`.

### 3. Validar e reiniciar

Com acesso root previamente configurado, execute:

```bash
grep -A 9 firstAppByPowerOnReason /var/luna/preferences/bootd.json
reboot
```

Após a reinicialização, valide:

- Inicialização diretamente no Open WebOS Plus.
- Funcionamento do botão Home.
- Funcionamento da opção All apps.
- Disponibilidade do servidor SSH.
- Root status: ok no Homebrew Channel.
- Inicialização após desligamento completo da alimentação.

### 4. Recomendações importantes

- Não reinstale o Developer Mode em uma TV já configurada com root.
- Não utilize simultaneamente mecanismos redundantes de inicialização.
- Não modifique ou bloqueie os scripts originais do Homebrew Channel.
- Não sobrescreva partições do firmware.

O acesso root e SSH permaneceu funcional nos testes de reinicialização
e desligamento da alimentação após a remoção dos mecanismos redundantes.
A causa exata da falha original, entretanto, não foi comprovada.

A inicialização visual após falta de energia deve ser validada
individualmente em cada modelo e versão de firmware.
