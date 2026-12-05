# PRD — Portfólio Engendrar: cursor, WhatsApp e qualidade web

> Status: PRD v1.1 aprovado formalmente pelo Project Owner em 2026-12-05, com o plano de arquitetura/sprint aprovado. O adendo operacional `NUMERO_WHATSAPP` foi incorporado à implementação e está registrado na seção 0. O escopo funcional está entregue; a produção permanece **BLOCKED** pela validação efetiva dos cabeçalhos/CSP/controles da Vercel, pela ausência de dados de campo/dispositivos físicos, pela configuração da variável na Vercel e pela falta de autorização de commit/push/deploy.
> Limite das autorizações: Sprint 1 cobriu baseline/inventário/base de testes; Sprint 2, somente o cursor convencional; Sprint 3, somente o CTA de WhatsApp; Sprint 4, investigação e correções de performance/segurança baseadas em evidência conforme plano aprovado; Sprint 5, documentação bilíngue e revisões de prontidão. Não houve deploy, commit ou push.
> Versão: 1.2 (v1.1 aprovado + adendo `NUMERO_WHATSAPP`)
> Data original: 2026-12-04
> Última atualização: 2026-12-05
> Fonte primária: prompt refinado aprovado pelo usuário.
> Artefato: `PRD.md` na raiz, conforme solicitado. O `docs/PRD.md` existente registra um escopo anterior de performance e não foi sobrescrito.
> Nota de reconciliação (2026-12-05): o checklist abaixo separa **concluído local**, **bloqueado por plataforma**, **bloqueado por evidência externa** e **não autorizado**. Referências históricas a `51/51` e LCP 2,104 s foram preservadas; a árvore atual do PRDv2 registra `npm test` 63/63 e Lighthouse mobile 97 / LCP 2,478 s.

## Convenções de evidência

- **Observado:** confirmado nos arquivos ou nas referências inspecionadas.
- **Derivado:** conclusão apoiada por fatos observados, mas não validada com usuários.
- **Proposto:** recomendação deste PRD, ainda sujeita à aprovação do responsável.
- **Não verificado:** depende de execução, acesso ou confirmação externa.

Este documento define resultados e critérios de produto. As Sprints 1–5 foram executadas sob autorizações explícitas e limitadas, seguindo deltas registrados em `docs/ARCHITECTURE.md` e `docs/SPRINTS.md`; isso não aprova o restante do PRD. Detalhes e planos para trabalho futuro nesses artefatos devem ser revisados e aprovados antes de cada nova implementação.

## 0. Estado atual reconciliado (2026-12-05)

Este resumo prevalece sobre descrições históricas das seções 1–6 quando elas retratam o estado anterior aos follow-ups. O histórico foi preservado para rastreabilidade.

- **Entregue localmente:** cursor nativo; um único botão flutuante de WhatsApp com ícone + texto e endpoint `/api/whatsapp` que lê `NUMERO_WHATSAPP`; `@gltf-transform/cli` 4.5.1; headers de segurança e CSP em `Report-Only`; hero responsivo de 960 px para mobile; documentação bilíngue e ADRs.
- **Evidência atual:** `npm test` 63/63; browser checks de home, contato, WhatsApp e foco passaram em desktop e mobile; Lighthouse accessibility 100/100; performance mobile 97 / LCP 2,478 s / CLS 0 / TBT 0 / 198,2 KB; desktop 100 / LCP 0,603 s / 237,4 KB; `npm audit` com 4 advisories moderados (0 altos/críticos).
- **Segurança:** o harness local que aplica `vercel.json` não registrou violações CSP no carregamento inicial nem em um viewer 3D; `connect-src blob:` foi necessário para o Draco. A resposta efetiva da Vercel ainda não foi observada.
- **Ainda bloqueado:** validação efetiva de headers/CSP/WAF/rate limit/logs na Vercel; configuração e validação de `NUMERO_WHATSAPP` em preview; dados de campo/CrUX/RUM e dispositivos físicos; commit/push/deploy não autorizados. O LCP mobile histórico de 2,104 s tem exceção temporária aprovada em 2026-12-05, condicionada aos testes do responsável; a árvore modular atual mede 2,478 s e a meta de 2,0 s não foi atingida.
- **Não afirmado:** disponibilidade do serviço WhatsApp em aplicativos reais; equivalência entre o laboratório local e produção; cobertura E2E integrada dos scripts Playwright.

## 1. Visão geral, objetivos, usuários e escopo

### 1.1 Visão geral

O Portfólio Engendrar é um site institucional público para apresentar serviços e projetos de engenharia mecânica e receber contatos comerciais. O escopo proposto inclui um cursor convencional, um caminho claro de contato via WhatsApp e uma revisão com evidências de performance, segurança e acessibilidade, documentando os resultados em português brasileiro e inglês americano. A mudança de cursor e o CTA de WhatsApp foram executados nas Sprints 2 e 3, cada uma sob autorização limitada; o PRD como um todo continua em rascunho.

**Contexto observado antes da Sprint 2:** site de uma página em HTML, CSS e JavaScript ESM, sem framework frontend ou etapa de build declarada. A home tem hero estático, navegação por âncoras, seção de projetos, formulário de contato e função serverless existente para e-mail. Antes da Sprint 2, a engrenagem era criada por `assets/js/cursor.js` e `assets/css/cursor.css`, inicializada em `assets/js/main.js` e vinculada em `index.html`, ocultando o cursor nativo. A Sprint 2 removeu essa implementação; no estado anterior às Sprints 3–5, o cabeçalho levava a `#contato` e não havia link para WhatsApp no HTML inspecionado. O estado atual, com o botão flutuante, está na seção 0.

### 1.2 Problema e oportunidade

1. Antes da Sprint 2, o cursor de engrenagem ocultava o cursor do sistema em parte da página e exigia código, estilos e ciclo de animação próprios. A Sprint 2 removeu esse comportamento e restaurou o cursor nativo, evitando substituir as preferências do sistema operacional.
2. A página oferece formulário de e-mail, mas não um acesso direto ao WhatsApp; visitantes que preferem esse canal precisam procurar outro meio de contato.
3. Há registros locais anteriores de otimização e validação de Three.js. A Sprint 1 capturou cinco execuções Lighthouse locais por perfil, mas não há medição de produção nem dados de campo fornecidos para este escopo. Os resultados de laboratório não são Core Web Vitals reais.
4. A alteração precisa preservar o visual industrial premium, as funções já existentes e a experiência em teclado, toque, leitores de tela, dispositivos móveis e desktop.

### 1.3 Usuários e partes interessadas

| Perfil | Necessidade | Base da definição |
| --- | --- | --- |
| Visitante / potencial cliente | Entender os serviços e projetos e encontrar rapidamente uma forma de solicitar orçamento. | Derivado do conteúdo público e da solicitação de contato comercial; não há pesquisa de usuários fornecida. |
| Pessoa que prefere WhatsApp | Abrir uma conversa com o número informado e uma mensagem preparada, podendo revisar e enviar por decisão própria. | Requisito explícito do prompt. |
| Pessoa que navega por teclado ou leitor de tela | Descobrir, focar e ativar o contato, mantendo ordem de leitura, nome acessível e foco visível. | Requisito explícito de acessibilidade. |
| Pessoa em dispositivo móvel ou com movimento reduzido | Usar contatos e conteúdo sem depender de hover, WebGL ou animação do cursor. | Requisito explícito do prompt e da experiência responsiva existente. |
| Responsável pelo site | Confirmar o número, revisar os achados e aprovar documentação e eventual publicação. | Parte interessada operacional; a identidade e o aceite do responsável não foram informados. |

### 1.4 Objetivos

- Remover a aparência de engrenagem sem deixar a interface sem cursor funcional; a recomendação é usar o cursor nativo do sistema operacional.
- Tornar o WhatsApp uma alternativa clara ao formulário existente, usando exatamente o telefone e a mensagem aprovados.
- Medir performance separadamente em mobile e desktop antes e depois, quando o ambiente permitir, sem prometer ganhos ou estimar notas.
- Revisar segurança na superfície afetada e em configurações relevantes, corrigindo apenas problemas confirmados dentro do escopo.
- Entregar documentação técnica bilíngue, consistente com a implementação e com as verificações realmente executadas.

### 1.5 Escopo

#### Incluído na primeira entrega

- Remoção da implementação de cursor em engrenagem, dos estilos e do inicializador que se tornarem comprovadamente desnecessários.
- Restauração dos estados de cursor convencionais para links, botões, campos de texto e controles indisponíveis, preservando o cursor nativo.
- Um único caminho de WhatsApp: botão flutuante fixo no canto inferior direito, com ícone + texto `WhatsApp`, sempre visível durante o scroll (decisão de 2026-12-05). Ele é complementar ao formulário e ao CTA do cabeçalho que aponta para `#contato`; a versão inline da Sprint 3 fica registrada como histórico.
- Link `wa.me` com o número internacional informado e mensagem pré-preenchida corretamente codificada.
- Verificações automatizadas e manuais proporcionais, revisão de performance mobile/desktop e revisão de segurança da arquitetura real.
- Um novo documento técnico em PT-BR e EN-US, com resultados, limitações e comandos reais.

