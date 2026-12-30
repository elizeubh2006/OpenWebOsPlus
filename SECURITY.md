# Segurança

Antes de publicar, habilite no GitHub a comunicação privada de vulnerabilidades, secret scanning e push protection. Use Security > Report a vulnerability para relatos. Se indisponível, peça em issue apenas um canal privado. Não publique detalhes sensíveis.

- Trate o frontend, IPKs, histórico Git, logs e artefatos como públicos. Nunca inclua tokens, segredos OAuth, URLs assinadas, dados da TV, endereços de casa, capturas reais ou fotos pessoais. Exemplos devem ser fictícios.
- No futuro use dotnet user-secrets em desenvolvimento para separar configuração do código e cofre protegido em produção. Cada instalação registra seus próprios clientes OAuth. Nunca usar chaves comuns embutidas. Validar estado OAuth e PKCE quando suportado. Proteger tokens em repouso. Redigir logs e revogar sessões.
- A CI de PR não precisa de secrets. Não execute código de forks com credenciais, pull_request_target ou runners da rede da TV. Revise mudanças em workflows e fixe ações por SHA.
- Antes de cada push, revise git status --short e git diff --cached. Use um scanner local como Gitleaks também no histórico. A lista de exclusão e a proteção de push são parciais.
- Em vazamento, revogue e rotacione imediatamente, investigue usos, remova de código, histórico e artefatos e avise os afetados. Apagar só o último commit não resolve.
