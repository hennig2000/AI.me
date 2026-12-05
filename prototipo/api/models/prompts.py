"""Comandos de geração, montados por blocos (estilo, identidade, fundo e posição). O
serviço envia o de build_on_background(); build() e SCENES são o histórico.

Não sobrescreva uma versão: acrescente outra, porque o histórico sustenta a monografia.
"""

STYLES = {
    "cartoon_v1": {
        "pt": (
            "Transforme a fotografia em uma ilustração digital no estilo cartoon, com "
            "traço limpo, contornos definidos e cores vibrantes."
        ),
        "en": (
            "Transform the photograph into a digital cartoon illustration with clean "
            "linework, defined outlines and vibrant colors."
        ),
    },
    "cartoon_v2": {
        "pt": (
            "Transforme a fotografia em uma ILUSTRAÇÃO DESENHADA, no estilo de animação "
            "2D. O resultado deve ser inequivocamente um desenho, jamais uma fotografia: "
            "contornos pretos bem marcados, cores chapadas em áreas uniformes, "
            "sombreamento simplificado em poucos tons, sem textura de pele, sem poros, "
            "sem reflexos fotográficos e sem profundidade de campo. Estilize as formas "
            "como um ilustrador faria, mantendo apenas os traços que identificam cada "
            "indivíduo."
        ),
        "en": (
            "Transform the photograph into a HAND-DRAWN ILLUSTRATION in a 2D animation "
            "style. The result must unmistakably be a drawing, never a photograph: bold "
            "black outlines, flat colors in uniform areas, simplified shading in few "
            "tones, no skin texture, no pores, no photographic reflections and no depth "
            "of field. Stylize the forms as an illustrator would, keeping only the "
            "traits that identify each individual."
        ),
    },
}

BLOCKS = {
    "pt": {
        "identity": (
            "PRESERVE A IDENTIDADE DE TODOS OS PRESENTES NA FOTOGRAFIA, sejam pessoas "
            "ou animais. Para cada pessoa, mantenha as feições do rosto, o formato "
            "dos olhos, o penteado, a cor do cabelo, o tom de pele e a expressão. "
            "Para cada animal, mantenha a raça, a pelagem, as marcas e as proporções. "
            "Todos devem permanecer claramente reconhecíveis. Não altere estruturas "
            "faciais, não afine rostos, não idealize traços, e não acrescente nem "
            "remova indivíduos: a cena deve conter exatamente os mesmos presentes da "
            "fotografia original, nas mesmas posições relativas."
        ),
        # v2: animais só como condição e as mesmas roupas, porque a v1 acrescentava
        # animais a uma foto de uma pessoa só e escrevia letras numa camiseta.
        "identity_v2": (
            "PRESERVE A IDENTIDADE DE CADA PESSOA DA FOTOGRAFIA: mantenha as feições do rosto, "
            "o formato dos olhos, o penteado, a cor do cabelo, o tom de pele e a expressão. "
            "Se houver algum animal na fotografia, mantenha a raça, a pelagem, as marcas e as "
            "proporções dele. Todos devem permanecer claramente reconhecíveis. Não altere "
            "estruturas faciais, não afine rostos e não idealize traços. Desenhe EXATAMENTE "
            "quem está na fotografia, nem mais nem menos: se há uma só pessoa, a imagem tem "
            "uma só pessoa. Ninguém novo entra na cena, nem pessoa nem animal, mesmo que sobre "
            "espaço. Mantenha as mesmas posições relativas e as mesmas roupas, sem acrescentar "
            "textos, letras ou estampas a elas."
        ),
        "reference": (
            "São fornecidas duas imagens. A PRIMEIRA é a fotografia dos visitantes, "
            "que devem aparecer em primeiro plano. A SEGUNDA é a fotografia do ponto "
            "turístico real que deve ser reproduzido ao fundo — respeite fielmente a "
            "arquitetura, as proporções, os materiais e as cores dessa construção, "
            "ilustrando-a no mesmo estilo cartoon aplicado aos visitantes."
        ),
        "composition": (
            "Dia ensolarado, céu azul com algumas nuvens brancas e luz quente de fim "
            "de tarde. Cores vivas e saturadas, clima alegre de festa. Enquadramento "
            "de meio corpo, com todos os presentes centralizados e o ponto turístico "
            "inteiro visível atrás deles."
        ),
        "background": (
            "São fornecidas duas imagens. A PRIMEIRA é a fotografia dos visitantes. "
            "A SEGUNDA é uma ilustração pronta, que é o FUNDO FIXO do cartão-lembrança: "
            "o resultado deve ser essa mesma ilustração, agora com os visitantes "
            "desenhados dentro dela. Mantenha o fundo exatamente como está — o mesmo "
            "enquadramento, a mesma proporção, as mesmas construções, cores e traço. "
            "Não redesenhe, não recorte e não amplie o fundo, e não acrescente nenhum "
            "texto."
        ),
    },
    "en": {
        "identity": (
            "PRESERVE THE IDENTITY OF EVERYONE IN THE PHOTOGRAPH, people and animals "
            "alike. For each person, keep the facial features, the shape of the eyes, "
            "the hairstyle, hair color, skin tone and expression. For each animal, "
            "keep the breed, coat, markings and proportions. Everyone must remain "
            "clearly recognizable. Do not alter facial structures, do not slim faces, "
            "do not idealize features, and do not add or remove individuals: the "
            "scene must contain exactly the same subjects as the original photograph, "
            "in the same relative positions."
        ),
        "reference": (
            "Two images are provided. The FIRST is the photograph of the visitors, "
            "who must appear in the foreground. The SECOND is the photograph of the "
            "real landmark to be reproduced in the background — faithfully respect "
            "the architecture, proportions, materials and colors of that structure, "
            "illustrating it in the same cartoon style applied to the visitors."
        ),
        "composition": (
            "Sunny day, blue sky with a few white clouds and warm late-afternoon "
            "light. Vivid, saturated colors, a cheerful festive mood. Half-body "
            "framing, with everyone centered and the entire landmark visible behind "
            "them."
        ),
    },
}

