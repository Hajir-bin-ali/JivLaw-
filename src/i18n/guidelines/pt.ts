import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesPt: CommunityGuidelinesTranslation = {
  heroBadge: 'Padrões Globais de Segurança Comunitária',
  heroOfficialUpdate: 'Política Oficial do JivLaw',
  heroTitle: 'Diretrizes da Comunidade JivLaw',
  heroDescription:
    'Estas diretrizes mantêm o JivLaw como um espaço seguro, inclusivo e criativo que respeita a lei e os direitos de todos os utilizadores. Todas as regras são aplicadas de forma justa, transparente e consistente.',
  menuDesc: 'Regras de segurança de conteúdo, denúncias, moderação e sanções',
  searchPlaceholder: 'Pesquisar tópicos (ex. direitos de autor, direto, recursos, spam)...',
  searchAria: 'Pesquisar tópicos das Diretrizes da Comunidade',
  clearSearchAria: 'Limpar pesquisa',
  quickNavHeading: 'Navegação Rápida ({count} Categorias)',
  emptySearchTitle: 'Nenhum tópico encontrado',
  emptySearchHint:
    'Experimente outra palavra-chave como "violência", "direitos de autor", "denunciar" ou "sanções".',
  showAllCategoriesBtn: 'Mostrar Todas as Categorias',
  sectionPrefix: 'SECÇÃO',
  allowedExamplesTitle: 'Exemplos Permitidos',
  prohibitedExamplesTitle: 'Exemplos de Infração',
  footerCommitment:
    'Ao utilizar os serviços JivLaw, todos os utilizadores comprometem-se a manter a ética comunitária, respeitar os criadores e cumprir a legislação aplicável.',
  backToTopBtn: 'Voltar ao Topo',
  defaultBackLabel: 'Voltar',
  backToProfileBtn: 'Voltar ao Perfil',
  backToSettingsBtn: 'Voltar às Definições',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Conteúdo Permitido e Proibido',
      subtitle: 'Padrões essenciais de criatividade, segurança pública e integridade do JivLaw.',
      summary:
        'O JivLaw incentiva a expressão criativa autêntica, informativa, divertida e respeitosa. Nenhum conteúdo publicado pode pôr em risco a segurança física, psicológica ou jurídica de outros utilizadores.',
      details: [
        'Conteúdos educativos, arte, música, comédia, culinária, vlogs diários, desporto e análises de produtos são bem-vindos desde que cumpram a lei.',
        'Conteúdos que promovam automutilação, desinformação médica ou de emergência fatal ou bens ilícitos serão removidos.',
      ],
      allowedExamples: [
        'Tutoriais criativos, literacia digital, dança ou cobertura de eventos comunitários locais.',
        'Entretenimento e desafios seguros que não causem lesões nem danos ao património público.',
      ],
      prohibitedExamples: [
        'Desafios perigosos (jogos de asfixia, condução imprudente ou uso de fogo em zonas de risco).',
        'Falsas curas médicas que desencorajem cuidados de urgência ou boatos sobre desastres.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Assédio, Bullying, Ameaças e Violência',
      subtitle: 'Proteção da dignidade humana e da segurança pessoal.',
      summary:
        'O JivLaw proíbe qualquer forma de bullying, assédio direcionado, intimidação, doxxing, extorsão e glorificação da violência ou automutilação.',
      details: [
        'Não ataque repetidamente pessoas ou outros criadores através de vídeos, Duetos/Stitches ofensivos, comentários ou mensagens privadas.',
        'Partilhar dados pessoais sensíveis sem autorização (morada, identificação, dados bancários ou telefone privado) é uma infração grave.',
        'Conteúdos com violência extrema, maus-tratos a animais ou incentivo ao suicídio são estritamente proibidos.',
      ],
      allowedExamples: [
        'Crítica construtiva a obras públicas, políticas ou fenómenos sociais sem ataques pessoais nem ameaças.',
        'Campanhas de saúde mental e apoio à recuperação de vítimas de bullying.',
      ],
      prohibitedExamples: [
        'Ameaçar a integridade física de alguém nos comentários ou incitar seguidores a atacar uma conta.',
        'Divulgar a morada ou o número privado de outro utilizador sem permissão (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornografia e Conteúdo Sexual Proibido',
      subtitle: 'Manter o JivLaw seguro para todo o público em geral.',
      summary:
        'Pornografia explícita, atos sexuais, fetiches sexuais, prostituição e partilha não consensual de material íntimo (incluindo deepfakes com IA) são estritamente proibidos.',
      details: [
        'Nudez explícita e representação de atos sexuais são proibidas em vídeos, fotos de perfil, capas e transmissões ao vivo.',
        'A proibição inclui convites ou hiperligações para serviços sexuais pagos e conteúdos explícitos de terceiros.',
        'Partilhar imagens ou vídeos íntimos sem consentimento resulta na eliminação permanente da conta.',
      ],
      allowedExamples: [
        'Educação sobre saúde reprodutiva apresentada de forma científica e não explícita.',
        'Documentação de arte clássica, desportos aquáticos ou moda adequada em contexto público.',
      ],
      prohibitedExamples: [
        'Vídeos ou imagens com nudez explícita, cenas sexuais ou áudio/texto erótico explícito.',
        'Promoção de serviços de acompanhamento sexual na biografia, legendas ou mensagens diretas.',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Proteção Infantil e Segurança dos Utilizadores',
      subtitle: 'Política de tolerância zero para proteger menores.',
      summary:
        'O JivLaw aplica tolerância zero contra qualquer forma de exploração infantil, abuso sexual de menores (CSAE/CSAM), aliciamento (grooming) ou risco para menores.',
      details: [
        'Qualquer material com sexualização de menores — incluindo imagens, animações, texto ou links — é removido de imediato e comunicado às autoridades legais.',
        'É proibido contactar menores para persuadir, extorquir ou pedir material privado.',
        'Crianças e adolescentes não devem participar em conteúdos com perigo físico, substâncias ilícitas ou exploração comercial.',
      ],
      allowedExamples: [
        'Conteúdo familiar, atividades educativas e talentos artísticos/musicais seguros com supervisão dos pais.',
        'Educação de segurança digital para pais e jovens prevenindo crimes cibernéticos.',
      ],
      prohibitedExamples: [
        'Qualquer material de exploração infantil, comentários sexuais sobre menores ou tentativas de aliciamento.',
        'Filmar menores em acrobacias de alto risco em busca de visualizações ou presentes.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Discurso de Ódio e Discriminação',
      subtitle: 'Respeito pela diversidade étnica, religiosa, racial, de género e origem.',
      summary:
        'Não toleramos discursos de ódio que rebaixem a dignidade humana, propaguem estereótipos nocivos ou incitem violência contra pessoas ou grupos protegidos.',
      details: [
        'Atributos protegidos incluem etnia, raça, religião, crença, nacionalidade, género, deficiência física/mental, idade e condição médica.',
        'São proibidos insultos, desumanização, negação de tragédias humanitárias e símbolos de organizações extremistas ou de ódio.',
      ],
      allowedExamples: [
        'Debates históricos equilibrados, diálogo intercultural e educação pacífica em direitos humanos.',
        'Obras artísticas ou jornalismo que documentem esforços contra a discriminação sem promover ódio.',
      ],
      prohibitedExamples: [
        'Referir-se a grupos étnicos ou religiosos com termos depreciativos ou associá-los a ameaças sociais.',
        'Incitar exclusão, expulsão ou violência contra pessoas com deficiência ou minorias.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Fraude, Spam e Atividades Ilegais',
      subtitle: 'Proteção contra crimes financeiros, phishing e manipulação do sistema.',
      summary:
        'O JivLaw proíbe fraudes financeiras, links de phishing, apostas ilegais, venda de itens proibidos, spam automatizado e manipulação de métricas.',
      details: [
        'Transações no Jivlo Market, carteira de Moedas e presentes devem ocorrer honestamente através das ferramentas oficiais.',
        'É proibido usar bots, scripts automáticos ou múltiplas contas para manipular visualizações, gostos, comentários ou seguidores.',
        'Promover apostas online ilegais, drogas, armas ilegais ou serviços de pirataria é estritamente proibido.',
      ],
      allowedExamples: [
        'Promover pequenos negócios, obras digitais ou serviços legais no Jivlo Market com preços e descrições verídicas.',
        'Partilhar o seu portefólio ou loja oficial de forma moderada sem spam em massa.',
      ],
      prohibitedExamples: [
        'Enviar links falsos como "Reclame Moedas JivLaw Grátis" para roubar credenciais de acesso.',
        'Promover sites de apostas ilegais, esquemas financeiros fraudulentos ou inundar comentários.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Violação de Direitos de Autor e Usurpação de Identidade',
      subtitle: 'Respeito pelas obras originais e pela autenticidade das contas.',
      summary:
        'Respeite os direitos de propriedade intelectual de outros criadores e nunca se faça passar por outra pessoa, figura pública, marca ou equipa oficial JivLaw.',
      details: [
        'Carregue apenas vídeos, áudio e imagens criados por si ou com licença de utilização (incluindo o catálogo oficial e Duet/Stitch).',
        'As contas não podem usar nomes, fotos ou biografias enganosas simulando contas oficiais de terceiros ou representantes do JivLaw.',
        'Contas de paródia ou fãs devem indicar claramente o seu estatuto na biografia.',
      ],
      allowedExamples: [
        'Usar Duet, Stitch ou áudio oficial JivLaw dando crédito ao criador original.',
        'Contas de comunidade com indicação clara de "Conta de Fãs" no perfil.',
      ],
      prohibitedExamples: [
        'Descarregar o vídeo de outro criador e recarregá-lo como próprio removendo os créditos.',
        'Usar nomes como "Admin Oficial JivLaw" para solicitar códigos OTP ou palavras-passe.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Regras de Transmissão ao Vivo e Interação',
      subtitle: 'Padrões de segurança em tempo real no Live, Comentários e Mensagens.',
      summary:
        'As transmissões ao vivo (Live), comentários e mensagens devem permanecer espaços acolhedores, seguros e livres de exploração.',
      details: [
        'O anfitrião do Live é responsável por moderar a sala, incluindo silenciar ou remover espectadores que assediem ou enviem spam.',
        'É proibido transmitir ao vivo enquanto conduz ou realiza atividades que coloquem vidas em risco.',
        'É proibido prometer prémios falsos ou pressionar emocionalmente espectadores para enviarem Moedas ou Presentes.',
      ],
      allowedExamples: [
        'Sessões de perguntas e respostas, atuações acústicas, debates comunitários ou demonstrações culinárias ao vivo.',
        'Anfitriões a usar controlos de moderação para manter um chat agradável.',
      ],
      prohibitedExamples: [
        'Fazer um Live enganoso como "Envie presentes para ganhar um falso grande prémio".',
        'Enviar spam repetido ou assédio para a caixa de entrada de quem recusa interagir.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Como Denunciar Vídeos, Comentários e Contas',
      subtitle: 'Passos rápidos para ajudar a manter a comunidade JivLaw segura.',
      summary:
        'Qualquer utilizador pode denunciar confidencialmente conteúdos ou condutas infratoras diretamente na app. A identidade do denunciante nunca é revelada.',
      details: [
        'Denunciar um Vídeo: No Feed ou leitor, toque em Partilhar / Mais opções, escolha o ícone Denunciar (Bandeira), selecione o motivo e envie.',
        'Denunciar um Comentário: Abra os comentários do vídeo e escolha Denunciar no comentário infrator para enviá-lo à revisão.',
        'Denunciar ou Bloquear uma Conta: Aceda ao perfil do utilizador e toque em Denunciar (Bandeira) ou Bloquear para travar qualquer contacto.',
      ],
      allowedExamples: [
        'Denunciar vídeos de phishing ou comentários de ódio escolhendo a categoria correspondente.',
        'Usar Bloquear no Perfil ou Definições para impedir imediatamente mensagens de contas abusivas.',
      ],
      prohibitedExamples: [
        'Abusar das denúncias em massa com queixas falsas para derrubar criadores concorrentes.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Sistema de Moderação, Revisão de Denúncias e Recursos',
      subtitle: 'Aplicação transparente baseada em segurança em camadas e revisão humana.',
      summary:
        'O JivLaw utiliza uma arquitetura de segurança de três camadas que combina deteção automática preventiva, moderadores humanos para análise de contexto e auditoria de políticas.',
      details: [
        'Sistemas automáticos sinalizam possível spam, phishing ou risco, mas sanções permanentes passam sempre por verificação humana registada em log de auditoria.',
        'Cada denúncia é avaliada objetivamente com base em provas, contexto educativo/jornalístico e histórico da conta.',
        'Direito de Recurso: Se o seu conteúdo foi removido ou a conta limitada por engano, pode pedir uma revisão no Centro de Ajuda explicando o contexto.',
      ],
      allowedExamples: [
        'Enviar um recurso educado explicando que o vídeo se destina a educação de segurança ou jornalismo factual.',
      ],
      prohibitedExamples: [
        'Criar novas contas repetidamente para contornar uma revisão ou sanção ativa.',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Avisos, Restrição de Funcionalidades, Suspensão e Eliminação',
      subtitle: 'Aplicação de sanções justa, proporcional, mensurável e consistente.',
      summary:
        'Cada infração é tratada de forma justa segundo a gravidade e o historial da conta, desde avisos educativos até à remoção permanente.',
      details: [
        'Nível 1 — Aviso Oficial e Remoção de Conteúdo: Aplicado numa primeira infração ligeira; o conteúdo é ocultado ou removido com notificação explicativa.',
        'Nível 2 — Restrição Temporária de Funcionalidades: Limitação temporária de publicação, Live, comentários ou chat (ex.: 24 horas a 7 dias).',
        'Nível 3 — Suspensão Temporária da Conta: A conta é desativada temporariamente quando as infrações continuam após avisos.',
        'Nível 4 — Eliminação Permanente da Conta: Aplicada de imediato em infrações gravíssimas (CSAE, ameaças reais de violência, fraude organizada) ou reincidência grave.',
      ],
      allowedExamples: [
        'Um utilizador que recebe um aviso inicial ajusta os seus próximos vídeos e continua a criar normalmente.',
      ],
      prohibitedExamples: [
        'Ignorar vários avisos oficiais e voltar a publicar spam, discurso de ódio ou fraudes.',
      ],
    },
  ],
};
