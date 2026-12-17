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
    { id: 'europeias',   nome: 'Europeias',         curto: 'Europeias',   desc: 'Os gigantes do futebol europeu.' }
  ],
  // Se quiser usar uma foto própria em cada categoria, coloque o caminho aqui. Ex.: 'assets/cat-retros.jpg'
  imagensCategoria: { brasileiros: '', selecoes: '', retros: '', europeias: '' },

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