SCENES = {
    "pt": {
        # Comparação dos provedores (objetivo 1).
        "portal_norte_v1": (
            "Mantenha os visitantes em primeiro plano. Ao fundo, substitua o cenário pelo "
            "Portal Norte de Pomerode, Santa Catarina: um grande pórtico de alvenaria "
            "em tijolo aparente vermelho-alaranjado com painéis de reboco branco, "
            "formado por três arcos — um arco central ogival alto, encimado por um "
            "frontão em degraus de estilo germânico, ladeado por dois arcos menores, "
            "cada um assentado sobre uma torre quadrada rematada por telhado "
            "piramidal escuro. Ao redor, vegetação tropical com palmeiras e "
            "araucárias, e morros verdes ao longe."
        ),
        "portal_norte_v2": (
            "Mantenha os visitantes em primeiro plano, e ao fundo o Portal Norte de "
            "Pomerode, Santa Catarina, conforme a imagem de referência fornecida."
        ),
        # Segunda rodada: os pontos de Blumenau, desenhados pelo modelo a partir
        # destas palavras e de uma fotografia de referência; retirados na versão final.
        "rua_xv": (
            "Mantenha os visitantes em primeiro plano. Ao fundo, substitua o cenário "
            "pela Rua XV de Novembro, no centro de Blumenau, Santa Catarina. "
            "ESTA É UMA RUA COMERCIAL MOVIMENTADA DE CIDADE BRASILEIRA, NÃO UMA VILA "
            "MEDIEVAL. A rua é larga e reta, de asfalto, com calçadas largas, postes "
            "de iluminação urbanos e algumas árvores. Dos dois lados há lojas comuns "
            "de dois ou três andares, de fachada LISA pintada em cores sólidas "
            "(verde, azul, creme, branco), com toldos, vitrines e placas de "
            "comércio. "
            "O ÚNICO prédio em estilo alemão é o ponto focal, bem no fundo da rua: o "
            "CASTELINHO DA HAVAN — um edifício branco de esquina, coberto por vigas "
            "de madeira ESCURA em enxaimel (Fachwerk) formando losangos e cruzes, "
            "coroado por TRÊS TORRES PONTIAGUDAS muito íngremes, com telhado de "
            "telhas marrom-avermelhadas; um relógio redondo na fachada e, no térreo, "
            "uma galeria de ARCADAS em arco. "
            "NÃO cubra os outros prédios com enxaimel — só o Castelinho tem enxaimel. "
            "NÃO desenhe ruela estreita de paralelepípedo, NÃO desenhe floreiras em "
            "todas as janelas, NÃO desenhe uma aldeia alemã de conto de fadas, NÃO "
            "desenhe arquitetura colonial portuguesa nem palmeiras. O resultado deve "
            "parecer o centro de uma cidade brasileira que tem UM prédio alemão "
            "famoso, e não uma vila europeia."
        ),
        "vila_germanica": (
            "Mantenha os visitantes em primeiro plano. Ao fundo, substitua o cenário "
            "pelo Parque Vila Germânica, em Blumenau, Santa Catarina: uma praça larga "
            "cercada por grandes pavilhões de eventos em estilo bávaro, com fachadas "
            "brancas cobertas de vigas de madeira escura em enxaimel (Fachwerk), "
            "telhados muito inclinados em telha escura, frontões em empena "
            "escalonados e uma TORRE DE RELÓGIO alta e estreita com telhado "
            "pontiagudo. Bandeirolas triangulares nas cores azul e branco da Baviera "
            "cruzando o alto da praça. "
            "NÃO desenhe arquitetura colonial portuguesa nem palmeiras: o conjunto "
            "deve parecer um parque de Oktoberfest alemão."
        ),
        "catedral": (
            "Mantenha os visitantes em primeiro plano. Ao fundo, substitua o cenário "
            "pela Catedral São Paulo Apóstolo, em Blumenau, Santa Catarina — uma "
            "igreja MODERNISTA dos arquitetos alemães Dominikus e Gottfried Böhm, "
            "NÃO uma catedral gótica. O elemento inconfundível é o campanário: uma "
            "TORRE DE PEDRA altíssima e estreita, de granito rosado-avermelhado, "
            "atravessada de alto a baixo por um ARCO PARABÓLICO ENORME e vazado, de "
            "modo que se enxerga o céu através dela; perto do topo, TRÊS ABERTURAS "
            "REDONDAS e um relógio redondo. Diante da torre, uma escadaria larga de "
            "degraus baixos sobe a partir de um muro de arrimo em pedra aparente. "
            "Atrás da torre aparece o corpo da igreja, branco, de linhas retas e "
            "modernas, com pilares verticais finos. "
            "NÃO desenhe torres gêmeas, NÃO desenhe rosáceas, arcobotantes, "
            "pináculos nem qualquer elemento gótico ou barroco."
        ),
    },
    "en": {
        "portal_norte_v1": (
            "Keep the visitors in the foreground. In the background, replace the scene "
            "with the North Gateway of Pomerode, Santa Catarina, Brazil: a large "
            "masonry gateway in exposed orange-red brick with white plaster panels, "
            "formed by three arches — a tall central pointed arch topped by a stepped "
            "gable in German style, flanked by two smaller arches, each resting on a "
            "square tower crowned with a dark pyramidal roof. Around it, tropical "
            "vegetation with palm trees and araucarias, and green hills in the distance."
        ),
        "portal_norte_v2": (
            "Keep the visitors in the foreground, and in the background the North "
            "Gateway of Pomerode, Santa Catarina, as shown in the reference image."
        ),
        "rua_xv": (
            "Keep the visitors in the foreground. In the background, replace the "
            "scene with Rua XV de Novembro, in the historic centre of Blumenau, "
            "Santa Catarina, Brazil: a narrow, gently winding commercial street "
            "lined with German half-timbered (Fachwerk) buildings, with dark exposed "
            "wooden beams forming geometric patterns over light-coloured walls, "
            "steep gabled roofs, stepped gables and wood-framed windows. Prominent "
            "in the background, the Castelinho: a multi-storey building shaped like "
            "a German medieval castle, modelled on the town of Michelstadt, with a "
            "half-timbered façade, a tower and dark pointed roofs. "
            "THIS IS A BUSY BRAZILIAN CITY SHOPPING STREET, NOT A MEDIEVAL VILLAGE: "
            "the street is wide and straight, asphalt, with broad pavements, modern "
            "street lamps and a few trees; both sides are ordinary two- and "
            "three-storey shops with FLAT façades painted in solid colours (green, "
            "blue, cream, white), with awnings, shop windows and commercial signs. "
            "Only ONE building is German in style, the focal point at the end of the "
            "street: the CASTELINHO DA HAVAN — a white corner building covered in "
            "DARK half-timbering (Fachwerk) in diamonds and crosses, crowned by "
            "THREE very steep pointed towers with reddish-brown tiled roofs, a round "
            "clock on the façade and a ground-floor ARCADE of arches. "
            "Do NOT cover the other buildings in half-timbering — only the Castelinho "
            "has it. Do NOT draw a narrow cobbled alley, do NOT put flower boxes on "
            "every window, do NOT draw a fairy-tale German village, do NOT draw "
            "Portuguese colonial architecture or palm trees."
        ),
        "vila_germanica": (
            "Keep the visitors in the foreground. In the background, replace the "
            "scene with Parque Vila Germânica, in Blumenau, Santa Catarina, Brazil: "
            "a wide square surrounded by large Bavarian-style event pavilions, with "
            "white façades covered in dark half-timbered (Fachwerk) beams, very "
            "steep dark-tiled roofs, stepped gables, and a tall narrow CLOCK TOWER "
            "with a pointed roof. Blue-and-white Bavarian triangular pennants strung "
            "across the top of the square. "
            "Do NOT draw Portuguese colonial architecture or palm trees: the place "
            "must read as a German Oktoberfest ground."
        ),
        "catedral": (
            "Keep the visitors in the foreground. In the background, replace the "
            "scene with the Cathedral of St Paul the Apostle in Blumenau, Santa "
            "Catarina, Brazil — a MODERNIST church by the German architects "
            "Dominikus and Gottfried Böhm, NOT a gothic cathedral. The unmistakable "
            "element is the bell tower: an extremely tall, narrow STONE TOWER of "
            "pinkish-red granite, pierced from top to bottom by a HUGE OPEN "
            "PARABOLIC ARCH so the sky shows through it; near the top, THREE ROUND "
            "OPENINGS and a round clock face. In front of the tower, a wide flight "
            "of shallow steps rises from an exposed stone retaining wall. Behind the "
            "tower stands the body of the church, white, with straight modern lines "
            "and slender vertical piers. "
            "Do NOT draw twin towers, rose windows, flying buttresses, spires or any "
            "gothic or baroque element."
        ),
    },
}

