# Neuroverse 4.0 — Conta Google e PostgreSQL

15 módulos da versão 3.1 preservados, incluindo identidade visual com laço e quebra-cabeças. O modo local continua independente. O modo conta requer hospedagem HTTPS, configuração Google e PostgreSQL. Não é um dispositivo médico.

## Executar localmente (Ubuntu ou Windows)
1. Instale Node.js 22+ e PostgreSQL. Crie um banco e um usuário exclusivo com permissão de criar tabelas nesse banco. Alternativamente, use um PostgreSQL já disponível.
2. No Google Auth Platform (https://console.cloud.google.com/auth/clients), configure a marca/tela de consentimento e crie um cliente OAuth do tipo Aplicativo da Web. Cadastre `http://localhost:8080/auth/google/callback` nos URIs de redirecionamento. Em modo teste, inclua os e-mails de teste na audiência. Para público geral, revise as exigências de publicação do Google.
3. Em `web/`, copie `.env.example` para `.env`, configure a URL do banco, o ID e segredo do cliente Google e a chave de criptografia (gere com `openssl rand -base64 32`). Não envie `.env` ao GitHub. A chave deve ser preservada com backup seguro: perdê-la torna os registros ilegíveis.
4. Execute `npm install` e `npm start`. O servidor cria as tabelas automaticamente e verifica as variáveis. Abra `http://localhost:8080`.
5. Clique Minha conta > Entrar com Google. Autorize o armazenamento para usar a conta. Registros locais só são copiados se houver confirmação explícita e a conta estiver vazia. Não cole credenciais no navegador ou chat.

## Render (sem criação automática de recursos)
- Envie a pasta do projeto para seu GitHub. Crie um Web Service Docker, Root Directory `web`, Dockerfile `./Dockerfile`, e PostgreSQL separado na mesma região. Use a URL interna do banco. Verifique preços, prazos de retenção e limites antes de contratar qualquer plano.
- Configure no Environment `APP_ORIGIN` com a URL HTTPS real, sem barra final; `DATABASE_URL`; `GOOGLE_CLIENT_ID`; `GOOGLE_CLIENT_SECRET`; `DATA_ENCRYPTION_KEY`. Health Check Path: `/healthz`.
- Cadastre no cliente Google o redirect URI exato `https://SEU-DOMINIO/auth/google/callback` (substitua SEU-DOMINIO pelo endereço real). Não use o exemplo literalmente.
- Ative o serviço. Teste com duas contas diferentes, login/logout, recarga em outro dispositivo, alteração simultânea, modo local, exclusão e exportação. Instale a PWA pelo menu do navegador depois de verificar o serviço HTTPS.

## Android
O APK mantém os módulos offline e abre a versão hospedada no navegador externo para login Google (não usa OAuth dentro do WebView). Não há sincronização do WebView local com a conta automaticamente; os espaços são separados. Use o PWA instalado para acesso conectado em todos os aparelhos. Para habilitar o botão Conta Google no APK, informe a origem HTTPS da sua implantação: em `android/`, execute `gradle :app:assembleDebug -PneuroverseCloudUrl=https://SEU-DOMINIO` com Gradle 8.9, JDK 17 e SDK 35. No Android Studio, configure `neuroverseCloudUrl` no `gradle.properties` ou nas propriedades Gradle. O APK offline continua sem permissão de internet. Não foi compilado neste ambiente. O workflow Android existente gera APK de teste (sem URL por padrão).

## Dados e segurança
- OAuth 2.0 com state, PKCE, escopos openid/email/profile e identidade Google por sub verificado no endpoint UserInfo. Não solicita acesso ao Gmail, Drive ou senha Google; não persiste tokens do Google. Cookies de sessão HttpOnly/SameSite e Secure em HTTPS; hashes de sessão, duração de sete dias, controle de origem para mutações e queries parametrizadas.
- PostgreSQL: `accounts` armazena perfil, consentimento, conteúdo criptografado e revisão; `sessions` armazena hashes de sessão. Cada registro pertence exclusivamente à conta autenticada. AES-256-GCM protege o conteúdo pessoal no banco; nome/e-mail e metadados de autenticação não são cifrados pelo aplicativo. Não é criptografia ponta a ponta. Administradores com acesso à chave podem decifrar os registros.
- Auto-salvamento quando a conta é aberta; dados pendentes ficam na memória, não em cache compartilhado. Se houver falha, use Sincronizar agora ou exporte. Em conflito, exporte a versão atual antes de atualizar do servidor; não há merge automático. Ao fechar, alterações ainda pendentes podem ser perdidas. Modo local não tem criptografia própria. Exclusão no servidor elimina conta e sessões; política de backups deve ser definida antes de produção.
- Antes de coletar dados reais: revise LGPD, aviso de privacidade, base legal e consentimento, retenção/backup, controle de acesso operacional, limites de requisições, acessibilidade e segurança. Não publique para público amplo sem homologação. Teste a conexão PostgreSQL e o fluxo OAuth real; não foram executados neste ambiente. A validação local cobre sintaxe e testes unitários de criptografia/validação, não auditoria de produção.

Documentação: https://developers.google.com/identity/protocols/oauth2/web-server?hl=pt-br e https://render.com/docs/postgresql-creating-connecting
