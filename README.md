# Open WebOS Plus

Uma tela para escolher o que assistir, conferir a previsão do tempo e configurar qual aplicativo abrir quando a TV liga.

**0.1.0-alpha.1** · Interface em português · Alvo inicial de compatibilidade — webOS TV 5.x

Projeto comunitário independente, sem vínculo com a LG. O painel roda no navegador e mantém a interface do sistema intacta. Para experimentar o relógio e a previsão, basta um computador com Python 3. Para automatizar a inicialização de aplicativos é preciso ter o Home Assistant conectado à TV.

## Primeiro teste

1. Inicie o servidor local seguindo as instruções abaixo.
2. Em **Configurar**, escolha uma cidade e salve. Confira o nome do município e a previsão de hoje.
3. Use as setas e Enter para consultar os atalhos de YouTube, Netflix e LG Content Store.
4. Atualize a página e confirme que as preferências foram preservadas.

## Próximas entregas

A primeira onda prioriza controle remoto, favoritos e abertura dos aplicativos. Depois entram o painel pelo celular, os provedores de dados configuráveis e a galeria familiar. Acompanhe o [planejamento por ondas](docs/ROADMAP.md).

## Experimente no Windows

Com Python 3 instalado, abra o PowerShell na raiz do projeto.

~~~powershell
python -m http.server 8080 --bind 127.0.0.1 --directory web
~~~

Abra http://127.0.0.1:8080 no computador. Use as setas e Enter. Em **Configurar**, informe uma cidade e confira o estado exibido. A busca usa o primeiro resultado. Para testar pela TV na mesma rede privada, troque 127.0.0.1 pelo IPv4 local do PC no comando e no endereço. Sirva apenas web, libere apenas a rede privada local e encerre com Ctrl+C. Não publique essa porta na internet.

## O que funciona

- Relógio e data do dispositivo. A previsão consulta o Open-Meteo ao salvar, abrir e a cada 30 minutos. Sem cidade, nenhuma consulta. O provedor recebe a cidade e as coordenadas aproximadas resultantes. Limpar o campo e salvar desativa a consulta.
- Os cartões ensinam a abrir os apps e a loja pelo controle. Ainda não enviam comandos à TV. Nenhum app é instalado, removido ou substituído.
- Configurar gera YAML para inicialização via Home Assistant. A preferência e a cidade ficam no navegador. Não há sincronização PC/TV, logins ou servidor de produção.

## Início automático opcional

1. Em uma máquina que permaneça ligada, ative a integração [LG webOS TV](https://www.home-assistant.io/integrations/webostv/) e aceite o pareamento na TV.
2. Confira o identificador da entidade e os nomes disponíveis em source_list. Teste manualmente media_player.select_source antes de automatizar.
3. No painel no PC, selecione o app e copie o YAML. Substitua as duas ocorrências de media_player.sua_tv e ajuste o nome da fonte conforme sua TV. Cole no editor YAML de uma automação nova e salve. Para trocar o app edite a mesma automação.
4. Teste três ciclos reais. Se a TV não passar pelo estado on ou as fontes demorarem, registre a sequência de estados antes de ajustar. Desative a automação para reverter. O botão Home continua sendo o da LG.

## Desenvolvimento

Execute **node --test tests/panel.test.js** com Node 22 ou superior para testes unitários com rede e DOM simulados. Node não é necessário na TV. Testes opcionais de navegador, em ambiente virtual de Python, usam **python -m pip install playwright**, **python -m playwright install chromium** e **python -m unittest discover -s tests -v**. A CI executa apenas os unitários.

Consulte [ondas e issues](docs/ROADMAP.md), [segurança](SECURITY.md) e [contribuições](CONTRIBUTING.md). Licença Apache-2.0 para o código próprio. Nomes comerciais pertencem aos respectivos titulares. Dados de previsão por [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), temperaturas arredondadas. Consulte [termos e cotas](https://open-meteo.com/en/terms) antes de distribuir um serviço ou usar comercialmente.