# Posição dos visitantes sobre cada fundo fixo, deixando livre o que identifica o
# lugar: o letreiro da Prefeitura e o Castelinho da Rua XV.
PLACEMENTS = {
    "prefeitura_v1": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos "
        "escuros e limpos, cores chapadas e sombreamento em poucos tons — e com a "
        "mesma luz quente de fim de tarde, para que pareçam parte do mesmo desenho. "
        "O fundo é a Prefeitura de Blumenau. Coloque os visitantes em pé no "
        "gramado, no centro do primeiro plano, enquadrados da cintura para cima e "
        "grandes o bastante para serem o assunto da imagem. Eles não podem cobrir "
        "o letreiro \"Ich ❤ BLUMENAU\", à direita: se faltar espaço, desloque-os "
        "para a esquerda."
    ),
    # v2: a luz passa a ser a do fundo, porque "fim de tarde" fazia o modelo amarelar o céu.
    "prefeitura_v2": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos "
        "escuros e limpos, cores chapadas e sombreamento em poucos tons — e com a "
        "mesma luz da ilustração de fundo, para que pareçam parte do mesmo desenho. "
        "O fundo é a Prefeitura de Blumenau. Coloque os visitantes em pé no "
        "gramado, no centro do primeiro plano, enquadrados da cintura para cima e "
        "grandes o bastante para serem o assunto da imagem. Eles não podem cobrir "
        "o letreiro \"Ich ❤ BLUMENAU\", à direita: se faltar espaço, desloque-os "
        "para a esquerda."
    ),
    # v3: os visitantes ficam nos dois terços da esquerda, porque "à direita" era vago
    # e deixava o letreiro coberto.
    "prefeitura_v3": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos "
        "escuros e limpos, cores chapadas e sombreamento em poucos tons — e com a "
        "mesma luz da ilustração de fundo, para que pareçam parte do mesmo desenho. "
        "O fundo é a Prefeitura de Blumenau. Coloque os visitantes em pé no "
        "gramado, em primeiro plano, enquadrados da cintura para cima e grandes o "
        "bastante para serem o assunto da imagem, ocupando apenas os dois terços "
        "da esquerda da imagem. O terço da direita, onde fica o letreiro "
        "\"Ich ❤ BLUMENAU\", fica inteiramente livre: o letreiro deve aparecer "
        "inteiro, com todas as letras visíveis."
    ),
    # Rua XV, v1: a estrutura da prefeitura_v3, com a metade da direita livre para o
    # Castelinho da primeira ilustração.
    "rua_xv_v1": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo (contornos "
        "escuros e limpos, cores chapadas e sombreamento em poucos tons) e com a "
        "mesma luz da ilustração de fundo, para que pareçam parte do mesmo desenho. "
        "O fundo é a Rua XV de Novembro, em Blumenau, com o Castelinho no fim da rua. "
        "Coloque os visitantes em pé na rua, em primeiro plano, enquadrados da "
        "cintura para cima e grandes o bastante para serem o assunto da imagem, "
        "ocupando apenas a metade da esquerda da imagem. A metade da direita, onde "
        "fica o Castelinho, fica inteiramente livre: o Castelinho deve aparecer "
        "inteiro, com as três pontas do telhado visíveis."
    ),
    # v4 (com identity_v2): "somente quem está na fotografia", porque, com uma pessoa
    # só, o modelo preenchia o espaço com animais.
    "prefeitura_v4": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos escuros e "
        "limpos, cores chapadas e sombreamento em poucos tons — e com a mesma luz da "
        "ilustração de fundo, para que pareçam parte do mesmo desenho. O fundo é a Prefeitura "
        "de Blumenau. Coloque em pé no gramado, em primeiro plano, somente quem está na "
        "fotografia, seja uma pessoa ou um grupo, enquadrados da cintura para cima e grandes o "
        "bastante para serem o assunto da imagem, ocupando apenas os dois terços da esquerda "
        "da imagem. Todos aparecem inteiros, lado a lado, sem ninguém cortado nas bordas. Não "
        "preencha o espaço com mais ninguém. O terço da direita, onde fica o letreiro "
        "\"Ich ❤ BLUMENAU\", fica inteiramente livre: o letreiro deve aparecer inteiro, com "
        "todas as letras visíveis."
    ),
    # Rua XV, v2: com o Castelinho no centro da ilustração nova, os visitantes ficam
    # na metade de baixo, e as torres, acima das cabeças.
    "rua_xv_v2": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos escuros e "
        "limpos, cores chapadas e sombreamento em poucos tons — e com a mesma luz da "
        "ilustração de fundo, para que pareçam parte do mesmo desenho. O fundo é a Rua XV de "
        "Novembro, em Blumenau, com o Castelinho no centro, no fim da rua. Coloque em pé na "
        "rua, em primeiro plano, somente quem está na fotografia, seja uma pessoa ou um grupo, "
        "enquadrados da cintura para cima e grandes o bastante para serem o assunto da imagem, "
        "ocupando a metade de baixo da imagem. Todos aparecem inteiros, lado a lado, sem "
        "ninguém cortado nas bordas. Não preencha o espaço com mais ninguém. As três torres "
        "pontiagudas do Castelinho, com os telhados marrons e a bandeira, ficam inteiramente "
        "visíveis acima das cabeças dos visitantes."
    ),
    # v3: corta os visitantes na cintura, porque de corpo inteiro eles pareciam flutuar
    # sobre a rua; a bandeira saiu do fundo e do texto.
    "rua_xv_v3": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos escuros e "
        "limpos, cores chapadas e sombreamento em poucos tons — e com a mesma luz da "
        "ilustração de fundo, para que pareçam parte do mesmo desenho. O fundo é a Rua XV de "
        "Novembro, em Blumenau, com o Castelinho no centro, no fim da rua. Coloque em primeiro "
        "plano somente quem está na fotografia, seja uma pessoa ou um grupo, perto de quem "
        "olha, enquadrados da cintura para cima: a borda de baixo da imagem corta os visitantes "
        "na altura da cintura, e as pernas e os pés não aparecem, mesmo que a fotografia mostre "
        "o corpo inteiro. Todos aparecem inteiros da cintura para cima, lado a lado, sem ninguém "
        "cortado nas bordas laterais. Não preencha o espaço com mais ninguém. As cabeças ficam "
        "abaixo dos telhados do Castelinho: as três torres pontiagudas, com os telhados marrons, "
        "ficam inteiramente visíveis acima das cabeças dos visitantes."
    ),
    # v4: visitantes no terço da esquerda e a fachada inteira livre, porque na v3 eles
    # cobriam a janela redonda do Castelinho.
    "rua_xv_v4": (
        "Desenhe os visitantes no mesmo traço da ilustração de fundo — contornos escuros e "
        "limpos, cores chapadas e sombreamento em poucos tons — e com a mesma luz da "
        "ilustração de fundo, para que pareçam parte do mesmo desenho. O fundo é a Rua XV de "
        "Novembro, em Blumenau, com o Castelinho no centro, no fim da rua. Coloque em primeiro "
        "plano somente quem está na fotografia, seja uma pessoa ou um grupo, perto de quem "
        "olha, no lado esquerdo da imagem, enquadrados da cintura para cima: a borda de baixo "
        "da imagem corta os visitantes na altura da cintura, e as pernas e os pés não aparecem, "
        "mesmo que a fotografia mostre o corpo inteiro. Como na regra dos terços, os visitantes "
        "ocupam o terço da esquerda da imagem; um grupo maior pode avançar um pouco em direção "
        "ao centro, mas nunca para a frente do Castelinho. Todos aparecem inteiros da cintura "
        "para cima, lado a lado, sem ninguém cortado nas bordas laterais. Não preencha o resto "
        "da imagem com mais ninguém: o centro e a direita continuam como na ilustração de fundo. "
        "O Castelinho fica inteiramente à vista, sem ninguém na frente: as três torres "
        "pontiagudas com os telhados marrons e a fachada branca com as vigas escuras e a janela "
        "redonda no meio."
    ),
}


def build(scene: str, with_reference: bool = False, language: str = "pt", style: str = "cartoon_v2") -> str:
    """O comando das duas primeiras rodadas (histórico): o ponto turístico desenhado
    pelo modelo a partir de palavras e, opcionalmente, de uma fotografia de referência."""
    blocks = BLOCKS[language]
    parts = [STYLES[style][language], blocks["identity"]]
    if with_reference:
        parts.append(blocks["reference"])
    parts.append(SCENES[language][scene])
    parts.append(blocks["composition"])
    return "\n\n".join(parts)


def build_on_background(placement: str, style: str = "cartoon_v2", identity: str = "identity") -> str:
    """O comando que o serviço envia: os visitantes desenhados sobre uma ilustração
    de fundo pronta, que vai ao modelo como segunda imagem."""
    blocks = BLOCKS["pt"]
    return "\n\n".join([blocks["background"], STYLES[style]["pt"], blocks[identity], PLACEMENTS[placement]])
