const $ = (seletor) => document.querySelector(seletor);
const $$ = (seletor) => [...document.querySelectorAll(seletor)];

/* ===== Carrossel infinito (usado em "Informações necessárias" e "Mitos e Verdades") ===== */
function criarCarrossel({ trilho, anterior, proximo }) {
    const faixa = $(trilho);
    const DURACAO = 400; // milissegundos
    let animando = false;

    // Largura de um card + o espaço entre eles
    const passo = () => {
        const espaco = parseFloat(getComputedStyle(faixa).columnGap) || 0;
        return faixa.firstElementChild.offsetWidth + espaco;
    };

    // Desliza para a esquerda e manda o 1º card para o fim da fila
    function avancar() {
        if (animando) return;
        animando = true;
        faixa.style.transition = `transform ${DURACAO}ms ease`;
        faixa.style.transform = `translateX(${-passo()}px)`;

        setTimeout(() => {
            faixa.style.transition = 'none';
            faixa.append(faixa.firstElementChild);
            faixa.style.transform = 'none';
            animando = false;
        }, DURACAO);
    }

    // Traz o último card para o início e desliza para a direita
    function voltar() {
        if (animando) return;
        animando = true;
        faixa.style.transition = 'none';
        faixa.prepend(faixa.lastElementChild);
        faixa.style.transform = `translateX(${-passo()}px)`;
        faixa.offsetWidth; // força o navegador a aplicar a posição antes de animar
        faixa.style.transition = `transform ${DURACAO}ms ease`;
        faixa.style.transform = 'none';
        setTimeout(() => { animando = false; }, DURACAO);
    }

    $(proximo).onclick = avancar;
    $(anterior).onclick = voltar;

    // Arrastar com o dedo no celular
    let inicio = 0;
    faixa.addEventListener('touchstart', (e) => { inicio = e.touches[0].clientX; }, { passive: true });
    faixa.addEventListener('touchend', (e) => {
        const diferenca = e.changedTouches[0].clientX - inicio;
        if (diferenca < -40) avancar();
        if (diferenca > 40) voltar();
    });
}

/* ===== Doe sangue: informações necessárias ===== */
// [título, ícone do Font Awesome (https://fontawesome.com/search?o=r&m=free), texto]
const informacoes = [
    ['Quem pode doar?',     'fa-user-check',       'Ter entre 16 e 69 anos (menores de 18 com autorização) e pesar 50 kg ou mais.'],
    ['Durma bem',           'fa-bed',              'Descanse pelo menos 6 horas na noite anterior.'],
    ['Esteja bem de saúde', 'fa-heart-pulse',      'Não doe com febre, gripe, diarreia ou outro mal-estar.'],
    ['Leve documento',      'fa-id-card',          'Documento oficial com foto.'],
    ['Alimente-se',         'fa-utensils',         'Não vá em jejum. Evite comida gordurosa antes.'],
    ['Evite álcool',        'fa-wine-glass-empty', 'Não beba nas 12 horas anteriores à doação.'],
    ['Depois da doação',    'fa-glass-water',      'Beba líquidos, descanse e evite esforço intenso por algumas horas.']
];

$('#trilho').innerHTML = informacoes
    .map(([titulo, icone, texto]) => `
        <article class="card">
            <h3>${titulo}</h3>
            <div class="miolo">
                <i class="fa-solid ${icone}" aria-hidden="true"></i>
                <span>${texto}</span>
            </div>
        </article>`)
    .join('');

criarCarrossel({ trilho: '#trilho', anterior: '#anterior', proximo: '#proximo' });

