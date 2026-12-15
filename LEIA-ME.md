# Manto da Bola — Loja virtual

Site pronto (HTML + CSS + JavaScript, sem instalar nada). Funciona em qualquer hospedagem gratuita.

## 1. Ver o site no seu computador
Abra a pasta e dê dois cliques em `index.html`.

## 2. Preços (já configurados em `js/config.js`)
- 1 camisa: R$ 109,90 · 2 camisas: R$ 199,90 · 3 camisas: R$ 279,90 (a cada 3 camisas o pacote se repete).
- Retrô: R$ 139,90 sozinha. Dentro de um combo ela paga a diferença (R$ 30,00) em cima do preço do pacote.
  Se preferir outra regra para retrô, me avise.

## 3. Colocar o site no ar de graça (GitHub Pages)
1. Crie uma conta em github.com e um repositório novo (ex.: `loja`), público.
2. Extraia o zip e envie **todo o conteúdo da pasta** para o repositório (botão **Add file → Upload files**, arraste tudo, **Commit changes**). O `index.html` precisa ficar na raiz.
3. Vá em **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**.
4. Em 1–2 minutos o site abre em `https://SEU-USUARIO.github.io/loja/`.

(Alternativas sem GitHub: Netlify Drop, Cloudflare Pages ou Vercel.)

## 4. Cadastrar camisas e publicar para todos
1. Abra `seu-site/#/admin` (ou "Área da loja" no rodapé) e entre com a senha do painel (`js/config.js`).
2. Cadastre as camisas com fotos. Enquanto isso, elas ficam só no seu navegador (rascunho).
3. No fim da página do painel, em **Publicar para todos (GitHub)**, preencha seu usuário, o nome do repositório e o **token** (veja "Como criar o token" no próprio painel — é uma vez só) e clique em **Publicar no GitHub**.
4. O painel envia as fotos e a lista para o repositório. Em 1–2 minutos todos veem no site. Para trocar algo depois, repita: edite e publique de novo.

Dicas: use "Descartar rascunho" se editar em outro aparelho e quiser voltar ao que está publicado. O token fica salvo só no seu navegador: não compartilhe.

*(Opcional, mais avançado)* Em vez do GitHub, dá para usar o Supabase (banco online): rode `supabase-setup.sql`, crie seu usuário e preencha `supabase` em `js/config.js`.

## 5. Tamanhos
P, M, G, GG e G1 (edite em `js/config.js` se quiser incluir G2). Em cada camisa você marca quais existem.

## 6. Frete e pedidos
No carrinho o cliente escolhe o **modelo de frete** (Ainda não sei / Correios PAC / Correios SEDEX / Motoboy-entrega local / Retirada). O site **não cobra frete**: você confirma o valor no WhatsApp. Para mudar as opções, edite `fretes` em `js/config.js`.

Ao finalizar, o cliente informa nome, telefone, CEP, cidade, estado, endereço, complemento, pagamento preferido e observações. É aberto o WhatsApp (11) 96083-7887 com o **pedido completo**: número do pedido (ex.: MB-261215-HA2Y), data e hora, dados do cliente, entrega, modelo de frete, itens com tamanho e quantidade, subtotal, desconto, total das camisas e observações. Nenhum pagamento é feito no site.

## Revise antes de publicar
- As 16 camisas com ilustração são **exemplos** (só a camisa do Brasil tem foto real): exclua-as no painel.
- Os textos de políticas (trocas, envio, privacidade) são modelos básicos — ajuste ao seu negócio.
