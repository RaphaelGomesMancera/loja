/* =========================================================
   CONFIGURAÇÕES DA LOJA  —  MANTO DA BOLA
   ========================================================= */
window.MB = window.MB || {};
MB.config = {
  nome: 'Manto da Bola',
  whatsapp: '5511960837887',            // número com DDI + DDD (usado em wa.me)
  whatsappExibir: '(11) 96083-7887',
  instagram: 'mantodabola_',
  instagramUrl: 'https://www.instagram.com/mantodabola_/',

  // Preço do pacote conforme a quantidade de camisas (a cada 3 camisas aplica o valor de 3)
  precoBase: 109.90,   // camisa tradicional (individual)
  pacotes: { 1: 109.90, 2: 199.90, 3: 279.90 },
  // Camisas com preço acima do tradicional (ex.: Retrô R$ 139,90) entram nos combos pagando a diferença.

  // Tamanhos oferecidos (do P ao G1)
  tamanhos: ['P', 'M', 'G', 'GG', 'G1'],

  // Modelos de frete: o cliente escolhe e VOCÊ confirma o valor no WhatsApp. Edite à vontade.
  fretes: [
    { id: 'combinar', nome: 'Ainda não sei — quero ver com vocês', desc: 'Vocês me passam as opções e valores pelo WhatsApp.' },
    { id: 'pac',      nome: 'Correios — PAC (econômico)',          desc: 'Mais barato, prazo maior. Valor calculado pelo CEP.' },
    { id: 'sedex',    nome: 'Correios — SEDEX (rápido)',           desc: 'Entrega mais rápida. Valor calculado pelo CEP.' },
    { id: 'motoboy',  nome: 'Motoboy / entrega local',             desc: 'Para quem mora perto. Valor combinado no atendimento.' },
    { id: 'retirada', nome: 'Retirada com a gente',                desc: 'Sem frete. Combinamos local e horário no WhatsApp.' }
  ],
  pagamentos: ['A combinar', 'Pix', 'Cartão de crédito', 'Cartão de débito'],

  // Endereço secreto do painel: https://mantodabola.com.br/#/<rotaAdmin>  (não há link para ele no site)
  rotaAdmin: 'gestao-mb-4k7q',

  // Tema de Natal: 'natal' liga (visual, neve, ofertas e logo de Natal). Deixe '' para voltar ao normal depois das festas.
  tema: 'natal',
  logoNatal: 'assets/logo-natal.png',

  categorias: [
    { id: 'brasileiros', nome: 'Times Brasileiros', curto: 'Brasileiros', desc: 'Os maiores clubes do Brasil, do Sul ao Nordeste.' },
    { id: 'selecoes',    nome: 'Seleções',          curto: 'Seleções',    desc: 'Vista a camisa da sua seleção favorita.' },
    { id: 'retros',      nome: 'Retrôs',            curto: 'Retrôs',      desc: 'Camisas que marcaram época e viraram lenda.' },
    { id: 'europeias',   nome: 'Europeias',         curto: 'Europeias',   desc: 'Os gigantes do futebol europeu.' },
    { id: 'regatas',     nome: 'Regatas',           curto: 'Regatas',     desc: 'Camisas regata para o calor do futebol.' }
  ],
  // Para quem é a camisa (cadastrado no painel). Cada público tem seus tamanhos.
  publicos: [
    { id: 'masculino', nome: 'Masculino', desc: 'Camisas masculinas, do P ao G1.' },
    { id: 'feminino',  nome: 'Feminino',  desc: 'Camisas femininas (baby look), do PP ao GG.' },
    { id: 'infantil',  nome: 'Infantil',  desc: 'Camisas infantis, dos 2 aos 16 anos.' }
  ],
  tamanhosPublico: {
    masculino: ['P', 'M', 'G', 'GG', 'G1'],
    feminino:  ['PP', 'P', 'M', 'G', 'GG'],
    infantil:  ['2', '4', '6', '8', '10', '12', '14', '16']
  },

  // Personalização (valores por camisa)
  personalizacao: { nomeNumero: 60, patch: 25, estampaAPartir: 40 },
  // Sugestões de estampas (fotos em assets/estampas). Sem preço: o valor é combinado no WhatsApp.
  estampas: [
    { img: 'assets/estampas/assaltantes-vermelho.jpg', titulo: 'Assaltantes — vermelho' },
    { img: 'assets/estampas/assaltantes-amarelo.jpg',  titulo: 'Assaltantes — amarelo' },
    { img: 'assets/estampas/assaltantes-azul.jpg',     titulo: 'Assaltantes — azul' },
    { img: 'assets/estampas/assaltantes-brasil.jpg',   titulo: 'Assaltantes — Brasil' },
    { img: 'assets/estampas/penta-do-brasil.jpg',      titulo: 'Penta do Brasil' },
    { img: 'assets/estampas/coringa-trofeus.jpg',      titulo: 'Coringa e troféus' },
    { img: 'assets/estampas/mascaras.jpg',             titulo: 'Máscaras — chora agora, ri depois' },
    { img: 'assets/estampas/palhaco.jpg',              titulo: 'Palhaço — chora agora, ri depois' },
    { img: 'assets/estampas/galo-00.jpg',              titulo: 'Galo 00' },
    { img: 'assets/estampas/sao-jorge.jpg',            titulo: 'São Jorge' },
    { img: 'assets/estampas/quadro-nome-numero.jpg',   titulo: 'Quadro: nome + número com fotos' },
    { img: 'assets/estampas/nome-numero-fotos-1.jpg',  titulo: 'Nome + número com fotos' },
    { img: 'assets/estampas/nome-numero-fotos-2.jpg',  titulo: 'Nome + número com fotos' },
    { img: 'assets/estampas/nome-numero-fotos-3.jpg',  titulo: 'Número com foto e assinatura' }
  ],
  patchesFoto: 'assets/patches/patches-disponiveis.jpg',

  // Se quiser usar uma foto própria em cada categoria, coloque o caminho aqui. Ex.: 'assets/cat-retros.jpg'
  imagensCategoria: { brasileiros: '', selecoes: '', retros: '', europeias: '', regatas: '' },

  /* ---------- PAINEL ADMIN COMPARTILHADO (Supabase – gratuito) ----------
     Deixe vazio para usar o "modo local" (alterações só no seu navegador).
     Preencha com os dados do seu projeto Supabase para que TODAS as pessoas
     vejam as camisas que você cadastrar. Veja o LEIA-ME.md, passo a passo.   */
  supabase: {
    url: '',        // ex.: 'https://abcdxyz.supabase.co'
    anonKey: '',    // chave "anon public" (pode ficar no site)
    bucket: 'produtos'
  },
  // Senha do painel no MODO LOCAL (sem Supabase). Troque! Não é segurança real.
  senhaAdminLocal: 'Mantodabuela1010'
};
MB.config.logo = MB.config.tema === 'natal' ? MB.config.logoNatal : 'assets/logo.png';
