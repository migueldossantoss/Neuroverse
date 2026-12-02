# Neuroverse 5.0 — homologação

Novos módulos de registros privados: sono, hiperfoco, emoções, trabalho, estudos, saúde (sem alarmes), diário, plano de apoio, contatos, decisões, prática de comunicação, dados manuais de relógio e caderno de pesquisa. Perfil descritivo de 30 dias. Preferências visuais locais. Os registros novos reutilizam notes; não há migração nem alteração de credenciais. Não constituem prontuário ou diagnóstico.

IA opcional: configure NEUROVERSE_OLLAMA_URL (origem de um servidor Ollama privado acessível ao backend, preferencialmente HTTPS) e NEUROVERSE_OLLAMA_MODEL. Não exponha um Ollama sem autenticação à internet. Nenhuma integração externa por padrão, sem custos contratados. Somente mensagem digitada e autorizada, sem histórico ou registros automáticos. O provedor pode reter mensagens conforme sua configuração. Leitura de voz depende do navegador. Não há entrada por voz, memória de conversa, sensores automáticos, GPS colaborativo, envio de mensagens, integração de agenda, pesquisa compartilhada, backups configurados ou assinatura definitiva de APK. Esses itens exigem projeto, consentimento e homologação separados.

Testar: cd web && npm test. Testar manualmente duas contas, criação de notas, gravação, atualização, conflitos, exportação, modo local, aparência e IA antes de produção. Não usar dados de saúde reais em homologação.
