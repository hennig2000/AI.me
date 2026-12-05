"""Os pontos turísticos do totem: para cada ``point`` enviado pelo totem, o nome no
souvenir, o fundo fixo e o bloco de posicionamento do comando (prompts.PLACEMENTS)."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class Point:
    """Um ponto turístico e o que o servidor precisa saber dele."""

    key: str  # o que o totem envia como ponto da sessão
    name: str  # impresso na legenda do souvenir, em português
    background: str  # arquivo em assets/backgrounds (settings.BACKGROUNDS_DIR)
    placement: str  # entrada versionada de prompts.PLACEMENTS
    identity: str = "identity"  # versão do bloco de identidade (prompts.BLOCKS)
    # centro (x, y) e raio de um relógio no fundo, em pixels do fundo, que o
    # souvenir acerta na hora da visita (views/souvenir.py)
    clock: tuple[float, float, float] | None = None
    # o nome da legenda nos outros idiomas do totem (aime-web/js/models/i18n.js)
    names: dict[str, str] = field(default_factory=dict, hash=False)

    def name_in(self, language: str) -> str:
        """O nome da legenda no idioma da visita; sem tradução, o português."""
        return self.names.get(language, self.name)


POINTS: dict[str, Point] = {
    "prefeitura": Point(
        key="prefeitura",
        name="Prefeitura",
        # Gerada uma vez no aplicativo do Gemini, de uma foto do Pexels que dispensa
        # atribuição (o comando está no Apêndice B da monografia).
        background="prefeitura.jpg",
        placement="prefeitura_v4",
        identity="identity_v2",
        names={"en": "City Hall", "de": "Rathaus", "es": "Municipalidad", "zh": "市政厅"},
    ),
    "rua_xv": Point(
        key="rua_xv",
        name="Rua XV de Novembro",
        # Gerada uma vez no aplicativo do Gemini no traço da Prefeitura, recortada para
        # 4:3 e editada à mão (sem a bandeira da torre e o homem com o cachorro).
        background="rua_xv.jpg",
        placement="rua_xv_v4",
        identity="identity_v2",
        # A janela redonda da fachada do Castelinho.
        clock=(645.3, 432.5, 14.5),
        # Traduz-se a palavra genérica e mantém-se o nome próprio; o chinês traduz tudo.
        names={"en": "XV de Novembro Street", "de": "Straße XV de Novembro",
               "es": "Calle XV de Novembro", "zh": "十一月十五日街"},
    ),
}
