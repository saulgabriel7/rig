// Playbooks práticos de produção para a missão Vídeo e Motion.

export interface PlaybookRequirement {
  item: string;
  purpose: string;
}

export interface PlaybookStep {
  order: number;
  title: string;
  duration: string;
}

export interface ScriptFormulaItem {
  order: number;
  role: string;
  example: string;
}

export interface PlaybookPrompt {
  id: string;
  title: string;
  whenToUse: string;
  content: string;
}

export interface VideoPlaybook {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  sourceUrl: string;
  format: string;
  expectationNote: string;
  requirements: PlaybookRequirement[];
  steps: PlaybookStep[];
  scriptFormula: ScriptFormulaItem[];
  scriptTips: string[];
  prompts: PlaybookPrompt[];
  voiceCloneSteps: string[];
  preRenderChecklist: string[];
}

export const VIDEO_PLAYBOOKS: VideoPlaybook[] = [{
  "id": "lido-ad-remotion",
  "title": "Playbook Lido — Anúncio vertical em Remotion + IA",
  "subtitle": "Fluxo completo para criar anúncios verticais (9:16, 60 fps) de um app em código com Claude Code, Remotion, faster-whisper e Higgsfield.",
  "author": "Marcos Levi (Levi Lab · @marcoslevic)",
  "sourceUrl": "https://levilab.site",
  "format": "1080×1920 (9:16) · 60 fps · ~35 s · H.264 CRF 12",
  "expectationNote": "A primeira versão sai boa, mas não perfeita. Conte com 2 a 4 pedidos de ajuste no Remotion Studio antes do render final.",
  "requirements": [
    {
      "item": "Claude Code",
      "purpose": "Escreve o roteiro, cria as cenas em Remotion e renderiza o vídeo (app do Claude na aba Code ou terminal, plano Pro ou Max)."
    },
    {
      "item": "Narração (narracao.wav)",
      "purpose": "Sua voz gravada no celular ou clonada com IA (Seed Audio). Salve na pasta do projeto como narracao.wav."
    },
    {
      "item": "Efeitos sonoros",
      "purpose": "Pop, whoosh, notificação e impacto. Só voz + efeitos curtos, sem música de fundo."
    },
    {
      "item": "Node.js + Remotion + faster-whisper",
      "purpose": "Se não tiver instalados, o próprio Claude instala. Remotion é gratuito para pessoa física e empresas pequenas."
    }
  ],
  "steps": [
    {
      "order": 1,
      "title": "Montar o roteiro com a fórmula em 8 frases",
      "duration": "10 min"
    },
    {
      "order": 2,
      "title": "Gravar ou clonar a narração (narracao.wav)",
      "duration": "5 min"
    },
    {
      "order": 3,
      "title": "Colar o prompt no Claude Code e deixar gerar",
      "duration": "30 a 60 min"
    },
    {
      "order": 4,
      "title": "Revisar no Remotion Studio e renderizar",
      "duration": "10 min"
    }
  ],
  "scriptFormula": [
    {
      "order": 1,
      "role": "Um número que assusta",
      "example": "\"Você tem 1.284 mensagens não lidas.\""
    },
    {
      "order": 2,
      "role": "Três exemplos engraçados da dor",
      "example": "\"Metade é áudio.\" · \"O grupo da família mandou bom dia. Com florzinha.\" · \"O do condomínio tá brigando pela vaga 14.\""
    },
    {
      "order": 3,
      "role": "O golpe final da dor",
      "example": "\"E o do trabalho… mandou mensagem às 23h47.\""
    },
    {
      "order": 4,
      "role": "Quanto custa (por dia e por ano)",
      "example": "\"Você perde umas 2 horas por dia…\" (na tela: 730 h por ano)"
    },
    {
      "order": 5,
      "role": "A solução",
      "example": "\"Por isso a gente criou o Lido.\""
    },
    {
      "order": 6,
      "role": "O app resolvendo, na tela",
      "example": "\"Ele lê todos os seus grupos e te resume tudo. Em três linhas.\""
    },
    {
      "order": 7,
      "role": "Três palavras + slogan",
      "example": "\"Leu. Entendeu. Pronto.\" · \"Lido. Leia só o que importa.\""
    },
    {
      "order": 8,
      "role": "A virada + a chamada",
      "example": "\"Ah… e esse vídeo inteiro? O Claude fez cada quadro. Até essa voz é um clone meu. Comenta LIDO que eu te mando como fazer.\""
    }
  ],
  "scriptTips": [
    "Dores que funcionam: grupos lotados, assinatura esquecida, fatura do cartão, e-mail sem resposta, senha esquecida, carregador que some.",
    "Escreva números por extenso na narração (\"mil duzentas e oitenta e quatro\" em vez de \"1.284\") para a síntese de voz ler com naturalidade."
  ],
  "prompts": [
    {
      "id": "remotion-ad-prompt",
      "title": "Prompt principal — Anúncio vertical no Claude Code + Remotion",
      "whenToUse": "Abra o Claude Code na pasta com narracao.wav (e os efeitos sonoros / pasta personagens/) e cole o texto abaixo trocando os campos entre colchetes [ ].",
      "content": "Quero um anúncio vertical de uns 35 segundos de um app que NÃO existe.\nIMPORTANTE: se algum campo entre colchetes [ ] abaixo ainda não foi trocado, PARE e me pergunte o que colocar antes de começar.\n\nO APP\n- Nome: [NOME DO APP]. O que ele resolve: [A DOR].\n- O meu roteiro está na narração (narracao.wav).\n\nVOZ E RITMO\n- Transcreva a narracao.wav com o tempo de cada palavra (faster-whisper) e prenda cada animação na palavra certa.\n- Uma cena por frase. Corte seco ou entrada rápida com leve zoom e desfoque.\n\nVISUAL\n- Remotion, composição 1080x1920 (vertical), 60 fps, render com --scale=2.\n- Cara de interface premium, clara e minimalista. Cor de destaque: [SUA COR]. Fundos com gradiente suave em tons que combinem com ela, grão de filme e cartões de vidro.\n- Títulos bem grossos na fonte [SUA FONTE], com uma palavra por frase em destaque.\n- Um personagem 3D fofo para cada exemplo da dor (imagens com fundo transparente na pasta personagens/), que entra quicando, flutua, treme e tem sombra macia.\n- Troca de cena com \"whip\": borrão de movimento horizontal forte.\n- Números rolando com borrão vertical, marca-texto na palavra-chave, pílulas com o nome de cada grupo/categoria, cartões brancos com sombra suave.\n- Uma tela do app (cartão de interface) resolvendo a dor ao vivo, item por item.\n- O logo do app: um ícone simples + o nome.\n- Na virada (\"o Claude fez cada quadro\"), o cartão final encolhe e vira a prévia de um editor, com a linha do tempo (cenas, voz, música) e o terminal do Claude ao lado.\n- No fim, o logo do app bem grande, com a última frase da narração em destaque.\n\nSOM\n- Só a narração e efeitos curtos nas entradas (pop, whoosh, notificação, impacto). Sem música.\n\nREGRAS\n- Tudo determinístico: nada de Math.random.\n- Arredonde os valores de transform para 2 casas decimais.\n- Antes do render, tire um quadro de cada cena, olhe e corrija o que estiver feio ou cortado.\n- Render final em H.264 (CRF 12, 60 fps). Me diga onde ficou o arquivo."
    },
    {
      "id": "vinyl-toy-3d-prompt",
      "title": "Prompt base — Personagens 3D estilo vinyl toy (Higgsfield GPT Image 2.6)",
      "whenToUse": "No Higgsfield, selecione GPT Image 2.6, qualidade média, fundo transparente (~0,5 crédito cada). Mantenha o mesmo começo em todos os personagens e salve os PNGs em personagens/.",
      "content": "Premium 3D character render in the style of a glossy soft-touch vinyl toy: smooth rounded shapes, cute face with big glossy black eyes, pink blush cheeks, soft studio lighting, pastel colors, isolated on a transparent background, no text. SUBJECT: [o personagem]"
    }
  ],
  "voiceCloneSteps": [
    "Separe cerca de 20 segundos de um vídeo seu falando para a câmera, sem música de fundo (pode ser um Reel antigo).",
    "No Higgsfield, use o modelo de voz Seed Audio com esse trecho como referência.",
    "Cole o roteiro com os números por extenso e gere (~35 s custaram 4 créditos).",
    "Ouça inteiro; se alguma palavra sair estranha, gere só aquela frase novamente reescrita.",
    "Salve como narracao.wav na pasta do projeto. Clone apenas a sua própria voz e avise no vídeo que é um clone."
  ],
  "preRenderChecklist": [
    "Peça para o Claude abrir o Remotion Studio e assista inteiro; peça ajustes objetivos por escrito (ex.: \"a cena 4 tá rápida\", \"troca o rosa por azul\").",
    "Confira se nenhum texto ficou cortado ou sobreposto a um personagem antes de pedir o render final.",
    "Prenda cada animação numa palavra exata da narração — é isso que dá ritmo ao vídeo.",
    "Evite frases compridas na tela: mantenha uma ideia por cena, poucas palavras e números bem grandes."
  ]
}];
