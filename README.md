# EchoLaudo Beta 0.50
Estresse farmacológico: fases, doses, FC predita, descrição e conclusões.
Ajustes: espaçamento e negrito no estresse, conclusão EEDAN padrão e ícone de seringa.

- Espaçamento explícito dos blocos e HTML de cópia com negrito e sublinhado reforçados.

- Preenchimento padrão: VN + IM0 na mitral e VN + IT0 na tricúspide em todas as modalidades.

- Laudo integral em Arial 10, espaço antes da tabela e cabeçalhos de referência sem quebra.

- Quatro novas siglas de valva aórtica bivalvular: BAVNCCD, BAVNCCE, BAVCDCE e BAVV.

- Base 0.25: copiar comentários e conclusões juntos, sem dados do exame ou tabela.

- Configuração opcional de fonte e tamanho na cópia HTML, salva localmente. Arial 10 preserva o HTML original; prévia/PDF e fallback de seleção permanecem originais.

- Formato tabela (ambos ou sexo automático) ou texto simples, preferências locais independentes do paciente.

- Laudo completo com ou sem título, salvo nas preferências locais.
- Texto simples: dados do exame em uma linha, seções em caixa alta, espaçamentos explícitos e valores de referência conforme o sexo.
- Nomenclatura: volume diastólico final do VE e volume sistólico final do VE.

- Estresse físico em esteira: eco de repouso, protocolos Bruce/Bruce modificado/Ellestad/Outro, tempo total, estágio opcional, METS, pressão arterial, sintomas, ECG e mobilidade segmentar.
- FC de repouso reaproveitada; FC máxima/submáxima e percentual atingido calculados a partir da idade e FC de pico.
- Descrição de esforço construída com os dados preenchidos; frases editáveis em grupos com siglas locais. Conclusões do repouso mantidas e conclusão específica do estresse selecionada manualmente.

- Estresse físico: conclusão padrão EEFN (editável), EEFI com a observação de FC submáxima não atingida; rótulos de modalidade, indicação, medicações, FC, ECG e PA em negrito no laudo formatado.

- Padronização dos títulos de estresse farmacológico e físico e subtítulos de repouso e estresse físico para ECODOPPLERCARDIOGRAMA.

- Opção independente “Compatibilidade da tabela”: Padrão (original) ou CS Laudos (experimental, larguras fixas em pixels, colgroup e cabeçalho simplificado na cópia). Permanece salva no navegador; fonte, sexo, título e texto simples são independentes.