/* ===== Mapas: busca por endereço, filtros e localização ===== */
function ligarMapa({ campo, mapa, botao, termos, filtros }) {
    const entrada = $(campo);
    const quadro = $(mapa);
    let tipo = 'todos';
    let espera;

    // Ex.: "UPA 24 horas perto de Sorocaba"
    function atualizar(local) {
        const termo = termos[tipo] || termos.todos;
        const busca = local ? `${termo} perto de ${local}` : termo;
        quadro.src = `https://www.google.com/maps?q=${encodeURIComponent(busca)}&output=embed`;
    }

    // Digitar atualiza após uma pausa; Enter atualiza na hora
    entrada.oninput = () => {
        clearTimeout(espera);
        espera = setTimeout(() => atualizar(entrada.value.trim()), 600);
    };

    entrada.onkeydown = (evento) => {
        if (evento.key === 'Enter') {
            clearTimeout(espera);
            atualizar(entrada.value.trim());
        }
    };

    $(botao).onclick = () => {
        if (!navigator.geolocation) {
            alert('Seu navegador não permite usar a localização.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (posicao) => atualizar(`${posicao.coords.latitude},${posicao.coords.longitude}`),
            () => alert('Não conseguimos pegar sua localização. Digite seu endereço no campo.')
        );
    };

    if (filtros) {
        $$(`${filtros} [data-tipo]`).forEach((botaoFiltro) => {
            botaoFiltro.onclick = () => {
                tipo = botaoFiltro.dataset.tipo;
                $$(`${filtros} [data-tipo]`)
                    .forEach((outro) => outro.classList.toggle('ativa', outro === botaoFiltro));
                atualizar(entrada.value.trim());
            };
        });
    }
}

ligarMapa({
    campo: '#busca',
    mapa: '#mapa',
    botao: '#btn-local-doacao',
    termos: { todos: 'hemocentro' }
});

ligarMapa({
    campo: '#busca-ubs',
    mapa: '#mapa-ubs',
    botao: '#btn-local',
    termos: { todos: 'UBS' }
});

ligarMapa({
    campo: '#busca-atend',
    mapa: '#mapa-atend',
    botao: '#btn-local-atend',
    filtros: '#filtros-atend',
    termos: {
        todos: 'UBS UPA hospital hemocentro',
        ubs: 'UBS',
        upa: 'UPA 24 horas',
        hospital: 'hospital',
        hemocentro: 'hemocentro'
    }
});

/* ===== Compatibilidade sanguínea: clicar em uma linha ===== */
const linhas = $$('#tabela tbody tr');

function selecionar(linha) {
    linhas.forEach((outra) => outra.classList.toggle('selecionada', outra === linha));

    const [tipo, doa, recebe] = [...linha.cells].map((celula) => celula.textContent);

    $('#detalhe').innerHTML = `
        <p><strong>Tipo sanguíneo ${tipo}</strong></p>
        <p><strong>Doa para:</strong> ${doa}</p>
        <p><strong>Recebe de:</strong> ${recebe}</p>
        <p>Referência para transfusão de hemácias. A compatibilidade é confirmada pela equipe de saúde.</p>`;
}

linhas.forEach((linha) => {
    linha.onclick = () => selecionar(linha);
    linha.onkeydown = (evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            selecionar(linha);
        }
    };
});

/* ===== Vacinação: vacinas por fase da vida ===== */
const calendarioVacinas = {
    'Bebês': [
        ['Ao nascer', 'BCG (tuberculose grave), hepatite B'],
        ['2 e 4 meses', 'Penta, VIP (pólio), pneumocócica, rotavírus'],
        ['3 e 5 meses', 'Meningocócica C'],
        ['6 meses', 'Penta, VIP, gripe, COVID-19'],
        ['9 meses', 'Febre amarela, COVID-19']
    ],
    'Crianças': [
        ['12 meses', 'Pneumocócica, meningocócica ACWY, tríplice viral (sarampo, caxumba, rubéola)'],
        ['15 meses', 'DTP, VIP, hepatite A, tetraviral (inclui catapora)'],
        ['4 anos', 'DTP, febre amarela, varicela']
    ],
    'Adolescentes': [
        ['9 a 14 anos', 'HPV (cânceres ligados ao vírus)'],
        ['11 a 14 anos', 'Meningocócica ACWY'],
        ['Conforme histórico', 'Hepatite B, dT, tríplice viral, febre amarela']
    ],
    'Adultos': [
        ['A cada 10 anos', 'dT (difteria e tétano)'],
        ['Conforme histórico', 'Hepatite B, tríplice viral, febre amarela']
    ],
    'Gestantes': [
        ['Na gestação', 'Hepatite B, dT, gripe, COVID-19'],
        ['A partir da 20ª semana', 'dTpa (protege o bebê da coqueluche)'],
        ['A partir da 28ª semana', 'VSR (bronquiolite no bebê)']
    ],
    '60 anos ou mais': [
        ['Todo ano', 'Gripe'],
        ['Conforme orientação', 'COVID-19'],
        ['Conforme histórico', 'dT, hepatite B']
    ]
};

