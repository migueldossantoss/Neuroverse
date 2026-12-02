# Neuroverse 6–10 — protótipo incremental

Versão 6: conversa em memória da sessão, até quatro mensagens de contexto mediante autorização por envio, limpeza e leitura em voz alta. Sem memória persistente, sem voz de entrada e sem provedor ativado. Configure NEUROVERSE_OLLAMA_URL e NEUROVERSE_OLLAMA_MODEL; se usar gateway autenticado HTTPS, NEUROVERSE_OLLAMA_TOKEN é opcional e deve ficar no ambiente do backend. Não exponha Ollama publicamente; use rede privada ou gateway com autenticação. Não há provedor configurado automaticamente.

Versão 7: análise descritiva diária, janelas de 7/30 dias e comparação de médias, sem predição clínica, aprendizado de máquina treinado ou gêmeo digital validado.

Versão 8: importação manual de JSON padronizado, não arquivo nativo Samsung Health. Formato: [{"date":"2026-12-01","metric":"sleep_minutes","value":420}]. Indicadores: sleep_minutes, steps, resting_heart_rate, active_minutes. Até 100 itens por importação. Integração real com Health Connect/Wear OS exige módulo Android, permissões e teste físico; não está concluída.

Versão 9: atlas sensorial privado com coordenadas aproximadas informadas manualmente, link externo OpenStreetMap, exportação de evento .ics. Sem coleta de GPS, publicação colaborativa, mensagens automáticas ou sincronização Google Agenda.

Versão 10: exportação de resumo pessoal agregado, sem datas individuais ou textos livres, mínimo de cinco dias. Não garante anonimato, não recruta participantes nem transmite a pesquisadores. Pesquisa colaborativa depende de protocolo e consentimento específico, avaliação ética e governança de dados.

Compatibilidade: dados adicionais usam notas existentes; sem migração de banco ou novos serviços. O APK continua na versão Android 4.0 de teste; o código web 10 não foi incorporado aos assets nativos. Não se deve prometer atualização APK 10. Testar duas contas, consentimento, sincronização, renderização, acessibilidade, importação e modelo real antes de produção. Não inserir dados sensíveis reais em homologação.