- Refinamento exclusivo do perfil CS Laudos: largura fixa de 640 px, proporções da planilha de referência, bordas cinza-claro (#D0D0D0) e sombreados #BFBFBF/#F2F2F2. Perfil padrão inalterado.

- Exclusivo CS Laudos: quebra de página antes de COMENTÁRIOS na cópia do laudo completo com tabela, via atributo CSS compatível com editores HTML. A cópia isolada de comentários, o texto simples e os demais perfis permanecem inalterados. É necessário confirmar o suporte pelo editor de destino.

- Perfis independentes (Padrão, WebRis / TASY, Climaterium, CS Laudos, Hapvida e Medware). Todos os perfis de clínica iniciam sem título; a opção de título continua disponível. Cada ajuste é salvo localmente por perfil e a seleção permanece ao iniciar novo paciente ou reabrir a página. As preferências da 0.35 migram para o perfil genérico Padrão.
- WebRis / TASY e Medware: tabela padrão, ambas as referências, Arial 10. Climaterium: tabela padrão, ambas as referências, fonte do sistema. CS Laudos: tabela especial, ambas as referências, fonte do sistema; preserva largura e quebra da 0.35. Hapvida: texto simples, referência de acordo com o sexo. Medware não tem garantia de cópia direta; a alternativa via Word continua recomendada quando a formatação não for preservada.
- Janela de formatação responsiva, com campos em duas colunas no desktop e uma no celular; restaurar somente o perfil selecionado.

- Botão Referências em Medidas e função ventricular, abre tabela colorida de consulta fornecida pelo usuário, com seleção automática pelo sexo do paciente e alternância independente. Mantidas exatamente as faixas enviadas, inclusive sobreposições de VAD/VD médio e lacuna do AE feminino; nenhuma mudança aos cálculos, classificação automática ou laudo copiado/PDF.

- Padronização da tabela de consulta com desigualdades explícitas em todas as faixas; AE feminino importante >46 mm e masculino >52 mm. VAD por discos: discreto ≥30 e ≤36 e moderado >36 e ≤41. VD basal e médio: normalidade ASE 2015 (25–41 e 19–35 mm), aumento graduado por cortes superiores adaptados da ASE 2025. A classificação automática do VD médio agora inclui 35 mm como normal, e os valores de referência no laudo são consistentes. As faixas da consulta para medidas disponíveis compartilham a mesma fonte de dados do formulário. Não houve mudanças de fórmulas, banco de frases ou perfis de clínica.

- Exibição compacta das tabelas de consulta, com intervalos inteiros separados por traços como na Beta 0.37, mantendo todos os limites corrigidos da Beta 0.38 (VD basal 25–41/42–44/45–49; VD médio 19–35/36–38/39–42; VAD <30/30–36/37–41; AE feminino >46 importante). TAPSE, S′ e FAC permanecem em desigualdades. A apresentação não altera a lógica nem os pontos de corte para valores decimais.

- Compatibilidade de caracteres em todos os perfis na prévia, cópia HTML, texto simples e PDF: traços tipográficos são substituídos por hífen comum; ≥ e ≤ (também >= e <=) por > ou = e < ou =, respectivamente. Preservados acentos, unidades, valores, formatação, cálculos, classificação clínica e tabelas de consulta. A cópia de comentários e conclusões também normaliza esses caracteres.

- EEFI: substituição de “inconclusivo” por “ineficaz” na conclusão de estresse físico, sem outras alterações.

- No formato texto simples (Hapvida e outros), a prévia usa negrito e sublinhado equivalentes ao laudo formatado, preservando a caixa alta das seções e os espaçamentos anteriores. Os botões de cópia e a seleção manual continuam exportando somente texto simples, sem HTML. A compatibilidade de caracteres da 0.40 permanece.

- Estresse físico: indicação padrão “avaliação de isquemia miocárdica.”, com inicial minúscula e ponto final.

- Estresse farmacológico: administração do medicamento em linha separada com prefixo -> e espaçamento antes da administração, mantendo o espaçamento da recuperação.

- Novo ecocardiograma de estresse farmacológico para avaliação da estenose aórtica: mantém ECOTT de repouso, adiciona etapas de 5, 10 e 20 mcg/kg/min (omitíveis), diâmetro único da VSVE em cm e tempo de ejeção por etapa em ms. Calcula SV, SV/SC, AV pela continuidade, Q, delta SV, delta Q e área projetada a Q=250 mL/s. Comparação entre repouso e etapa final selecionada; limiares não arredondados. Descrição condicional segue o modelo fornecido: sem reserva (delta SV <20%), área projetada quando delta Q >=20% e medidas suficientes. A conclusão pré-preenchida EEAO1 é editável, não uma classificação automática; EEAO2 e EEAOI disponíveis junto às siglas de repouso. Referência para fórmulas: ASE/EACVI, Stress Echo in Non-Ischaemic Heart Disease, 2017, figuras 17 e 21; ASE/EACVI, Aortic Valve Stenosis Focused Update, 2017, tabela 2. Ícone de valva aórtica em eixo curto.

- A descrição calculada pode ser editada, com aviso de revisão se modificada e botão para restaurar a versão automática. O tempo de ejeção e Q ficam na interface (não aparecem nas linhas de cada etapa do laudo); os deltas/área projetada entram na descrição conforme os critérios combinados.

- Estresse para EAo: inclui a etapa de 15 mcg/kg/min, completando repouso, 5, 10, 15 e 20. Duração comum dos estágios selecionável (3, 4 ou 5 minutos, padrão 5), refletida na frase do protocolo com as doses não omitidas. Vmáx aórtica (m/s) e FEVE (%) opcionais em cada etapa, impressas somente quando preenchidas e válidas. Seleção da etapa final ajustada para todas as doses; cálculos, conclusões e demais modalidades preservados.

- Novas frases: DCA (valva aórtica) e VERCR (ventrículo esquerdo, campo variável de alteração da contratilidade). Notação da onda S′ do VD padronizada com o caractere prime U+2032 nas frases S′ e FSVD, rótulos e tabela de referência; siglas anteriores S´/S’ e apóstrofo continuam aceitas ao digitar ou buscar.

- Crédito de autoria e Instagram no cabeçalho, com o mesmo texto, ícone e link do EchoCalc. Não incluído no conteúdo copiado nem no PDF.

- Observações iniciais: adicionadas as siglas AFFINITI50 (Philips Affiniti 50) e HS40 (Samsung HS40), com os textos solicitados. Ritmo passa a iniciar como Regular, permanece editável e volta a Regular em Novo paciente. Nenhuma outra frase, cálculo, referência ou regra de compatibilidade foi alterada.

- Banco de Ventrículo Esquerdo atualizado de 17 para 20 frases conforme arquivo fornecido: preservadas todas as frases anteriores, VERCR inclusive; VEHCS/VEHXS passam a descrever função preservada apesar de alteração segmentar, e VEHCR/VEHXR recebem os textos anteriores de função diminuída. CMHA adicionada. SIG=, SIMP=, TEICH= e VISUAL= continuam aceitos com ou sem =. Acrescentado ponto final em VEHXS. Labels específicos de preenchimento atualizados. AFFINITI70 incluída em Observações iniciais junto às demais frases de equipamento, sem preenchimento automático.
