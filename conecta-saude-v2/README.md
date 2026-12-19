# Conecta Saúde

## Descrição
O Conecta Saúde é uma plataforma digital gratuita que reúne, em um só lugar, localizadores de serviços de saúde pública, informações sobre doação de sangue e vacinação, para tornar o acesso à informação mais simples, acessível e organizado.

## Por que foi construído

Informações sobre saúde pública existem, mas costumam estar espalhadas em vários sites, em linguagem técnica e difíceis de achar na hora em que a pessoa mais precisa. O Conecta Saúde nasceu para reunir o essencial em um só lugar, de forma simples e gratuita.

Os objetivos do projeto são:

- **Facilitar o acesso à informação:** ajudar a pessoa a descobrir qual serviço de saúde procurar (UBS, UPA, hospital ou hemocentro) e como chegar até ele.
- **Incentivar a doação voluntária de sangue:** explicar quem pode doar, como se preparar e a importância da doação, com informações educativas sobre compatibilidade sanguínea.
- **Apoiar a vacinação:** mostrar o calendário por fase da vida, as campanhas em destaque e onde se vacinar.
- **Promover prevenção e conscientização:** apresentar hábitos saudáveis e desfazer mitos comuns sobre saúde.
- **Incluir todos os públicos:** manter a interface clara, com navegação por rolagem, botões grandes e um menu flutuante, para quem tem pouca familiaridade com tecnologia, sem deixar de atender jovens e adultos.

## Com o que foi construído

O site é estático e não usa frameworks nem bibliotecas de JavaScript. Tudo roda direto no navegador.

| Uso | Tecnologia |
| --- | --- |
| Estrutura | HTML5 |
| Visual e responsividade | CSS3 (variáveis, Grid, Flexbox, `clamp()` e media queries) |
| Interatividade | JavaScript puro (carrosséis infinitos, tabelas interativas, filtros, menu flutuante e animações ao rolar a página) |
| Ícones | [Font Awesome 6](https://fontawesome.com), via CDN |
| Fonte | [Montserrat](https://fonts.google.com/specimen/Montserrat), via Google Fonts |
| Mapas | Google Maps incorporado por `iframe`, com busca por endereço e geolocalização do navegador |


## Como executar

1. Baixe ou clone o projeto.
2. Abra a pasta no VS Code.
3. Instale a extensão **Live Server**, clique com o botão direito em `index.html` e escolha **Open with Live Server**.

É necessário ter internet para carregar os mapas, os ícones e a fonte.

## Fontes de referência

- [Calendário Nacional de Vacinação, Ministério da Saúde](https://www.gov.br/saude/pt-br/vacinacao/calendario)
- [Doação de sangue, Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/saes/doacao-de-sangue)
- [Guia Hemovida, regras para doação de sangue](https://www.gov.br/pt-br/servicos/consultar-o-guia-hemovida-para-obter-as-regras-para-doacao-de-sangue)

