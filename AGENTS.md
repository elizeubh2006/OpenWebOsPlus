# Open WebOS Plus

- Use Open WebOS Plus na interface e na documentação. Para identificadores técnicos use open-webos-plus. Mantenha o texto de interface em português brasileiro.
- Consulte README.md e docs/ROADMAP.md. Trabalhe em uma tarefa por vez. Comece por P01, teste o que estiver disponível e separe resultados simulados de validação em TV física.
- Preserve a navegação por setas, OK e Voltar, o foco visível e a compatibilidade com Chromium 68. O painel deve abrir sem conta e sem rede. Evite dependências e não exija root.
- Não inclua dados pessoais, tokens, credenciais, IPs da rede doméstica ou capturas reais. Use dados fictícios nos testes. Revise SECURITY.md antes de alterar integrações.
- Evite comentários de histórico ou de migração. Preserve licenças, avisos e atribuições exigidos por terceiros. Registre origem e licença de novas dependências.
- Execute node --test tests/panel.test.js e atualize a documentação ao alterar comportamento. Informe arquivos alterados, testes e pendências. Não publique alterações sem solicitação.
