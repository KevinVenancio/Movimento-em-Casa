# Movimento em Casa — Projeto de Extensão (Sistemas de Informação | ODS 3)

Web app leve, responsivo (mobile-first) e determinístico para adultos iniciantes ou sedentários em espaços reduzidos (quitinete, quarto ou sala pequena), alinhado às metas **3.4** e **3.8** do **ODS 3 (Saúde e Bem-Estar)**.

## Arquitetura de Pastas

```text
movimento-em-casa/
├── index.html                 # Estrutura semântica mobile-first (abas: Gerador, Como Executar, Progresso)
├── styles.css                 # CSS puro responsivo (320px+ base, grade 2 colunas >=768px, alvos >=44px)
├── app.js                     # Triagem PAR-Q, gerador determinístico, timer 1m, progressão 4 semanas, exportação
├── data/
│   ├── exercises.js           # Catálogo conservador de exercícios, regras de filtro e substitutos gratuitos
│   └── tutorials.js           # Curadoria auditada (approvedTutorials + rejectedTutorials)
└── docs/
    ├── termo-consentimento.md     # TCLE simplificado + autorização de uso de imagem
    ├── roteiro-acao-presencial.md # Roteiro de 30–40 min para validação com 3–4 pessoas
    ├── questionario-usabilidade.md# Instrumento de usabilidade e comparação Semana 1 vs. Semana 4
    └── checklist-evidencias.md    # Lista de prova documental para o relatório de extensão
```

## Princípios Técnicos
- **Zero dependências externas e zero autoplay:** HTML/CSS/JS puro, sem frameworks pesados e sem carregamento automático de vídeo, preservando a franquia 4G e permitindo uso offline após o primeiro carregamento.
- **Segurança em primeiro lugar:** Triagem PAR-Q obrigatória antes da primeira geração, aviso educativo fixo na abertura e no rodapé, proibição explícita de materiais frágeis/escorregadios (vidro, sacola plástica, banco giratório, tapete solto) e sinalização de validação profissional (`validado` vs. `pendente`).