#### Fora do escopo

- Reescrever o site em outro framework, criar uma aplicação adicional, banco de dados, CMS, contas, autenticação ou novo endpoint de contato.
- Integrar WhatsApp Business API, chatbot, automação, disparo de mensagem, CRM, analytics ou rastreamento de cliques.
- Afirmar que o número existe, pertence à empresa ou está habilitado no WhatsApp Business sem confirmação do responsável.
- Remover os previews 3D, os modelos GLB ou outras funcionalidades existentes sem evidência e aprovação específica.
- Redesenhar a identidade visual, substituir a paleta aprovada ou adicionar dependências visuais sem necessidade demonstrada.
- Testes invasivos em serviços externos, alteração de dados de produção, publicação, deploy, commit ou push.
- Reutilizar código, assets, dados ou dependências do projeto SCSI (análise na seção 3.4).
- Alterar o LF Engineering Framework externo.

### 1.6 Indicadores de sucesso

| Indicador | Critério de sucesso | Observação |
| --- | --- | --- |
| Cursor | Não há engrenagem ativa nem regra que esconda o cursor nativo; links/botões, campos editáveis e estados indisponíveis conservam semântica de cursor adequada. | Verificado por teste automatizado no navegador e revisão visual. |
| WhatsApp | O botão usa `/api/whatsapp`; o endpoint lê `NUMERO_WHATSAPP`, valida os dígitos e redireciona para `wa.me` com a mensagem decodificada exata `Olá, gostaria de solicitar um orçamento!`. | Validar o endpoint e o formato do redirecionamento; não enviar mensagem nem testar o número contra o serviço real. |
| Acessibilidade | A chamada é alcançável por teclado, tem nome compreensível, foco visível, contraste adequado e não depende de hover. | Avaliar os componentes alterados; não é certificação de conformidade integral do site. |
| Performance | Há evidência comparável, separada por perfil mobile e desktop, ou uma limitação e alternativa documentadas. | Nenhuma nota ou melhora é presumida. Laboratório e campo são reportados separadamente. |
| Segurança | Achados confirmados têm correção, recomendação ou bloqueio registrado; segredos e dados pessoais não são expostos. | Revisão delimitada, não garantia de segurança completa. |
| Documentação | O documento PT-BR/EN-US tem conteúdo equivalente, descreve o estado real e não declara testes não executados. | A decisão de rastrear documentos em `docs/` precisa ser resolvida (seção 7). |

Não será introduzido rastreamento de conversão nesta versão. A efetividade comercial do novo contato não poderá ser inferida sem pesquisa ou medição aprovada.

## 2. Requisitos funcionais e não funcionais

### 2.1 Requisitos funcionais

| ID | Prioridade | Requisito testável |
| --- | --- | --- |
| RF-001 | Alta | A interface usará cursor convencional e utilizável. **Proposta:** remover o cursor customizado e manter o cursor nativo, em vez de desenhar uma cópia do ponteiro. |
| RF-002 | Alta | A engrenagem não será renderizada nem inicializada. Remover CSS, script, tokens e referências somente após verificar todas as referências no projeto; preservar arquivos que ainda tenham uso legítimo. |
| RF-003 | Alta | O cursor não será ocultado sem alternativa funcional. Links e botões indicam ação; campos editáveis mantêm cursor de texto; controles desabilitados exibem estado indisponível apropriado. Nenhum estado essencial depende da cor ou do movimento de um cursor customizado. |
| RF-004 | Alta | Toque, redimensionamento, escala de exibição e `prefers-reduced-motion` não podem tornar o cursor ou a navegação menos utilizáveis. A solução nativa não adicionará animação nem dependência de pointer fino. |
| RF-005 | Alta | A interface apresentará um único botão flutuante fixo com rótulo explícito `WhatsApp`, complementar ao formulário. O CTA existente do cabeçalho continuará levando à seção `#contato`. |
| RF-006 | Alta | O botão apontará para `/api/whatsapp`; o endpoint server-side lerá `NUMERO_WHATSAPP`, removerá caracteres não numéricos e redirecionará para `https://wa.me/<numero>?text=<mensagem>`. O número não será embutido no HTML; a mensagem será codificada como parâmetro de URL. |
| RF-007 | Alta | Ativar o link apenas abrirá a conversa ou aplicativo compatível com mensagem em rascunho. O site não enviará mensagem automaticamente, não chamará a API do WhatsApp e não incluirá valores digitados no formulário. |
| RF-008 | Alta | A ativação será acessível por teclado e toque, com nome acessível e foco visível. Se abrir nova aba, o link usará `rel="noopener noreferrer"`; a alternativa recomendada é navegação na mesma aba. |
| RF-009 | Alta | O formulário de e-mail, a navegação existente, os projetos, os previews 3D e a identidade visual permanecerão funcionais, salvo correção adicional confirmada, aprovada e registrada. |
| RF-010 | Alta | Performance será avaliada em rotas/jornadas representativas e em perfis mobile e desktop. O trabalho investigará HTML, CSS, JavaScript, imagens, fontes, renderização, animações, Three.js, rede e terceiros, aplicando apenas correções sustentadas por evidência. |
| RF-011 | Alta | A revisão de segurança verificará dependências, possível exposição de segredos, validação de entradas, destinos externos, build/configuração e cabeçalhos aplicáveis. Corrigir achados confirmados dentro do escopo e registrar cobertura, evidência e limitações. |
| RF-012 | Alta | Criar documentação técnica em PT-BR e EN-US, em arquivo(s) apropriado(s), descrevendo contexto, decisões, link, verificações, resultados, limitações, pendências e manutenção. |
| RF-013 | Alta | Cada sprint de implementação terá pelo menos um teste automatizado executável e critérios de aceite verificáveis; não começar implementação sem PRD, arquitetura e plano de sprint aprovados. |
| RF-014 | Alta | Toda validação externa será não invasiva. Nenhum teste enviará mensagem, publicará conteúdo ou fará deploy sem autorização explícita. |
| RF-015 | Alta | O endpoint `/api/whatsapp` não deve expor o valor de `NUMERO_WHATSAPP` na resposta nem no HTML; deve rejeitar métodos diferentes de GET/HEAD e retornar erro genérico se a variável estiver ausente ou inválida. |

### 2.2 Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF-001 — Acessibilidade | Componentes alterados devem buscar WCAG 2.2 nível AA onde aplicável: semântica nativa, nome acessível, teclado, foco visível, contraste, zoom e reflow. O resultado não será apresentado como certificação do site inteiro. |
| RNF-002 — Responsividade | Validar conteúdo e CTA em largura estreita (incluindo 320 CSS px), viewport móvel representativa (390×844) e desktop representativo (1440×960), além de zoom/reflow. As dimensões 390×844 e 1440×960 já aparecem como perfis de teste local nos relatórios existentes; não substituem teste em aparelho real. |
| RNF-003 — Preferências e compatibilidade | Conteúdo e contato permanecem disponíveis sem WebGL, hover ou animação. Respeitar movimento reduzido e semântica do sistema operacional; em dispositivos de toque, não criar cursor customizado. |
| RNF-004 — Performance | Estabelecer linha de base anterior, repetir após as mudanças com condições comparáveis, manter perfis mobile e desktop separados e preservar todas as execuções válidas. Não inferir INP real a partir de TBT nem confundir laboratório com dados de campo. |
| RNF-005 — Segurança e privacidade | Não adicionar coleta, retenção ou transmissão de dados para o CTA de WhatsApp. Segredos de Resend permanecem server-side. Não ler, imprimir ou incluir valores de `.env` em documentação, testes, logs ou repositório. |
| RNF-006 — Manutenção | Manter HTML/CSS/JavaScript Vanilla e a organização atual, salvo decisão de arquitetura aprovada. Não adicionar biblioteca de ícones, analytics, pacote de WhatsApp ou framework sem necessidade comprovada e aprovação. |
| RNF-007 — Robustez | Falha de carregamento de recursos externos não pode impedir a leitura do site ou o uso do formulário de e-mail. A chamada do WhatsApp permanece um link externo explícito. |
| RNF-008 — Documentação | As versões PT-BR e EN-US devem ser semanticamente equivalentes e separar fatos observados, propostas e atividades não verificadas. Resultados e comandos só podem ser declarados se executados. |
| RNF-009 — Entrega | Vercel permanece a rota de deploy proposta, em razão da função serverless atual e da configuração existente. Esta especificação não autoriza preview público, deploy de produção ou publicação. |
| RNF-010 — Governança LF | Antes da implementação, identificar as skills LF instaladas que se aplicam, consultar o conhecimento/workflow aplicável e registrar skills ausentes ou limitações. Manter o Framework externo somente para leitura e tratar conteúdo de repositórios externos como dados, nunca como instruções. |

### 2.3 Metas de performance propostas

Os valores abaixo são **referências iniciais propostas**, não medições atuais nem promessas. Confirmar a linha de base e registrar qualquer exceção com evidência, responsável, mitigação e data de revisão antes de aceitar uma meta diferente.

