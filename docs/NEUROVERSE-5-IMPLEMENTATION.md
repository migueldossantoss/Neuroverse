# Neuroverse 5.0 — início da implementação

## Auditoria inicial (branch main, 12/12/2026)
- O projeto atual **não** usa Next.js, NestJS ou Prisma: é uma aplicação HTML/CSS/JS com servidor Node.js e PostgreSQL. Migrar tudo de uma vez elevaria o risco.
- O projeto já contém PWA, manifesto, service worker, páginas de diário, perfil e videoteca, testes Node e um projeto Android Gradle. Preservar os módulos existentes.
- O documento `docs/NEUROVERSE-5.md` já descreve funcionalidades anteriores com o nome 5.0; esta iniciativa trata especificamente da **nova interface e acessibilidade sensorial**, sem apagar esse histórico.
- O README informa que o Android offline e a conta Web ainda não têm sincronização automática; não prometer sincronização antes da implementação.
- Não assumir que o APK de teste mais recente foi publicado: fluxo de release deve ser verificado separadamente.

## Fase 1 — fundação sensorial (esta branch)
- Adicionar `web/sensory-engine.js` como módulo independente, sem dependências e sem alterações de banco.
- Adicionar testes para normalização, limites, armazenamento indisponível e preferência do sistema por redução de movimento.
- Os perfis são preferências de apresentação, **não** diagnósticos.
- **Ainda não integrado à interface principal**: nenhuma mudança visual em produção até revisão de estilos, armazenamento e fluxos de usuário.

## Próximas entregas
1. Inventariar os seletores CSS, temas e persistência de preferências atuais, evitando conflitos.
2. Integrar tokens CSS e inicialização precoce do Sensory Engine à página principal.
3. Construir painel de preferências com teclado, leitores de tela e contraste WCAG 2.2 AA.
4. Realizar testes automatizados e manuais Web/Android; somente então considerar merge/deploy.
5. Auditar privacidade do diário, IA e fluxo de download Android antes de ampliar a arquitetura.

## Verificação local
```bash
cd web
npm test
```
O novo módulo usa somente APIs JS padrão e pode ser testado sem PostgreSQL.
