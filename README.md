# EchoLaudo Beta 0.1
Extraia o ZIP e envie index.html, app-v011.js e phrases-v011.js para a raiz do repositório GitHub Pages. Settings > Pages > Deploy from a branch > main / root. Também pode abrir index.html localmente.
Sem servidor, API ou armazenamento de pacientes. Dados ficam na memória da página. Recarregar limpa o exame. O botão PDF usa a impressão do navegador. A cópia formatada depende do navegador e do sistema de destino.
Beta ECOTT: revise todos os laudos antes do uso clínico. Frases originais importadas sem revisão médica. Os marcadores são editáveis diretamente na frase. Referências de medidas seguem a planilha; VD basal 41 mm foi tratado como normal conforme tabela de dimensões (a tabela de gravidade diverge). Para intervalos inteiros, valores decimais foram classificados pelos limites superiores consecutivos. Sem grau definido, aparece fora da referência. A conclusão normal não é alterada automaticamente: revise-a manualmente.

## Beta 0.3
Editor em coluna única, busca contextual por texto/sigla, classificação abaixo da medida e laudo com tabela agrupada e referências M/F.

Beta 0.3: legenda colorida, campos variáveis por Enter/Tab, linha extra automática, Arial 11 e referências centralizadas.

## Beta 0.4
Sugestões de siglas somente após digitação, com fechamento ao apagar, sair ou pressionar Esc.

## Beta 0.5
- Botão de tema com ícones de lua e sol e rótulo acessível.

Beta 0.6: corrigido seletor do botão de remoção que interrompia a montagem das seções.

## Beta 0.7
Tabela proporcional, comentários justificados e agrupamento ventricular; OBS em parágrafo próprio.

## Beta 0.8
Cabeçalho corrigido e scripts com nomes exclusivos por versão para evitar reutilização de cache.

## Beta 0.9
- Linha em branco explícita entre seções do laudo, inclusive na cópia HTML para Word.
- Arquivos JavaScript versionados para evitar cache antigo.

## Beta 0.10
- Campos identificados por parâmetro e unidade; prévia progressiva.
- VEHX e VEHXS substituem VEHCX e VEHCXS.

## Beta 0.11
- Correção automática desativada nas siglas; PSAPMIN no laudo normal.
- SC com duas casas fixas; arredondamento visual dos cálculos e laudo, sem alterar cálculos internos.

## Beta 0.12
- Observações iniciais opcionais, sem título no laudo; omitidas quando vazias.
- DVPN na valva pulmonar.
- Ícone original aprovado (SVG e Apple touch icon).
- ECOTT permanece a única modalidade nesta versão.


## Beta 0.14
- Seletor ECOTT/ECOTE, título e modelo normal específicos.
- Troca de modalidade confirma substituição dos comentários e mantém medidas.
- ECOTE: DVPN, AAEDN, AISTIC, ATA, SIA, PSAPMIN, ECOTESED, ETESI. Revisar sedação e achados antes de exportar.

Beta 0.14: MEDCIA exclusiva do ECOTE, VCI com dois parâmetros, parágrafos separados em DVPN, Trombos e Massas, Septos e Observação.

## Beta 0.15

MEDCIA: medida editável da borda ântero-superior a 45° (mm), totalizando 11 parâmetros.

## Beta 0.16
Ao/SC e Asc/SC: classificação pela medida exibida com uma casa decimal, limites inclusivos; ambos exclusivos da tabela interna. NV na valva pulmonar. Rótulo Geometria simplificado.
Arquivos atuais: index.html, app-v016.js, phrases-v016.js, icon.svg, apple-touch-icon.png e README.md.

## Beta 0.17
Nomenclatura da tabela superior: Raiz da Aorta, Raiz Ao/SC e Ao Asc/SC. Sem alterações nos cálculos ou na tabela final.
Arquivos atuais: index.html, app-v017.js, phrases-v017.js, icon.svg, apple-touch-icon.png e README.md.

## Beta 0.18
Removida a sigla OBS das opções e da expansão. A lista completa de frases abre apenas pela lupa; sugestões durante a digitação preservadas.
Arquivos atuais: index.html, app-v018.js, phrases-v018.js, icon.svg, apple-touch-icon.png e README.md.
