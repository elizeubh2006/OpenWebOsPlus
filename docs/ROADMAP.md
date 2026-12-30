# Open WebOS Plus — plano de entregas

Use um milestone por onda. Crie uma issue por linha numerada e registre evidência sem dados reais. A meta é uma tela rápida sem publicidade própria. Não prometemos acelerar o firmware ou substituir a Home.

## 1 · Painel e aplicativos (v0.1)

1. **P01 — Testar no aparelho antes de expandir.** Navegador webOS 5.x e PC. Medir tempo até o primeiro foco em três aberturas e após 30 minutos. Validar setas, OK, Voltar, entrada de texto, persistência, legibilidade a distância, falta de internet e retorno dos apps. Se o navegador não suportar AbortController, adicionar fallback. Registrar resultados e versão sem identificadores.
2. **P02 — Clima.** Verificar HTTPS real, atribuição, cidades homônimas e perda de rede. Acrescentar escolha entre resultados, atualização manual com intervalo mínimo e última leitura com horário e aviso de desatualização. Hoje só o primeiro resultado é usado.
3. **P03 — Favoritos.** Permitir ocultar e reordenar apps. Testar atalhos numéricos. Manter a loja LG para instalação e direitos de uso. Se ela aparecer como fonte controlável, testar abertura e voltar. Caso contrário, manter instruções. Não redistribuir pacotes comerciais.
4. **P04 — Automação.** Testar YAML em três ciclos, com YouTube e Netflix instalados e ausentes, e com Home Assistant desligado. Não interromper reprodução iniciada pelo usuário. Confirmar retorno ao padrão ao desativar.
5. **P05 — Abrir apps pelo painel.** Provar a troca de fonte pelo Home Assistant antes de escrever a ponte local. Expor somente comandos de favoritos em lista permitida, com autenticação por aparelho e confirmação de pareamento. Nenhum token do Home Assistant no JS. Se o controle estiver indisponível, oferecer atalhos manuais.

Pronto para v0.1 quando P01 a P04 estiverem validados e P05 tiver modo integrado testado ou limitação registrada como modo manual. A entrega inicial é um protótipo.

## 2 · Configuração e extensões

6. **P06 — API opcional ASP.NET Core .NET 10.** Servir o painel e a API na mesma origem. SQLite para preferências, PWA para celular, pareamento descartável, sessões revogáveis e SignalR somente para avisos. Testar dois usuários sem acesso cruzado.
7. **P07 — Provedores.** Contrato de clima v1 com local, temperatura em Celsius, mínima, máxima, instante UTC e atribuição. Open-Meteo por padrão. Provedores próprios cadastrados pelo administrador, HTTPS e hosts permitidos, nunca JavaScript remoto. Bloquear redirecionamentos, redes internas e metadados de nuvem para fontes externas. Limitar tempo e tamanho, validar esquema e renderizar texto puro. Manter o conector local da TV separado.
8. **P08 — Instalação webOS.** Avaliar empacotamento IPK e duração do Developer Mode. Não depender de sessão de desenvolvimento para uso diário. Medir novamente o tempo até o foco.

## 3 · Fotos e vídeos

9. **P09 — OneDrive.** Microsoft Graph, OAuth delegado Files.Read e pastas explicitamente escolhidas. A permissão pode abranger mais do que as pastas exibidas. Implementar paginação, miniaturas, URLs temporárias e revogação. Testar vídeo curto, avanço e formato incompatível. Não baixar a biblioteca inteira.
10. **P10 — Google Fotos.** Validar elegibilidade, termos e cotas da Ambient API para álbuns autorizados e Picker para seleção manual. Fazer prova de vídeo separada. Não assumir catálogo completo, URL permanente ou permissão para misturar conteúdos dos dois serviços. Remover cache ao desconectar.
11. **P11 — Privacidade.** Galeria desligada por padrão. Testar modo visitante, expiração, troca de conta, exclusão e recuperação de falha. Nenhuma foto pessoal nas fixtures.

## 4 · Comunidade

12. **P12 — Catálogo de widgets.** Manifestos versionados e revisados, permissões mínimas, desativação e reversão. Separar widgets de apps comerciais. Avaliar TMDB e suas atribuições antes de integrar.
