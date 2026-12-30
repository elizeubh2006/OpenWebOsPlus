# Etapa 02 — Homologação física parcial

30/12/2026, horário de Brasília. [Medições com horários em UTC](medicoes-p02.csv). Campos vazios indicam ausência de leitura. Contadores de erros são acumulados por conexão.

## Resultado

O Open WebOS Plus 1.0.0 foi instalado e iniciado na LG 50UN8000PSD. A última medição de estado, às 15h39min48s, confirmou o app ativo. Os monitores foram encerrados a pedido do usuário e o Launcher ficou aberto.

- A CLI local @webos-tools/cli 3.2.5, perfil tv, não tinha o cadastro do destino. A chave do Dev Manager não autenticou. O pareamento oficial via ares-novacom funcionou com entrada padrão protegida. O cadastro próprio da CLI guarda os dados de autenticação fora do repositório. Não compartilhar o arquivo de configuração.
- Firmware 04.64.00, SDK 5.6.2, placa K6LP_ATSC_BR, armv7l e Chromium 68.0.3440.106. O usuário informou webOS 5.6.2-21. Não foi possível confirmar o sufixo pela CLI. Memória total de 1.117.824 KB e disponível de 223.824 KB antes da instalação. Espaço livre de 871.020 KB antes e 853.820 KB depois.
- O inventário de desenvolvimento estava vazio. Após a instalação, a CLI listou somente io.github.elizeubh2006.openwebosplus. ID, versão, datas e metadados internos conferidos. SHA256 aprovado 2C7B469D8E054D54D629DD533B99DB03F7E447B2DEC5742614AE071526097803. Não houve recompilação, reinstalação, alteração do Launcher, da Home ou de segurança.
- Encerramento e reabertura confirmados. A comparação em memória da configuração principal foi idêntica. A página ficou visível em 1920×1080. Oito imagens iniciais sem falhas e elemento de áudio carregado. Os 35 testes locais passaram. O jsdom não reproduz mídia real.

## Estabilidade

1. Primeiro ensaio a partir de 15h03. A página deixou de estar visível no minuto 21. Faltaram leituras nos minutos 22 e 23. No minuto 24 a CLI indicou ausência do app e uma nova consulta confirmou. A causa permanece indeterminada. Não houve exceção JavaScript observada antes da perda do inspetor. O pico medido foi 148.996 KB, com queda posterior.
2. Após reabertura, das 15h28 às 15h39, foram medidos 11 minutos completos com o mesmo PID em 23 leituras contínuas. CPU média de 2,97%, pico de 11,98%. Memória de 27.860 a 147.984 KB, terminando em 116.192 KB. A inspeção complementar começou às 15h31. Última resposta em 27 ms e nenhuma exceção JavaScript observada nessa conexão.

Nenhum ensaio completou 30 minutos. O segundo terminou por solicitação do usuário. As medições não permitem concluir sobre vazamento de memória. Houve timeouts intermitentes em consultas individuais. A coleta contínua de recursos e o inspetor forneceram evidências independentes.

## Correções recomendadas

1. Em src/js/compat.js, avaliar XMLHttpRequest para recursos locais. Houve cinco falhas de fetch com file:// nos manifestos de fundos e músicas. A leitura diagnóstica dos dois JSONs via XMLHttpRequest funcionou com status 0.
2. Em src/js/settings.js, prever alternativa local para as miniaturas remotas. No primeiro ensaio, 27 imagens do Unsplash falharam e o console registrou 54 ERR_CERT_INVALID. Investigar compatibilidade da cadeia de certificados sem desativar validações. O relógio estava alinhado ao computador.
3. Verificar manualmente controle remoto, foco, Voltar, som, fundos e retorno após alternar aplicativos. Investigar a saída do primeiro ensaio se voltar a ocorrer.

## Automação

Consulte AGENTS.md e scripts/tv. O comando .\scripts\tv\Deploy-TVApp.ps1 foi testado com a versão presente e evitou reinstalação. O parâmetro -Stability é opcional. A instalação inicial usou diretamente a CLI oficial. Os scripts de compilação e o ciclo automatizado completo de 30 minutos não foram executados até o fim nesta etapa. Nenhuma dependência adicionada, commit ou publicação.