$('#faixas').innerHTML = Object.keys(calendarioVacinas)
    .map((faixa) => `<button type="button" class="faixa">${faixa}</button>`)
    .join('');

const botoesFaixa = $$('#faixas .faixa');

function mostrarFaixa(botao) {
    botoesFaixa.forEach((outro) => outro.classList.toggle('ativa', outro === botao));

    $('#calendario').innerHTML =
        '<thead><tr><th>Quando</th><th>Vacinas e proteção</th></tr></thead><tbody>' +
        calendarioVacinas[botao.textContent]
            .map(([quando, vacinas]) => `<tr><th scope="row">${quando}</th><td>${vacinas}</td></tr>`)
            .join('') +
        '</tbody>';
}

botoesFaixa.forEach((botao) => { botao.onclick = () => mostrarFaixa(botao); });
mostrarFaixa(botoesFaixa[0]); // abre "Bebês"

/* ===== Vacinação: campanhas em destaque ===== */
// Troque títulos, imagens e links pelas campanhas que estiverem ativas.
const campanhas = [
    {
        titulo: 'Vacine-se contra a gripe',
        imagem: 'images/campanhas/gripe.jpg',
        link: 'https://www.gov.br/saude/pt-br/vacinacao',
        ajuste: 'contain',   // mostra o cartaz inteiro
        fundo: '#064b27'     // cor que preenche as sobras
    },
    {
        titulo: 'Multivacinação: crianças e adolescentes menores de 15 anos',
        imagem: 'images/campanhas/multivacinacao.jpg',
        link: 'https://www.gov.br/saude/pt-br/vacinacao',
        ajuste: 'contain',
        fundo: '#ffffff'
    },
    {
        titulo: 'Vacinação contra a dengue',
        imagem: 'images/campanhas/dengue.jpg',
        link: 'https://www.gov.br/saude/pt-br/vacinacao',
        ajuste: 'cover',     // preenche o card, cortando um pouco as laterais
        fundo: '#1e5b2a'
    }
];

const trilhoCampanhas = $('#slides');
let campanhaAtual = 0;
let relogio;

trilhoCampanhas.innerHTML = campanhas
    .map((c) => `
        <a class="slide" href="${c.link}" target="_blank" rel="noopener" style="background:${c.fundo}">
            <img src="${c.imagem}" alt="${c.titulo}" style="object-fit:${c.ajuste}" onerror="this.remove()">
            <span>${c.titulo}</span>
        </a>`)
    .join('');

$('#pontos').innerHTML = campanhas
    .map((_, i) => `<button type="button" class="ponto" aria-label="Campanha ${i + 1}"></button>`)
    .join('');

const slidesLista = [...trilhoCampanhas.children];
const pontosLista = $$('#pontos .ponto');

// Centraliza a campanha escolhida (as vizinhas aparecem pela metade)
function irParaCampanha(indice) {
    campanhaAtual = (indice + campanhas.length) % campanhas.length;

    const espaco = parseFloat(getComputedStyle(trilhoCampanhas).columnGap) || 0;
    const largura = slidesLista[0].offsetWidth;
    const janela = $('#slides-janela').clientWidth;
    const deslocamento = janela / 2 - largura / 2 - campanhaAtual * (largura + espaco);

    trilhoCampanhas.style.transform = `translateX(${deslocamento}px)`;
    slidesLista.forEach((s, i) => s.classList.toggle('ativo', i === campanhaAtual));
    pontosLista.forEach((p, i) => p.classList.toggle('ativo', i === campanhaAtual));
}

pontosLista.forEach((ponto, i) => { ponto.onclick = () => irParaCampanha(i); });