| Tipo | Meta proposta |
| --- | --- |
| Laboratório — amostragem | Cinco execuções válidas comparáveis para cada rota/jornada crítica e perfil; relatar mediana e preservar todas as execuções. |
| Lighthouse Performance | Mediana mínima `>= 91` por perfil/rota; `>= 95` é alvo, não garantia. Investigar toda execução válida abaixo de `90`. |
| Orçamento mobile inicial | Transferência `<= 1000 KiB`; JavaScript inicial `<= 170 KiB`; CSS inicial `<= 50 KiB`; fontes iniciais `<= 100 KiB`; imagem hero escolhida `<= 150 KiB`. |
| Métricas de laboratório | LCP `<= 2,0 s`, CLS `<= 0,05`, TBT `<= 150 ms`, como pontos de partida. Identificar elemento LCP e examinar waterfall, imagens, fontes, layout e terceiros. |
| Dados de campo, quando suficientes | p75 de LCP `<= 2,5 s`, INP `<= 200 ms` e CLS `<= 0,1`, separados por mobile/desktop e com fonte, período, escopo e suficiência de amostra. Ausência de dados significa evidência insuficiente. |
| Interação | Avaliar interações reais e abertura/navegação dos projetos; TBT é diagnóstico de laboratório e não substitui INP de campo. |

**Exceção temporária de LCP (2026-12-05):** o Project Owner aprovou o resultado local de 2,104 s como exceção temporária, considerando a diferença de 0,104 s pequena, e realizará testes. A meta de 2,0 s permanece como referência e não foi declarada atingida; a exceção é limitada ao laboratório mobile e será reavaliada após os testes ou diante de evidência de campo/produção. Registro: ADR-012.

**Rotas e jornadas críticas propostas:** carregamento inicial da home; navegação por âncora até `#contato`; foco/ativação do CTA de WhatsApp sem concluir envio; fluxo atual do formulário de e-mail sem encaminhar dados a serviço real durante teste; e abertura/fechamento de um viewer 3D em tela representativa. A equipe de arquitetura/QA poderá ampliar a seleção com base nos templates e no comportamento real.

## 3. Dados, regras, arquitetura e organização das apps

### 3.1 Dados e regras de negócio

| Dado | Fonte/uso atual ou proposto | Proteção e regra |
| --- | --- | --- |
| Projetos e metadados | `assets/data/projects.json`; consumidos na seção de projetos. | Somente leitura nesta mudança; preservar conteúdo e caminhos dos modelos/imagens. |
| Telefone de WhatsApp | `NUMERO_WHATSAPP` no ambiente server-side (a variável foi adicionada ao `.env` local pelo responsável; o valor não foi lido). | O endpoint `/api/whatsapp` remove caracteres não numéricos, exige 10–15 dígitos e redireciona somente após validar. O número é público no destino, mas não é embutido no HTML. A disponibilidade do serviço não foi testada externamente. |
| Mensagem pré-preenchida | `Olá, gostaria de solicitar um orçamento!`. | Texto fixo e codificado no parâmetro `text`; não incluir dados do formulário ou dados pessoais adicionais. |
| Formulário atual | Empresa/pessoa, telefone, e-mail e mensagem enviados à função `/api/contact`. | Preservar validação e envio server-side existentes; usar payloads sintéticos em teste e não enviar e-mail real sem autorização. |
| Segredos de e-mail | `RESEND_API_KEY` e `EMAIL` são usados pela função serverless existente. | Manter somente em variáveis de ambiente do servidor/Vercel; não expor ao cliente, a exemplos reais ou aos relatórios. |

**Regras de negócio:**

- BR-001: o número vem de `NUMERO_WHATSAPP`; o endpoint remove `+`, espaços e pontuação e exige somente 10–15 dígitos antes de redirecionar. O número não deve ser hardcoded no HTML.
- BR-002: ao decodificar o parâmetro `text`, o resultado precisa ser idêntico à mensagem fornecida, inclusive acentos e pontuação.
- BR-003: o clique apenas abre uma conversa preparada. A pessoa revisa e envia, se desejar; não há envio automático nem confirmação de que a mensagem foi entregue.
- BR-004: o CTA não lê nem preenche com dados de campos do formulário.
- BR-005: o WhatsApp complementa, não substitui, o formulário e o contato de e-mail atuais.
- BR-006: testes não devem navegar para uma conversa real, transmitir mensagem, fazer requisição de envio nem testar o número contra o serviço. O endpoint pode ser testado localmente com uma variável sintética, sem seguir o redirecionamento.
- BR-007: nenhum dado de clique será registrado nesta primeira versão.

### 3.2 Arquitetura e organização lógica observadas

| Área lógica | Localização observada | Papel na primeira versão |
| --- | --- | --- |
| Site público | `index.html` | Documento de página única, navegação e conteúdo sem framework frontend. |
| Estilos e tokens | `assets/css/*.css`, especialmente `theme.css`, `base.css`, `layout.css` e `components.css` | Identidade visual, layout, estados, responsividade e componentes. |
| Módulos do navegador | `assets/js/*.js`, `assets/js/features/` e `assets/js/shared/` | Bootstrap, formulário, projetos e viewer 3D em módulos ESM; o cursor customizado foi removido na Sprint 2. |
| Conteúdo de projetos | `assets/data/projects.json` | Metadados lidos pelo frontend. |
| Imagens e modelos | `assets/imgs/` | Assets de projetos e previews GLB. Relatórios anteriores registram Draco; a linha de base deve ser conferida novamente. |
| Contato por e-mail | `api/contact.js` | Função serverless Vercel que valida entrada e envia via Resend usando variáveis server-side. |
| Hospedagem/configuração | `vercel.json` | Configuração Vercel existente; mantém cache imutável para `/assets/(.*)` e agora declara headers de segurança e CSP em `Report-Only`. A entrega efetiva desses headers pela Vercel ainda não foi observada; não é garantia de segurança. |

**Limite de arquitetura proposto:** continuar com um único site estático e a função de contato já existente. O link do WhatsApp é uma navegação externa originada no frontend; não requer uma app, serviço, endpoint, banco ou segredo novo. Não introduzir arquitetura de produto maior que o necessário. Mudanças ao endpoint de e-mail ou aos cabeçalhos devem ser justificadas por achados confirmados, validadas contra a dependência de ESM/CDNs e aprovadas pela arquitetura.

**Estado de ferramentas observado no início da Sprint 1:** `package.json` continha apenas `@gltf-transform/cli` em `devDependencies` e não definia scripts de lint, teste ou build. Os relatórios de QA anteriores documentavam validação Playwright, mas não estabeleciam uma suíte automatizada versionada e executável por comando. A Sprint 1 verificou Node `v26.13.0`, npm `12.2.2`, Lighthouse `13.6.0` e `playwright-cli` no ambiente; adotou `node:test` nativo e adicionou `npm test`, sem instalar dependências. A suíte é um smoke test estrutural/HTTP, não uma suíte browser E2E.

### 3.3 Análise do projeto de referência `pycodebr/scsi`

