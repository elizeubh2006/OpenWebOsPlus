# Open WebOS Plus

O objetivo é substituir a experiência da Home original da LG por uma interface personalizada. Preserve a navegação por setas, OK e Voltar, o foco visível, o português brasileiro e a compatibilidade com Chromium 68. A interface deve abrir sem conta e sem rede. Preserve licenças e atribuições.

## Trabalho na TV

Há uma LG 50UN8000PSD de desenvolvimento com webOS 5 e Developer Mode oficial. Execute autonomamente as operações autorizadas. Separe sempre testes locais de evidências físicas. Nunca alegue uma medição que não ocorreu. Não altere a Home, firmware, inicialização, políticas de segurança ou aplicativos alheios. Não use root, scripts SSH herdados ou instaladores de terceiros. Não publique alterações sem solicitação.

O aplicativo autorizado para esta implantação é io.github.elizeubh2006.openwebosplus, versão 1.0.0. No Windows PowerShell 5.1, use a raiz do projeto e a CLI local @webos-tools/cli em node_modules\.bin, perfil tv. Não duplique dependências. Leia as variáveis persistentes com [Environment]::GetEnvironmentVariable('NOME','User').

- LG_WEBOS_HOST, LG_WEBOS_PORT, LG_WEBOS_USERNAME e LG_WEBOS_DEVICE identificam o destino. O cadastro da CLI usa o alias normalizado e é localizado pelo endereço, porta e usuário. Nunca use o dispositivo padrão como substituto automático.
- LG_WEBOS_PASSPHRASE é uma SecureString serializada com DPAPI. Priorize o cadastro existente e as chaves já pareadas do Dev Manager. Os scripts reutilizam a sessão cadastrada na CLI sem recuperar a senha.
- Somente em um pareamento oficial necessário e autorizado, use ConvertTo-SecureString no mesmo usuário e a entrada padrão redirecionada de ares-novacom --getkey, aguardando o prompt e suprimindo a saída. Não use argumentos para a senha, histórico, transcrição, modo verbose, temporários ou tentativas repetidas. Preserve o cadastro anterior. Proteja o armazenamento próprio da CLI.
- Nunca exponha variáveis, chaves privadas, saídas brutas de ares-setup-device, IP doméstico, MAC, serial, valores de preferências ou dados pessoais. Use somente métricas e campos permitidos nos relatórios.

## Fluxo em scripts/tv

- Test-TVConnection.ps1 verifica o perfil e confirma o modelo pela CLI. Get-TVInfo.ps1 consulta sistema, armazenamento, memória e listas de aplicativos.
- npm.cmd test executa os testes locais. Somente quando autorizado a recompilar, Build-TVApp.ps1 chama npm.cmd run pack, que recria dist e apaga medições anteriores. Preserve evidências fora de dist antes de compilar.
- Test-TVPackage.ps1 verifica SHA256 aprovado, datas, control e appinfo.json internos. Uma compilação diferente requer revisão do hash e da versão autorizados. Não atualize o hash automaticamente para contornar divergências.
- .\scripts\tv\Deploy-TVApp.ps1 valida o IPK existente, verifica identidade, versão e espaço para nova instalação, instala se ausente e confirma execução. Não compila. Diante de conflito, preserve o aplicativo. Uma versão já instalada é identificada por ID, título e versão, sem prova de igualdade binária no dispositivo.
- Install-TVApp.ps1, Start-TVApp.ps1, Stop-TVApp.ps1 e Get-TVAppStatus.ps1 permitem operações individuais. Encerre o aplicativo apenas quando autorizado.
- Test-TVStability.ps1 acompanha uma execução já aberta por 30 minutos reais. Deploy-TVApp.ps1 -Stability também fecha e reabre o Launcher e compara em memória a preferência principal. Deixe o app aberto após a homologação.
- Os registros JSONL em dist/tv usam horários UTC. Cruze estado, PID, CPU, memória, heap e erros do inspetor. Uma lacuna de rede não comprova queda do app. Valide visualmente foco, controle remoto, áudio, fundos e navegação. Consulte docs/VALIDACAO-P02.md para a homologação física.