// Clicar numa campanha vizinha a traz para o centro; clicar na central abre o link
slidesLista.forEach((slide, i) => {
    slide.onclick = (evento) => {
        if (i !== campanhaAtual) {
            evento.preventDefault();
            irParaCampanha(i);
        }
    };
});

// Troca sozinho a cada 5 segundos (pausa com o mouse em cima)
function iniciarRelogio() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearInterval(relogio);
    relogio = setInterval(() => irParaCampanha(campanhaAtual + 1), 5000);
}

$('.campanhas').onmouseenter = () => clearInterval(relogio);
$('.campanhas').onmouseleave = iniciarRelogio;
addEventListener('resize', () => irParaCampanha(campanhaAtual));

irParaCampanha(0);
iniciarRelogio();

/* ===== Prevenção: hábitos ===== */
// [título, ícone do Font Awesome, texto]. Os quadradinhos alternam de cor e de lado.
const habitos = [
    ['Alimentação equilibrada',           'fa-apple-whole',    'Consuma frutas, verduras e legumes. Uma alimentação variada contribui para o bom funcionamento do organismo.'],
    ['Pratique atividades físicas',       'fa-person-running', 'Movimente seu corpo regularmente. A atividade física contribui para a saúde cardiovascular, física e mental.'],
    ['Tenha boas noites de sono',         'fa-moon',           'Dormir bem ajuda na recuperação do organismo, na memória e no equilíbrio emocional.'],
    ['Higienize as mãos',                 'fa-hands-bubbles',  'Higienize as mãos frequentemente, principalmente antes das refeições e após utilizar o banheiro.'],
    ['Proteja a sua pele do sol',         'fa-sun',            'Utilize protetor solar, evite exposição excessiva e procure ficar na sombra nos horários de maior incidência solar.'],
    ['Evite cigarro e excesso de álcool', 'fa-ban-smoking',    'Evitar o tabaco e o consumo de bebidas alcoólicas reduz riscos à saúde e ajuda a prevenir diversas doenças.']
];

$('#habitos').innerHTML = habitos
    .map(([titulo, icone, texto], i) => {
        const cor = i % 2 === 0 ? 'verde' : 'vermelho';
        const lado = i % 2 === 0 ? '' : ' inverso';
        return `
            <article class="habito${lado}">
                <span class="icone ${cor}"><i class="fa-solid ${icone}" aria-hidden="true"></i></span>
                <div class="texto">
                    <h3 class="${cor}-titulo">${titulo}</h3>
                    <p>${texto}</p>
                </div>
            </article>`;
    })
    .join('');

// Cada hábito desliza para dentro ao chegar na tela
const observador = new IntersectionObserver((itens) => {
    itens.forEach((item) => {
        if (item.isIntersecting) {
            item.target.classList.add('visivel');
            observador.unobserve(item.target);
        }
    });
}, { threshold: 0.25 });

$$('.habito').forEach((habito) => observador.observe(habito));

/* ===== Prevenção: mitos e verdades ===== */
// [tipo ('mito' ou 'verdade'), afirmação, explicação]
const mitosVerdades = [
    ['mito',    'A vacina contra a gripe causa gripe',
                'As vacinas usadas no Brasil não têm vírus vivo capaz de causar a doença. Pode haver dor no braço ou febre baixa, que passam em poucos dias.'],
    ['verdade', 'Protetor solar é importante mesmo em dias nublados',
                'Boa parte dos raios UV atravessa as nuvens. Use protetor todos os dias e reaplique ao longo do dia.'],
    ['mito',    'Quem tem tatuagem nunca pode doar sangue',
                'Pode doar depois do prazo de espera definido pelo hemocentro. Na triagem, informe quando fez a tatuagem.'],
    ['verdade', 'Lavar as mãos ajuda a prevenir doenças',
                'Água e sabão evitam muitas infecções, como diarreia e gripe. Lave antes de comer e depois de usar o banheiro.'],
    ['mito',    'Doar sangue deixa o sangue fraco',
                'O corpo repõe o que foi doado: o líquido em poucos dias e as células do sangue em algumas semanas.'],
    ['verdade', 'Dormir bem faz bem à saúde',
                'O sono ajuda a recuperação do corpo, a memória e o humor. Adultos costumam precisar de 7 a 9 horas por noite.'],
    ['mito',    'Antibiótico serve para tratar gripe',
                'A gripe é causada por vírus, e antibióticos só agem contra bactérias. Use apenas com receita médica.'],
    ['verdade', 'Vacinar continua importante quando a doença parece rara',
                'Se a vacinação cai, doenças controladas podem voltar. Manter a caderneta em dia protege você e quem está perto.']
];