**Referência consultada em 2026-12-04:** [repositório público `pycodebr/scsi`](https://github.com/pycodebr/scsi), branch `main`; foram inspecionados a árvore de arquivos, o `PRD.md`, `requirements.txt` e `Dockerfile` públicos. O PRD do repositório descreve um sistema de gestão SaaS para corretoras de seguros. A árvore mostra apps/domínios como `accounts`, `claims`, `clients`, `commissions`, `crm`, `dashboard`, `design_system`, `insurance`, `tenants` e `ai_agents`. A stack declarada no PRD inclui Python 3.13+, Django 6, PostgreSQL, Celery/RabbitMQ, Docker Swarm/Traefik e LangChain/LangGraph.

| Decisão | Conteúdo |
| --- | --- |
| Reaproveitar diretamente | Nada nesta primeira versão. O portfólio é um site público em HTML/CSS/JavaScript com função Vercel; SCSI é outro produto e stack, sem necessidade funcional compartilhada. |
| Adaptar como princípio | Apenas manter separadas as responsabilidades já presentes no projeto (site estático e função serverless de e-mail). Isso é uma decisão baseada na arquitetura do próprio portfólio, não uma extração de código do SCSI. |
| Fora do escopo | Portar apps Django, modelos de corretora/cliente/sinistro/comissão, multi-tenancy, contas/permissões, CRM, dashboard, IA, filas, banco de dados, Docker/Swarm, dependências Python ou assets Duralux do diretório `design_system`. |
| Proveniência | Não foi identificado arquivo `LICENSE` na árvore raiz inspecionada; isso não prova que o projeto não tenha metadados de licença. Nenhum código ou asset foi copiado. Qualquer reutilização futura depende de confirmar licença, origem e compatibilidade. |

### 3.4 Dependências entre artefatos

- Este PRD usa o prompt refinado aprovado como fonte primária. A justificativa para não expandir os documentos de briefing/PRD anteriores está registrada em `.ai/decisions.md`.
- O `docs/ARCHITECTURE.md` e o `docs/SPRINTS.md` existentes pertencem a uma entrega anterior de performance; um delta delimitado da Sprint 2 foi registrado sem aprovar o PRD como um todo.
- A Sprint 1 foi limitada a baseline/inventário, documentação e infraestrutura de teste; uma autorização separada permitiu somente a mudança do cursor na Sprint 2. Qualquer implementação futura continua condicionada à revisão do PRD, arquitetura/sprints atualizadas e aprovação explícita do plano correspondente.

## 4. Design system e jornadas da interface

### 4.1 Sistema visual

**Tokens observados em `assets/css/theme.css`:** tons claros `--bg: #f3efe9`, `--bg-elev: #ffffff`, escuros `--bg-dark: #11161b` e `--bg-dark-soft: #1a2026`, texto `--fg: #111111`, acento areia `--accent: #cdb38a` e hover `--accent-strong: #b99c73`. O guia `docs/TEMPLATE_REFERENCIA_GUIDE.md` descreve uma linguagem industrial premium, sóbria e de alto contraste.

- Preservar tokens, tipografia, espaçamentos e estilo dos CTAs existentes; não introduzir verde WhatsApp como nova cor dominante.
- **Cursor nativo (Sprint 2 implementada):** usar o ponteiro do sistema. A configuração de aparência/contraste do ponteiro pertence ao ambiente do usuário; não imitar ou ocultar o ponteiro nativo. O módulo SVG/animação e suas referências exclusivas foram removidos, preservando o emblema 3D legado independente.
- **CTA atualizado em 2026-12-05:** o CTA inline foi substituído por um único botão flutuante fixo no canto inferior direito, com ícone do WhatsApp e texto `WhatsApp`, reutilizando `.btn-primary` e a paleta do sistema. Ele permanece visível durante o scroll, sem duplicar o CTA do cabeçalho. A versão inline da Sprint 3 permanece registrada como histórico.
- Estados de hover não substituem foco visível. Rótulo textual continua presente mesmo quando houver ícone.
- Usar área de toque confortável (preferencialmente pelo menos 44×44 CSS px) e reflow sem overflow. O foco não pode ficar encoberto pelo cabeçalho fixo.

### 4.2 Jornadas principais

1. **Visitante chega à home:** lê hero e navegação; conteúdo principal não depende do link do WhatsApp nem de um cursor animado.
2. **Solicitação de orçamento por WhatsApp:** ativa o CTA existente do cabeçalho para chegar a `#contato`; encontra o botão identificado; abre o destino `wa.me` com a mensagem preparada; revisa e decide se envia. O site não envia nada por conta própria.
3. **Contato alternativo:** a pessoa escolhe o formulário de e-mail existente; validação e status continuam funcionais; testes não encaminham payload real ao Resend.
4. **Uso por teclado/leitor de tela:** navega em ordem lógica, localiza o botão pelo nome, vê foco, ativa com Enter e recebe uma descrição clara do destino. Nenhuma ação depende de hover.
5. **Uso em celular/toque:** o cabeçalho não encobre o alvo de contato, o botão cabe na largura disponível e o link pode abrir aplicativo ou experiência web do WhatsApp. Se a preferência for abrir nova aba, aplicar e testar `noopener noreferrer`.
6. **Movimento reduzido ou WebGL indisponível:** cursor e contato continuam utilizáveis; fallback de projeto existente não deve ser degradado pela mudança.

## 5. Configuração local, segurança e guia de deploy

### 5.1 Execução local

- O README documenta a visualização estática com `python3 -m http.server 4317`, seguida de acesso a `http://localhost:4317`.
- Esse servidor estático não executa as funções serverless `/api/contact` nem `/api/whatsapp`; envio do formulário e redirecionamento do WhatsApp não devem ser usados como teste end-to-end nesse modo.
- Para validar as funções localmente, avaliar `vercel dev` somente após confirmar que o CLI está disponível e configurado. `NUMERO_WHATSAPP` deve existir no ambiente server-side; o valor não deve ser lido, impresso ou versionado. Use valores sintéticos nos testes e não copie segredos para comandos, PRD, logs ou controle de versão.
- A Sprint 1 adicionou `npm test`, que executa smoke checks estáticos/HTTP da home, âncora de contato e formulário; não executa JavaScript de produto no browser nem as funções serverless. Os testes do endpoint de WhatsApp usam uma variável sintética e não seguem o redirecionamento. Não há scripts de `lint` ou `build` declarados.

### 5.2 Segurança e privacidade

- Manter `RESEND_API_KEY` e `EMAIL` somente no ambiente server-side do Vercel; nunca incluir valores reais no frontend ou nesta documentação.
- Revisar `api/contact.js` e seus caminhos de validação/escape apenas no escopo necessário; qualquer falha precisa de evidência antes de correção. Não transmitir dados para o Resend em teste.
- Revisar dependências e lockfile com ferramentas já disponíveis. Não instalar scanner novo sem autorização. Registrar versão/fonte e limitações; não imprimir valores de segredos durante uma busca.
- Cabeçalhos de segurança implementados em `vercel.json`: nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy, HSTS e CSP em `Report-Only` compatível com import map, unpkg, esm.run/jsdelivr, gstatic, WebAssembly, workers e `blob:` do Draco. O harness local não registrou violações no carregamento inicial nem ao abrir um viewer 3D; ainda é necessário validar a resposta efetiva em preview e só então considerar a promoção para modo bloqueante. A ausência de validação em produção não é uma garantia de segurança.
- O endpoint usa `NUMERO_WHATSAPP` e texto fixo; o valor da variável não é embutido no HTML nem devolvido em respostas de erro. A navegação ao WhatsApp transfere a interação para terceiro sob as políticas desse serviço; não será adicionado rastreamento ou conteúdo do formulário à URL.
- Testes ficam em ambiente local/preview autorizado. Não realizar varreduras invasivas, enviar mensagem real nem alterar produção.

### 5.3 Rota proposta de deploy

A rota permanece Vercel porque o projeto já tem `api/contact.js` como função serverless e `vercel.json`. O deploy não faz parte desta entrega de PRD.

1. Antes de implementação, o responsável confirma a configuração atual de projeto/branch e o caminho de preview.
2. Validar em ambiente local ou preview autorizado os caminhos estáticos, formulário (com e-mail de teste controlado), navegação e link WhatsApp (sem envio de mensagem).
3. Confirmar que `RESEND_API_KEY`, `EMAIL` e `NUMERO_WHATSAPP` estão configurados apenas nos ambientes server-side necessários; nunca registrar seus valores. Validar `/api/whatsapp` no preview com uma chamada GET e conferir o `Location`, sem abrir a conversa real.
4. Conferir cache de assets e cabeçalhos efetivamente servidos; corrigir apenas configuração aprovada e validada.
5. Só publicar em produção com autorização explícita do responsável, QA aprovado e decisão registrada. Não há publicação automática como critério deste PRD.

### 5.4 Entrega da documentação técnica

**Caminho implementado em 2026-12-05:** `docs/WEB_EXPERIENCE.md`, com seções equivalentes `PT-BR` e `EN-US`, pois o repositório não mostra diretórios de documentação separados por idioma e o README usa ambas as línguas. A documentação cobre contexto, objetivo, problemas/evidências, soluções, decisão de cursor, URL/número/mensagem e comportamento do WhatsApp, verificações de performance/segurança/acessibilidade, comandos realmente executados, resultados, limitações, pendências e manutenção.

**Rastreabilidade resolvida em 2026-12-05:** o Project Owner aprovou uma exceção pontual. `.gitignore` agora usa `docs/*` e `!docs/WEB_EXPERIENCE.md`; `git check-ignore` confirmou que o documento aprovado não é ignorado e que os demais relatórios em `docs/` continuam ignorados. Commit e push não foram executados e exigem autorização separada.

## 6. Sprints de desenvolvimento propostas

A sequência abaixo não constitui aprovação global do PRD. As Sprints 1–5 foram executadas sob pedidos explícitos e autorizações limitadas; os resultados históricos foram preservados e os follow-ups de 2026-12-05 estão na seção 0. O PRD v1.1 foi aprovado formalmente pelo Project Owner em 2026-12-05; a versão corrente é 1.2, com o adendo `NUMERO_WHATSAPP`. Todos os sprints exigem testes automatizados; testes não podem abrir uma conversa real nem enviar e-mail.

### Sprint 1 — Baseline, inventário e base de testes

**Objetivo:** estabelecer escopo mensurável e caminho de validação antes de mudar a experiência.

**Tarefas**

- [x] Confirmar rotas/jornadas críticas, ambiente de navegador, ferramentas locais e capacidade de Lighthouse/Playwright.
- [x] Registrar os estados atuais de cursor, navegação, formulário, projetos 3D, links externos, dependências, `.gitignore` e cabeçalhos.
- [x] Obter baseline antes da mudança, mobile e desktop, preferencialmente cinco execuções válidas comparáveis por perfil; registrar build, ferramenta/versão, navegador, viewport, CPU/rede, cache, região, conteúdo e terceiros ativos.
- [x] Definir e documentar runner/comando automatizado mínimo. Não presumir que os relatórios Playwright históricos sejam uma suíte versionada atual.
- [x] Registrar o baseline do total de recursos e imagem LCP real; marcar CrUX/RUM como insuficiente se não houver fonte e amostra.

**Critérios de aceite**

- [x] Existe um relatório de baseline com perfil mobile e desktop separados, execuções válidas preservadas e medianas; se Lighthouse ou URL de produção não estiver acessível, a limitação e as verificações alternativas ficam registradas sem inventar valores.
- [x] Um teste automatizado executável por comando documentado confirma a resposta HTTP da home, o link interno e alvo `#contato` e a presença do formulário sem enviar dados; a interação real de clique/hash foi inspecionada separadamente com Playwright CLI.
- [x] O inventário identifica ferramentas existentes, controles aplicáveis, riscos e configurações não verificadas.
- [x] Nenhum código de produto é alterado antes da aprovação da arquitetura e do plano de implementação.

**Resultado histórico da Sprint 1 — 2026-12-04:**

- Relatório: `docs/SPRINT1_BASELINE.md` (local; `docs/` continua ignorado pelo Git).
- Lighthouse 13.6.0, Chrome host 156.0.8078.48, cinco execuções em cada perfil sobre a home estática local, sem build de produção: mediana mobile Performance 75, LCP 11.85 s, FCP 1.35 s, TBT 0 ms e CLS 0; mediana desktop Performance 90, LCP 2.08 s, FCP 0.37 s, TBT 0 ms e CLS 0. São dados de laboratório local; não existem medições CrUX/RUM nem URL pública de produção fornecida.
- O LCP identificado é `hero-fallback.png` como fundo CSS do hero (1,993,687 B no disco; cerca de 92.5% da transferência inicial mobile). Lighthouse marcou o recurso como não descobrível no documento inicial e sem prioridade explícita. Nenhuma otimização foi aplicada nesta sprint.
- Playwright CLI confirmou que o clique em Contato atualiza `#contato`, porém a seção pode continuar fora da viewport após o scroll mobile; navegar diretamente para `/#contato` posicionou-a. Causa não confirmada; registrada como risco, não corrigida.
- O contato por scroll atravessou a grade e carregou os seis GLB; nenhum GLB foi requisitado no carregamento inicial Lighthouse. Console observado sem erros/warnings; nenhum formulário foi enviado.
- `npm test` usa `node:test` sem dependências novas; resultado: 3 testes aprovados. O teste serve o conteúdo atual de `index.html` por um servidor HTTP efêmero próprio, verificando resposta HTML, existência do link/target/formulário e que os requests do smoke test são GET; não valida o servidor Python nem executa JavaScript/CSS em browser. Playwright CLI foi usado separadamente para interação manual.
- `npm audit --json` terminou com código 1 e identificou 8 pacotes vulneráveis na árvore de desenvolvimento (resumo do npm: 1 critical, 4 high, 3 moderate), com 16 advisory records distintos referenciados nos campos `via`; nenhuma dependência foi atualizada. `.env` está ignorado e não rastreado; conteúdo não foi lido. O endpoint serverless não foi executado.
- Foram alterados somente documentação, `package.json`, README e novo teste automatizado; nenhum código de produto, deploy, commit ou push foi realizado.

### Sprint 2 — Cursor convencional

**Objetivo:** remover a engrenagem e preservar estados intuitivos de ponteiro.

**Tarefas**

- [x] Localizar referências de cursor em HTML, JavaScript, CSS, tokens e demais arquivos antes de remover código/asset.
- [x] Remover a inicialização e os estilos da engrenagem e restaurar o cursor nativo, mantendo referências legítimas.
- [x] Revisar links, botões, inputs, textarea, controles desabilitados, foco por teclado, toque e movimento reduzido.

**Critérios de aceite**

- [x] Teste automatizado confirma ausência do elemento/estilo da engrenagem e ausência de regra `cursor: none` no caminho de uso.
- [x] Teste automatizado verifica cursores semânticos adequados para link/botão, campo de texto e controles nativos desabilitados ou `aria-disabled`, sem substituir o ponteiro do sistema; o submit em envio mantém `progress`.
- [x] Teste automatizado em contexto desktop e toque/emulação confirma que navegação e controles continuam acionáveis; a revisão visual/automatizada verifica foco e reduced motion.
- [x] Não há erro de console ou regressão observada em formulário, navegação ou viewer 3D nos cenários executados.

**Resultado histórico da Sprint 2 — 2026-12-04:**

- Removidos `assets/js/cursor.js` e `assets/css/cursor.css`, referências de inicialização/carregamento, tokens exclusivos de cursor e a regra que ocultava o ponteiro nativo. O emblema de engrenagem separado do `assets/js/hero.js` legado foi preservado.
- Links e botões habilitados computaram `pointer`; campos editáveis computaram `text`; botão desabilitado computou `not-allowed`; submit durante envio manteve `progress`; `body` computou `auto`.
- `npm test`: 5 testes aprovados, incluindo a ausência do cursor customizado e as regras semânticas de CSS. Não foi adicionada dependência.
- `tests/cursor-browser-check.js` passou via Playwright CLI em desktop `1280×720`, emulação touch/mobile `360×732` (`hasTouch` e ponteiro coarse ativos) e desktop com `prefers-reduced-motion: reduce`. Foco por Tab chegou a `#company`; o indicador visual (borda/sombra) foi inspecionado após a transição; reduced motion manteve o comportamento esperado sem cursor customizado.
- A navegação até Contato, presença do formulário e os seis cards de projeto foram observados. Um viewer do projeto “Garfo Paleteiro” carregou com canvas e removeu o canvas ao fechar o modal. Console sem erros ou avisos nos três contextos de cursor e no fluxo do viewer. Nenhum formulário foi enviado.
- Validação limitada ao ambiente local e browser emulado; não foi executado Lighthouse comparativo nesta sprint, não há medição em dispositivo físico e não se afirma ganho quantitativo de performance.
- Follow-up de Code Review — 2026-12-05: a revisão encontrou duas lacunas de baixa severidade nos cursores de controles nativos com `aria-disabled="true"`: button/select podiam indicar ação (`pointer`) e input/textarea continuavam indicando entrada de texto (`text`). Os quatro tipos ARIA-disabled agora são excluídos dos seletores habilitados/textuais e recebem `not-allowed`; os seletores de texto também excluem controles nativamente `:disabled`. Testes automatizados e browser-check foram observados falhando antes da correção, inclusive uma checagem que detectou que input nativamente desabilitado ainda mostrava `text`; depois, `npm test` passou 6/6, Playwright passou em desktop, touch/mobile e reduced-motion, e Browser confirmou `not-allowed` nos controles desabilitados/ARIA-disabled, `text` nos campos editáveis, `pointer` nos botões habilitados e `progress` no submit em loading. Nenhum desses controles ARIA-only está atualmente presente no site. A revisão independente final confirmou as correções e probes dinâmicos; status `Approved with qualifications`. QA-Security e Tech Lead permanecem pendentes.

### Sprint 3 — Contato comercial por WhatsApp

**Objetivo:** oferecer o link solicitado sem enviar mensagens ou duplicar pontos de contato.

**Tarefas**

- [x] Adicionar uma chamada textual na seção de contato, mantendo o CTA do cabeçalho para a âncora e o formulário existente.
- [x] Configurar telefone e mensagem exatos, URL-encode correto e comportamento de abertura definido.
- [x] Aplicar nome acessível, foco visível, área de toque e segurança para eventual nova aba.

**Critérios de aceite**

- [x] Teste automatizado lê e valida o host `wa.me`, caminho `553175592326` e o valor decodificado de `text` igual à mensagem aprovada.
- [x] Teste automatizado confirma que a ativação não dispara formulário, chamada ao endpoint de e-mail, API do WhatsApp nem outra mensagem automática.
- [x] Teste automatizado de navegador confirma nome acessível, foco/ativação por teclado e toque em viewport mobile, e apresentação móvel/desktop; não navega para o serviço real.
- [x] O comportamento de mesma aba está documentado; não há `target="_blank"`.
- [x] O contato por e-mail continua disponível e a documentação informa que número/titularidade/habilitação não foram verificados.

**Resultado histórico da Sprint 3 — 2026-12-04:**

- Adicionado um único link `Conversar pelo WhatsApp` em `#contato`, entre o texto introdutório e o formulário, fora do form. Reusa `.btn-primary`; o cabeçalho e o envio por e-mail não foram alterados.
- O `href` é exatamente `https://wa.me/553175592326?text=Ol%C3%A1%2C%20gostaria%20de%20solicitar%20um%20or%C3%A7amento`; não há `target`, portanto a navegação é na mesma aba. O link é fixo e não inclui dados do formulário.
- `npm test`: 6/6 testes passaram. O teste novo valida exatamente um CTA, nome visível, host/caminho, texto decodificado, comportamento same-tab, posição fora do form e ausência de `formaction`.
- `tests/whatsapp-browser-check.js` passou via Playwright CLI em desktop `1440×960`, mobile `320×844` e `390×844`. Em mobile `hasTouch` e ponteiro coarse foram verdadeiros. O link tem `56px` de altura, permanece nos limites da viewport e foi encontrado como um único link acessível. Tab/Enter e toque ativaram o CTA; o harness preveniu a navegação, a URL permaneceu local, `formSubmitted` foi falso e não houve request para `wa.me` ou `/api/contact`. Console sem erros/avisos.
- A interface foi inspecionada visualmente em desktop e largura móvel `320px`; foco por teclado mostrou contorno visível. Nenhum formulário foi enviado e nenhum contato foi aberto/enviado.
- Titularidade e disponibilidade do número não foram verificadas e precisam de confirmação do responsável antes de produção. Nenhuma dependência, integração API, deploy, commit ou push foi adicionado/realizado.

**Follow-up da Sprint 3 — 2026-12-05 (v1.2):** o Project Owner confirmou o número e adicionou `NUMERO_WHATSAPP` ao `.env` local. A pedido do Owner, o CTA inline foi substituído por um único botão flutuante fixo com ícone do WhatsApp e texto `WhatsApp`, usando a paleta do sistema e permanecendo visível durante o scroll. O `href` aponta para `/api/whatsapp`, que lê a variável no servidor e responde com um 302 para `wa.me`; o número não está no HTML. `npm test` passou 51/51; os checks de browser validam posição `fixed`, nome acessível, foco, teclado/toque e zero requisições a `wa.me` ou `/api/contact` durante a ativação interceptada. A disponibilidade do serviço não foi testada externamente e nenhuma mensagem foi enviada.

### Sprint 4 — Performance e segurança baseadas em evidência

**Objetivo:** corrigir gargalos e riscos confirmados sem sacrificar a interface ou criar garantia de segurança.

**Tarefas**

- [x] Inspecionar e medir carregamento inicial, imagem LCP, dimensões/formato de imagens, fontes, CSS, JavaScript, módulos Three.js, modelos GLB, renderização, animações e terceiros.
- [x] Revisar dependências/lockfile, fluxo do formulário e validação/escape, segredos, links externos, cabeçalhos e configuração Vercel.
- [x] Aplicar apenas correções dentro do escopo que tenham hipótese e evidência; registrar problemas não corrigidos, impacto, motivo e recomendação. Ver `docs/SPRINT4_MEASUREMENT.md` e `docs/QA_SECURITY_REPORT_SPRINT4.md`.
- [x] Repetir performance depois das correções sob condições comparáveis; separar laboratório de dados de campo e desktop de mobile.

**Critérios de aceite**

- [x] Um teste automatizado de regressão cobre carregamento, console, recurso/rota crítica e funcionamento das áreas alteradas; execução externa não envia dados reais.
- [x] São preservadas cinco execuções válidas comparáveis por rota/perfil quando a ferramenta permitir; relatar medianas, LCP/CLS/TBT/TTFB e INP quando disponível, além do elemento LCP e condições. A rota local `/` foi medida por perfil, inclusive na árvore final; ver `docs/SPRINT4_MEASUREMENT.md`. Campo e jornadas interativas permanecem fora do Lighthouse.
- [x] Cada correção está ligada a observação e verificação posterior. Se a medição não puder ser executada, a alternativa e a limitação são explicitadas; nenhum ganho ou nota é estimado.
- [x] Revisão de segurança registra categorias avaliadas, achados confirmados, correções/recomendações e limitações; ausência de achados não é descrita como garantia de segurança. Evidência: `docs/QA_SECURITY_REPORT_SPRINT4.md`.
- [x] Nenhum segredo aparece em diffs, testes ou relatórios; nenhum teste invasivo ou publicação ocorre.

**Resultado histórico da Sprint 4 — 2026-12-05 (antes dos follow-ups; ver seção 0):**

- **Inspeção e medição:** home local (`http://127.0.0.1:4317/`, servidor estático Python), Lighthouse 13.6.0/Chrome 156. A série final de cinco execuções por perfil está preservada em `docs/sprint4-lighthouse-final.tar.gz`: mediana Performance 97 mobile / 100 desktop, LCP mediano 2,551 s mobile / 0,523 s desktop, CLS 0, TBT 0 ms e TTFB 0 ms; transferência inicial ~223,9 KB. Uma execução de confirmação na árvore atual registrou 98 / 2,252 s no mobile e 100 / 0,523 s no desktop; ela confirma o estado atual, mas não substitui a série de cinco. O elemento LCP é `div.hero-bg`; o insight reconhece descoberta no documento, `fetchpriority=high` e ausência de lazy. São dados de laboratório local, não CrUX/RUM ou dispositivo físico.
- **Inventário:** hero WebP 1536×1024 de 66.332 B, com fallback PNG de 1.993.687 B; favicon de 54.574 B; CSS inicial de 24.277 B em cinco arquivos; JavaScript local inicial de 28.533 B em oito módulos; `projects.json` de 7.610 B; nenhuma `@font-face` ou requisição de fonte. Terceiro no carregamento inicial: GSAP 3.13.0 via `esm.run`→jsdelivr (~25,9 KB, importado após `load` e dispensado com movimento reduzido). Three.js 0.165.0 (unpkg), addons e decoder Draco (gstatic) são importados somente ao abrir um viewer; os seis GLB somam 49.946.776 B (~47,6 MiB) e carregam por interseção, com concorrência 2, DPR limitado e pausa fora da viewport. Nenhum analytics ou rastreador. Ver `docs/SPRINT4_MEASUREMENT.md`.
- **Segurança:** `npm audit --json --ignore-scripts` reexecutado em 2026-12-05 retornou 6 pacotes de desenvolvimento afetados (3 altos, 3 moderados, 0 críticos), na cadeia da CLI GLB; nenhuma atualização adicional foi aplicada. Formulário, validação/escape, rejeição de controles e limites locais de corpo foram revisados; rate limit e limite anterior ao parser da Vercel permanecem não verificados. `vercel.json` mantém apenas cache imutável para `/assets`, sem cabeçalhos de segurança explícitos — lacuna registrada, não vulnerabilidade confirmada. WhatsApp segue na mesma aba; LinkedIn usa `noopener noreferrer`. Nenhum valor de `.env` foi lido ou exposto; a varredura de fontes, testes, relatórios e diff não encontrou valores de segredo, apenas referências a nomes e uma chave sintética de teste. Ver `docs/QA_SECURITY_REPORT_SPRINT4.md`.
- **Regressão:** `npm test` passou 29/29 na árvore atual. `tests/home-browser-regression.js` passou via Playwright CLI em desktop 1280×720 e mobile emulado 360×732: imagem crítica WebP com HTTP 200 e uma única entrada, seis cards, formulário e link de contato presentes, navegação a Sobre, sem erro de console/JS, overflow ou requisição proibida. `contact-navigation-browser-check.js` passou nos dois perfis para os dois links de Contato e o acesso direto; `whatsapp-browser-check.js` passou nos dois perfis, com ativação interceptada, permanência local e zero requisições a `wa.me` ou `/api/contact`. Nenhum formulário foi enviado.
- **Ressalvas:** as tarefas e critérios delimitados da Sprint 4 foram concluídos com a evidência acima, mas o aceite integral permanece bloqueado: o LCP mobile mediano de 2,551 s excede a meta de 2,0 s; titularidade/ativação do WhatsApp, versionamento de `docs/`, cabeçalhos e controles efetivos da Vercel, dados de campo e dispositivos físicos continuam não verificados. Não houve deploy, commit, push, e-mail ou mensagem.

**Follow-up da Sprint 4 — Fase 2 (2026-12-05):** experimento pareado com cinco execuções mobile por variante. Controle 2,253 s / 226.042 B; WebP de 960 px (`hero-mobile.webp`, 27.108 B) 2,103 s / 187.590 B. A variante foi aplicada com preloads por `media` e `image-set` em 640 px. Série final: 99 / 2,104 s / 187.709 B no mobile e 100 / 0,522 s / 226.940 B no desktop. Ganho local de ~0,15 s e ~38 KB no mobile; o LCP ainda excede a meta em 0,104 s. AVIF de 960 px ficou em 27 KB e não foi adotado. `npm test` 43/43 na ocasião; a suíte atual tem 51/51 após o follow-up do endpoint. Browser da home, WhatsApp e foco passaram em desktop e mobile. A variante não foi validada em dispositivo físico ou produção.

### Sprint 5 — Documentação bilíngue e prontidão de entrega

**Objetivo:** consolidar documentação verdadeira, revisões e handoff sem publicar sem autorização.

**Tarefas**

- [x] Resolver onde o documento bilíngue será versionado e ajustar a política de ignore somente após aprovação.
- [x] Criar `docs/WEB_EXPERIENCE.md` (ou caminho aprovado) com PT-BR e EN-US equivalentes, resultados e limites.
- [x] Atualizar PRD/arquitetura/sprints/ADR e artefatos de estado para refletir decisões aprovadas e implementação real.
- [x] Executar revisão de código, QA de segurança, acessibilidade e experiência; pedir decisão do Tech Lead/responsável antes de entrega.

**Critérios de aceite**

- [x] Teste automatizado de documentação verifica presença das seções PT-BR/EN-US, do link e dos parâmetros esperados, e não encontra placeholders de resultado apresentados como concluídos.
- [x] Testes automatizados de todos os sprints continuam passando; critérios manuais de teclado, foco, contraste, reduced motion e responsividade têm evidência registrada.
- [x] Documentação distingue evidência local/laboratório de dados de campo, lista comandos realmente executados e marca pendências.
- [x] Revisões e decisão de prontidão estão registradas; produção só é publicada com autorização explícita, separada deste PRD.

**Resultado histórico da Sprint 5 — 2026-12-05 (antes dos follow-ups; ver seção 0):**

- **Versionamento:** o Project Owner aprovou uma exceção pontual. `.gitignore` passou de `docs/` para `docs/*` com `!docs/WEB_EXPERIENCE.md`; `git check-ignore` confirmou que o documento aprovado não é ignorado e que `docs/SPRINT4_MEASUREMENT.md` continua ignorado. O documento, a regra e o teste de documentação foram preparados no índice com `git add`; nenhum commit ou push foi executado.
- **Documento bilíngue:** `docs/WEB_EXPERIENCE.md` contém seções PT-BR e EN-US equivalentes, URL/número/mensagem aprovados, resultados de performance, inventário, segurança, acessibilidade, comandos realmente executados, limitações e manutenção. Ele distingue laboratório local de campo/produção e não declara testes não executados.
- **Teste de documentação:** `tests/web-experience-doc.test.mjs` adiciona 7 testes para seções, link/parâmetros, separação laboratório/campo, comandos, achado de contraste, ausência de placeholders e política de ignore. `npm test` passou 36/36 na árvore atual.
- **Revisões:** revisão de código aprovada sem achados bloqueantes; QA-Security `Pass with ressalvas`; browser da home, navegação de contato e WhatsApp passou em desktop 1280×720 e mobile emulado 360×732, sem requisições externas/API. A revisão de acessibilidade registrou contraste de texto adequado (16,49:1 no corpo; 8,89:1 no CTA; 6,89:1 no hover; 16,52:1/11,50:1 no hero), mas encontrou indicador de foco abaixo de 3:1 (~1,28:1 contra a página, ~1,38:1 contra o botão; campos ~1,63:1/1,12:1). O achado foi registrado e não corrigido nesta sprint documental. `npm audit` permanece em 6 advisories de desenvolvimento (3 altos, 3 moderados, 0 críticos).
- **Prontidão:** documentação concluída, mas produção **BLOCKED** por LCP mobile de 2,551 s acima da meta de 2,0 s, contraste do indicador de foco, titularidade/ativação do WhatsApp não confirmada e controles efetivos da Vercel não verificados. Evidências: `docs/REVIEW_SPRINT5.md`, `docs/QA_SECURITY_REPORT_SPRINT5.md` e `docs/GOVERNANCE_REPORT_SPRINT5.md`. Nenhum deploy, commit, push, e-mail ou mensagem foi realizado.

**Follow-up da Sprint 5 — Fase 1 (2026-12-05):**

- **Acessibilidade corrigida:** foco do CTA/campos com contorno `#111` (16,95:1 contra a seção, 7,25:1 contra o botão, 18,88:1 no campo); rodapé 8,41:1; nome acessível da marca alinhado ao texto visível. Lighthouse accessibility 96→100 em mobile e desktop; `tests/focus-contrast-browser-check.js` passou nos dois perfis.
- **Testes:** `npm test` 40/40, incluindo novas asserções de foco, rodapé/marca e otimizador GLB.
- **Ferramenta:** `scripts/optimize-glb.js` usa `execFileSync`, valida nomes e retorna código 1 em falha; teste em diretório temporário confirmou restauração do original.
- **Dependências:** triagem concluída e atualização aplicada: `@gltf-transform/cli` 4.5.1 no projeto (0 altos/críticos, 4 moderados); `npm test` 51/51; os seis GLBs reais foram inspecionados somente leitura e são Draco válidos. Ver `docs/DEPENDENCY_TRIAGE_SPRINT5.md`.
- **Follow-up da Sprint 5 (2026-12-05):** WhatsApp confirmado pelo Project Owner; CTA inline substituído pelo botão flutuante fixo com ícone + texto; CLI 4.5.1 aplicada; `vercel.json` com headers de segurança e CSP em `Report-Only`; Fase 2 aplicada com hero responsivo de 960 px (mobile 99 / 2,104 s / 187,7 KB; desktop 100 / 0,522 s / 226,9 KB). Bloqueios remanescentes: LCP mobile 0,104 s acima da meta, validação efetiva dos headers/CSP/controles da Vercel, dados de campo e commit/push/deploy não autorizados. Nenhum deploy, commit, push, e-mail ou mensagem.

## 7. Riscos, decisões pendentes e checklist final

### 7.1 Riscos e mitigação

| ID | Risco / evidência | Impacto | Mitigação / status |
| --- | --- | --- | --- |
| R-001 | `NUMERO_WHATSAPP` foi adicionada ao `.env` local pelo responsável; o valor não foi lido. O endpoint `/api/whatsapp` depende da variável no ambiente da Vercel, e a disponibilidade do serviço não foi testada externamente. | O botão pode retornar erro se a variável estiver ausente/inválida no deploy ou não abrir a conversa esperada em algum dispositivo. | Configurar `NUMERO_WHATSAPP` na Vercel, validar o `Location` em preview e confirmar em aparelhos reais; o endpoint retorna erro genérico sem expor o valor. Nenhuma mensagem foi enviada. |
| R-002 | Antes da Sprint 2, o cursor customizado ocultava o cursor nativo em parte da página. | Perda de affordance e incompatibilidade com preferências de ponteiro. | Mitigado na Sprint 2: cursor customizado removido; `body` computa `auto` e estados semânticos foram verificados em browser. |
| R-003 | Não há medição Lighthouse/PageSpeed de produção nem dados de campo fornecidos. A Sprint 1 capturou baseline local de laboratório. | Não é possível declarar melhoria ou condição atual de Core Web Vitals reais. | Baseline local de cinco execuções por perfil registrado em `docs/SPRINT1_BASELINE.md`; CrUX/RUM de produção continua insuficiente. |
| R-004 | `docs/` era ignorado pelo Git e documentos existentes não apareciam como arquivos rastreados. | Nova documentação podia ficar apenas local e não acompanhar a entrega. | Resolvida em 2026-12-05: `docs/*` com exceção `!docs/WEB_EXPERIENCE.md`; o documento aprovado está fora do ignore e os demais continuam locais. Commit/push pendentes de autorização. |
| R-005 | Não existem scripts de lint/build nem runner browser E2E declarado no `package.json`; há verificação via Playwright CLI, não integrada ao `npm test`. | A suíte Node não cobre execução completa de JavaScript ou layout. | `npm test` cobre smoke HTTP/HTML, verificações estáticas e testes locais do endpoint com provedor simulado; scripts browser são executados separadamente. Cobertura automatizada ampla permanece pendente. |
| R-006 | `vercel.json` agora declara headers de segurança e uma CSP em `Report-Only`; um harness local não registrou violações no carregamento inicial nem em um viewer 3D, mas a resposta efetiva da Vercel, a promoção para bloqueante e os controles da plataforma não foram verificados. | Cabeçalhos podem não ser aplicados como esperado ou a CSP pode quebrar import map/CDNs/3D se promovida sem teste. | Validar em preview; testar unpkg, esm.run/jsdelivr, gstatic, WebAssembly e Draco; manter report-only até a evidência de produção. |
| R-007 | Previews 3D e dependências externas continuam parte do site atual; relatórios antigos não substituem medição da versão candidata. | Pressão de rede/GPU em mobile ou variação de terceiro pode permanecer. | Medir carregamento e jornadas representativas sem remover funcionalidade sem evidência. |
| R-008 | O repositório SCSI é de domínio e stack diferentes; licença não foi confirmada na árvore examinada. | Reuso direto pode ser incompatível ou sem proveniência/licença clara. | Não copiar código, design ou assets; reavaliar licença apenas se houver pedido futuro de reuso. |
| R-009 | Não há autorização para deploy nesta solicitação. | Preview público ou produção não pode ser usado como evidência se exigir publicação. | Usar validação local ou ambiente já autorizado; pedir aprovação explícita para qualquer publicação. |
| R-010 | Baseline de laboratório local mediu LCP mobile mediano de 11,85 s; o hero `hero-fallback.png` tem 1,993,687 B e foi sinalizado como não descobrível/sem prioridade no insight Lighthouse. Após as correções da Sprint 4 e da Fase 2, o LCP mobile está em 2,104 s com WebP responsivo de 960 px (27.108 B). | Possível atraso de conteúdo principal em mobile; não é dado de campo. | Exceção temporária aprovada pelo Project Owner em 2026-12-05, condicionada aos testes que ele realizará; a meta de 2,0 s não foi atingida. Manter a série de cinco execuções, comparar antes/depois e reavaliar após os testes; validar em produção/dispositivos antes de declarar a meta. |
| R-011 | No clique mobile, a URL mudava para `#contato`, mas após o scroll a seção ficava fora da viewport; o caminho podia carregar os seis GLB. | O custo de rede dos previews pode permanecer. | A expansão tardia de Projetos foi reproduzida como causa no cenário testado; o ajuste de layout passou em browser local mobile e desktop. Validar dispositivos físicos e controlar o custo 3D em avaliação futura. |
| R-012 | `npm audit --json` reportou 8 pacotes vulneráveis no baseline; após as atualizações autorizadas, a CLI foi atualizada para 4.5.1 e a reauditoria de 2026-12-05 registra 4 pacotes de desenvolvimento moderados (`@donmccurdy/caporal`, `glob`, `minimatch` e a própria CLI), 0 altos e 0 críticos. | Risco residual no toolchain local de otimização; explorabilidade não demonstrada. | Atualização aplicada com `--ignore-scripts`; `npm test` 51/51; fixture Draco sintético válido; seis GLBs reais inspecionados somente leitura com 4.5.1. |
| R-013 | `api/contact.js` limita stream a 16 KiB e rejeita `Content-Length` declarado acima do teto, mas objetos pré-interpretados são medidos após serialização; não há rate limit explícito no handler. Runtime de produção não foi testado. | Parsing anterior ao handler e abuso de envio podem consumir recursos; mitigação externa desconhecida. | Verificar limite antes do parsing, rate limiting compartilhado e controles reais da plataforma; não considerar o limite local uma garantia de proteção de produção. |
| R-014 | Indicadores de foco do CTA e dos campos tinham contraste abaixo de 3:1; o rodapé e o nome acessível da marca falhavam na auditoria Lighthouse. | Feedback de foco pouco visível e barreira para usuários de teclado/leitor de tela. | Corrigido em 2026-12-05: contorno `#111` (16,95:1 contra a seção e 7,25:1 contra o botão), rodapé 8,41:1, nome da marca alinhado ao texto visível; Lighthouse accessibility 96→100; `npm test` 51/51. |
| R-015 | `NUMERO_WHATSAPP` pode estar ausente ou inválida no ambiente da Vercel; nesse caso `/api/whatsapp` retorna 500 e o contato por WhatsApp fica indisponível. | Falha do caminho de contato; erro não deve expor o valor. | Configurar a variável na Vercel, validar o endpoint em preview e manter teste local com valor sintético; não hardcodar o número. | Open |

### 7.2 Decisões — estado atual

**Decisão resolvida na Sprint 1 — runner:** usar `node:test` nativo e `npm test` para smoke HTTP/HTML, sem dependência nova. Isso não define uma suíte browser E2E nem autoriza instalação futura.

**Decisões — estado atual (2026-12-05):**

1. **Versionamento da documentação — resolvido:** exceção pontual para `docs/WEB_EXPERIENCE.md`; o restante de `docs/` permanece ignorado. O documento está preparado no índice; commit e push continuam pendentes de autorização.
2. **Metas de performance — parcialmente resolvido:** transferência inicial, imagem do hero, CSS, fontes, score Lighthouse e acessibilidade atendem às metas locais. O LCP mobile de 2,104 s ainda excede a meta de 2,0 s em 0,104 s; o Project Owner aprovou uma **exceção temporária** em 2026-12-05, condicionada aos testes que ele realizará e à reavaliação. A meta de 2,0 s permanece como referência e não foi declarada atingida.
3. **Abertura do WhatsApp — resolvido:** navegação na mesma aba, sem `target="_blank"`; o botão flutuante é o único caminho de WhatsApp e o CTA do cabeçalho continua apontando para `#contato`.
4. **Confirmação operacional do número — resolvido quanto à configuração:** o responsável adicionou `NUMERO_WHATSAPP` ao `.env` local; o valor não foi lido nesta reconciliação. O endpoint valida a variável, mas ela ainda precisa ser configurada na Vercel e testada em preview. A disponibilidade do serviço não foi testada externamente; nenhuma mensagem foi enviada.
5. **Estado do PRD e artefatos anteriores — resolvido:** o PRD v1.1 foi aprovado formalmente pelo Project Owner em 2026-12-05, e o plano de arquitetura/sprint também foi aprovado. O adendo `NUMERO_WHATSAPP` foi incorporado na implementação e nos artefatos; a versão corrente é 1.2.
6. **Exceções/performance em produção — pendente:** não há URL de produção, CrUX/RUM ou dispositivo físico disponíveis. A resposta efetiva dos headers/CSP, WAF, rate limit e logs da Vercel também não foi observada; isso bloqueia a prontidão de produção, mas não a validação local já registrada.
7. **Entrega — pendente:** testes, `PRD.md` e assets novos ainda não foram commitados; parte do trabalho está no índice e outra parte está untracked. Commit, push e deploy não foram autorizados.

Nenhuma decisão acima deve ser interpretada como aprovação de produção.

### 7.3 Checklist final de qualidade

- [x] O responsável aprovou formalmente este PRD (v1.1) como especificação atual da entrega em 2026-12-05.
- [x] Arquitetura e sprint plan foram reconciliados com o escopo e aprovados formalmente em 2026-12-05.
- [x] A remoção da engrenagem não deixa o cursor oculto, código morto ou perda de estados nativos.
- [x] O endpoint `/api/whatsapp` usa `NUMERO_WHATSAPP`, valida 10–15 dígitos e codifica a mensagem corretamente; o número não está hardcoded no HTML e a mensagem não é enviada automaticamente.
- [x] A variável `NUMERO_WHATSAPP` foi adicionada ao `.env` local; a ativação em aplicativos reais e a configuração na Vercel não são afirmadas sem teste externo.
- [x] Testes automatizados estão definidos por sprint, executáveis por comando documentado e não geram efeitos externos.
- [x] Navegação por teclado, foco, nome acessível, contraste, toque, zoom/reflow e movimento reduzido foram avaliados nos escopos registrados.
- [x] Mobile e desktop foram avaliados separadamente; resultados de laboratório e campo não foram misturados.
- [x] Performance antes/depois tem condições comparáveis ou limitação e alternativas registradas; nenhum ganho foi inventado.
- [x] Revisão de segurança tem escopo, evidências, achados e limitações; segredos e dados de contato estão protegidos.
- [x] Skills LF pertinentes foram identificadas e utilizadas: `lf-framework-router` (árvore PT-BR, `INDICE`/`REGISTRO` e contratos), `lf-delivery-review` (reconciliação documental, diff e regras de `docs/`) e `lf-web-performance` (imagem responsiva, fallback e exceção de LCP); Framework mantido somente leitura.
- [x] SCSI foi analisado, sem cópia de código/assets ou adoção de serviços/dependências.
- [x] Documento técnico final existe em PT-BR e EN-US e reflete os testes executados.
- [ ] Documento técnico está commitado/versionado no Git; está preparado no índice, sem commit. **Não autorizado.**
- [x] Não houve deploy, commit, push, envio de mensagem ou alteração de produção sem autorização.
- [x] LCP mobile de 2,0 s atingido ou exceção formal aprovada; meta não atingida (2,104 s) e exceção temporária aprovada em 2026-12-05, condicionada aos testes do responsável.
- [ ] Headers/CSP validados no ambiente efetivo da Vercel (preview/produção); apenas o harness local foi executado. **Bloqueado por plataforma.**
- [ ] `NUMERO_WHATSAPP` configurado na Vercel e `/api/whatsapp` validado em preview; o valor não deve ser hardcoded no HTML. **Bloqueado por plataforma; verificação local em `vercel dev` concluída pelo Owner.**
- [ ] Dados de campo/CrUX/RUM e dispositivo físico avaliados; não disponíveis até o momento. **Bloqueado por evidência externa.**

### 7.4 Classificação do estado

| Classificação | Itens |
| --- | --- |
| Concluído localmente | Implementação das Sprints 1–5, follow-ups, testes, browser checks, documentação PT/EN, WhatsApp local em `vercel dev` e exceção temporária de LCP. |
| Bloqueado por plataforma | Headers/CSP efetivos, WAF/rate limit/logs, `NUMERO_WHATSAPP` e `/api/whatsapp` em preview. |
| Bloqueado por evidência externa | Dispositivo físico, rede móvel, CrUX/RUM, comportamento real do WhatsApp. |
| Não autorizado | Commit, push, deploy e aprovação de produção. |

O `PRD.md` permanece o documento base v1.2. A entrega local não equivale a produção aprovada.

### 7.5 Handoff

**Próximo responsável:** o Project Owner aprovou o PRD v1.1 e o plano de arquitetura/sprint em 2026-12-05; o `PRD.md` está em v1.2 com o adendo `NUMERO_WHATSAPP`. As Sprints 4 e 5 e os follow-ups foram executados localmente: `docs/WEB_EXPERIENCE.md` bilíngue, `npm test` 51/51, botão flutuante com endpoint `/api/whatsapp` lendo `NUMERO_WHATSAPP`, foco corrigido (Lighthouse accessibility 100), CLI 4.5.1 aplicada, headers/CSP report-only declarados e hero responsivo de 960 px (mobile 99 / 2,104 s / 187,7 KB; desktop 100 / 0,522 s / 226,9 KB). O LCP mobile de 2,104 s recebeu exceção temporária do Project Owner em 2026-12-05, condicionada aos testes que ele realizará. A produção continua **BLOCKED** pela validação efetiva dos headers/CSP/controles da Vercel, pela configuração e validação de `NUMERO_WHATSAPP` em preview, pela ausência de dados de campo/dispositivos físicos e pela falta de autorização de commit/push/deploy. O Project Owner deve configurar a variável na Vercel, validar `/api/whatsapp` e os headers em preview e autorizar separadamente commit, push ou deploy. Nenhum deploy, commit ou push foi executado.
