# Alan Analisa

Painel web interativo para análise rápida de dados em planilhas CSV, com geração automática de indicadores, gráficos dinâmicos, gerenciamento de registros (adição e exclusão), menu suspenso e exportação de relatório em PDF.

## Funcionalidades

- **Leitura de arquivos CSV:** Suporta arquivos separados por vírgula (`,`) ou ponto e vírgula (`;`), além de base de exemplo integrada.
- **Indicadores automáticos (KPIs):** Exibe total de registros, soma, média e maior valor da métrica selecionada.
- **Gráficos interativos:** Alterna entre gráficos de **Barras**, **Linha** e **Rosca** escolhendo livremente os eixos X e Y.
- **Adicionar e excluir registros:** Permite cadastrar novos produtos/linhas pelo formulário dinâmico e excluir qualquer item direto pela tabela, atualizando KPIs e gráficos na hora.
- **Tabela com filtro:** Busca instantânea nos dados carregados.
- **Exportação em PDF:** Gera um relatório em formato A4 paisagem preservando o tema escuro, os KPIs, o gráfico e a tabela (sem a coluna de ações).
- **Menu suspenso e páginas extras:** Navegação compacta no topo com acesso às páginas de **Relatórios** e **Sobre**.

## Estrutura do Projeto

```text
alan-analisa/
  index.html
  README.md
  css/
    style.css
  js/
    main.js
    charts.js
    parser.js
  data/
    exemplo.csv
  pages/
    relatorios.html
    sobre.html