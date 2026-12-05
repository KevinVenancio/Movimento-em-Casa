# Movimento em Casa — Projeto de Extensão (Sistemas de Informação | ODS 3)

Movimento em Casa é uma aplicação web leve, determinística e gratuita desenvolvida no âmbito de um projeto de extensão universitária em Sistemas de Informação, alinhado ao ODS 3 (Saúde e Bem-Estar — metas 3.4 e 3.8). Voltada a adultos iniciantes ou sedentários que vivem em quitinetes, quartos ou salas pequenas, a ferramenta gera sequências de exercícios de 10, 15 ou 20 minutos a partir do espaço e dos recursos disponíveis no domicílio, sem necessidade de academia, equipamentos pagos ou conexão contínua à internet. Conta com triagem preventiva PAR-Q, progressão guiada de 4 semanas por esforço percebido (RPE 0–10), substituto gratuito obrigatório para qualquer acessório comprado, modo de execução legível a 1 metro de distância e aba de tutoriais auditados sem reprodução automática.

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
```

## Princípios Técnicos
- **Zero dependências externas e zero autoplay:** HTML/CSS/JS puro, sem frameworks pesados e sem carregamento automático de vídeo, preservando a franquia 4G e permitindo uso offline após o primeiro carregamento.
- **Segurança em primeiro lugar:** Triagem PAR-Q obrigatória antes da primeira geração, aviso educativo fixo na abertura e no rodapé, proibição explícita de materiais frágeis/escorregadios (vidro, sacola plástica, banco giratório, tapete solto) e sinalização de validação profissional (`validado` vs. `pendente`).