$('#trilho-mitos').innerHTML = mitosVerdades
    .map(([tipo, afirmacao, explicacao]) => {
        const ehMito = tipo === 'mito';
        return `
            <article class="card ${tipo}">
                <h3>${afirmacao}</h3>
                <div class="miolo">
                    <i class="fa-solid ${ehMito ? 'fa-circle-xmark' : 'fa-circle-check'}" aria-hidden="true"></i>
                    <span>${explicacao}</span>
                    <strong class="etiqueta">${ehMito ? 'MITO!' : 'VERDADE!'}</strong>
                </div>
            </article>`;
    })
    .join('');

criarCarrossel({ trilho: '#trilho-mitos', anterior: '#anterior-mitos', proximo: '#proximo-mitos' });

/* ===== Botão flutuante de navegação ===== */
const flutuante = $('#navflutuante');
const botaoNav = $('#nf-botao');
const grupos = $$('.nf-grupo');
const linksNav = $$('.nf-sub a');
let grupoAtual = null; // grupo da seção em que a pessoa está

// Abre as subcategorias de um grupo e fecha as outras (sem argumento, fecha todas)
function expandirGrupo(grupo) {
    grupos.forEach((g) => {
        g.classList.toggle('aberto', g === grupo);
        g.querySelector('button').setAttribute('aria-expanded', g === grupo);
    });
}

function abrirMenuNav(abrir) {
    flutuante.classList.toggle('aberto', abrir);
    botaoNav.setAttribute('aria-expanded', abrir);
    botaoNav.setAttribute('aria-label', abrir ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    expandirGrupo(abrir ? grupoAtual : null); // ao abrir, já mostra as opções da seção atual
}

function atualizarNavegacao() {
    // Aparece quando "Doe sangue" chega na metade de cima da tela
    const aparece = $('#doacao').getBoundingClientRect().top <= innerHeight * 0.5;
    flutuante.classList.toggle('visivel', aparece);
    if (!aparece) abrirMenuNav(false);

    // Destaca a subcategoria e o grupo da seção em que a pessoa está
    let atual = null;
    linksNav.forEach((link) => {
        if ($(link.hash).getBoundingClientRect().top <= innerHeight * 0.4) atual = link;
    });
    linksNav.forEach((link) => link.classList.toggle('ativo', link === atual));

    grupoAtual = atual ? atual.closest('.nf-grupo') : null;
    grupos.forEach((g) => g.classList.toggle('ativo', g === grupoAtual));
}

// No máximo uma atualização por quadro, para não pesar na rolagem
let aguardandoQuadro = false;
function aoRolar() {
    if (aguardandoQuadro) return;
    aguardandoQuadro = true;
    requestAnimationFrame(() => {
        atualizarNavegacao();
        aguardandoQuadro = false;
    });
}

addEventListener('scroll', aoRolar, { passive: true });
addEventListener('resize', aoRolar);

botaoNav.onclick = () => abrirMenuNav(!flutuante.classList.contains('aberto'));

grupos.forEach((g) => {
    g.querySelector('button').onclick = () => expandirGrupo(g.classList.contains('aberto') ? null : g);
});

// Fecha o menu ao escolher um destino, ao clicar fora ou ao apertar Esc
$$('#navflutuante a').forEach((link) => { link.onclick = () => abrirMenuNav(false); });

document.addEventListener('click', (evento) => {
    if (!flutuante.contains(evento.target)) abrirMenuNav(false);
});

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') abrirMenuNav(false);
});

atualizarNavegacao();