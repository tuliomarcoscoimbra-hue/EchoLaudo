const reportGap='<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;mso-line-height-rule:exactly">&nbsp;</p>';
function reportHeading(label,center=false){return `<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;text-align:${center?'center':'left'}" align="${center?'center':'left'}"><u><b style="font-weight:bold"><span style="font-weight:bold;text-decoration:underline">${esc(label)}</span></b></u></p>`;}
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), norm=s=>s.trim().replace(/=$/,'').toUpperCase().replace(/^S[´‘’'′]$/,'S′'), num=id=>{let s=$(id)?.value.trim().replace(',','.');return s&&Number.isFinite(+s)&&+s>0?+s:null}, fmt=(v,d=1)=>v==null?'':Number(v.toFixed(d)).toLocaleString('pt-BR',{maximumFractionDigits:d});
// Legacy reporting systems may not decode typographic dashes or inclusive inequality
// glyphs. Convert report text only, keeping accents, units, numbers and HTML intact.
function compatibleReportText(text){
  return String(text).replace(/[\u2010-\u2015\u2212]/g,'-')
    .replace(/(?:≥|>=)[ \t]*/g,'> ou = ')
    .replace(/(?:≤|<=)[ \t]*/g,'< ou = ');
}
function normalizeReportSymbols(root){
  for(const node of root?.childNodes||[]){
    if(node.nodeType===3){const converted=compatibleReportText(node.nodeValue);if(converted!==node.nodeValue)node.nodeValue=converted;}
    else if(node.nodeType===1||node.nodeType===11)normalizeReportSymbols(node);
  }
}
const displayDigits={edv:0,esv:0,fs:1,ef:0,mass:1,rwt:2};
const fixed=(v,d)=>v==null?'':v.toFixed(d).replace('.',',');
const display=(id,v)=>Object.hasOwn(displayDigits,id)?fixed(v,displayDigits[id]):fmt(v,1);
const eteDefaults={'Valva pulmonar':['VN','EDN','DVPN'],'Trombos e massas':['AAEDN','AISTIC','ATA'],'Septos':['SIA'],'Observações':['PSAPMIN','ECOTESED','ETESI']};
let examType='ECOTT';
function switchExam(type){if(type===examType)return;if(!confirm('Trocar modalidade e carregar o modelo normal? Os comentários atuais serão substituídos; as medidas serão mantidas.'))return;examType=type;groups=type==='ESTRESSE'?[...basalGroups.slice(0,-1),['Descrição do estresse',['Estresse descrição'],['D','RH','SS','SARRIT']],['Conclusões',['Conclusões','Estresse conclusões'],['EEDAN']]]:type==='FISICO'?[...basalGroups.slice(0,-1),...physicalGroups,['Conclusões',['Conclusões','Físico conclusões'],['EEFN']]]:type==='EAO'?[...basalGroups.slice(0,-1),[aorticGroup,[],[]],['Conclusões',['Conclusões','EAO conclusões'],['EEAO1']]]:basalGroups;document.querySelectorAll('[data-exam]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.exam===type)));$('examSubtitle').textContent=(type==='ESTRESSE'?'Ecocardiograma sob estresse farmacológico':type==='FISICO'?'Ecocardiograma sob estresse físico':type==='EAO'?'Estresse farmacológico para avaliação de estenose aórtica':type==='ECOTE'?'Ecocardiograma transesofágico':'Ecocardiograma transtorácico')+' • uso local';initSections();generate();}
const basalGroups=[['Observações iniciais',['Observações iniciais'],[]],['Câmaras cardíacas',['Câmaras Cardíacas'],['CCTN']],['Ventrículos',['Ventrículo Esquerdo','Diástole','Ventrículo Direito','Movimento do Septo + Dispositivos VD'],['VEN','VEFDN','VDN']],...['Mitral','Aórtica','Tricúspide','Pulmonar'].map(v=>['Valva '+v.toLowerCase(),['Valva '+v,'Prótese Biológica','Prótese Mecânica'],['VN',v==='Mitral'?'IM0':v==='Tricúspide'?'IT0':'EDN']]),['Aorta',['Aorta'],['AONL']],['Pericárdio',['Pericárdio'],['PN']],['Trombos e massas',['Trombos e Massas'],[]],['Septos',['Septos'],[]],['Observações',['Observação'],['PSAPMIN']],['Conclusões',['Conclusões'],['EN']]];
let groups=basalGroups;
const rows=[['ao','Raiz da aorta','mm',[28,40],[24,36]],['aoi','Raiz Ao/SC','mm/m²',[null,21],[null,22],1],['asc','Aorta ascendente','mm',[22,38],[19,35]],['asci','Ao Asc/SC','mm/m²',[null,19],[null,22],1],['ae','Átrio esquerdo','mm',[30,40,46,52],[27,38,42,46]],['vae','Volume AE indexado','mL/m²',[null,34,41,48],[null,34,41,48]],['vdb','VD basal','mm',[25,41,44,49],[25,41,44,49]],['vdm','VD médio','mm',[19,35,38,42],[19,35,38,42]],['sep','Septo ventricular','mm',[6,10],[6,9]],['pp','Parede posterior VE','mm',[6,10],[6,9]],['dd','Diâmetro diastólico VE','mm',[42,58,63,68],[38,52,56,61]],['ds','Diâmetro sistólico VE','mm',[25,40],[22,35]],['edv','Volume diastólico final do VE','mL',[],[],1],['esv','Volume sistólico final do VE','mL',[],[],1],['fs','Fração de encurtamento','%',[27,45],[25,43],1],['ef','Fração de ejeção','%',[52,null],[54,null],1],['mass','IMVE','g/m²',[49,115,131,148],[43,95,108,121],1],['rwt','Espessura relativa','',[null,.42],[null,.42],1]];
const ref=r=>!r.length?'—':r[0]==null?'≤ '+r[1]:r[1]==null?'≥ '+r[0]:r[0]+'–'+r[1];let computed={},dirty=true;
function initMeasures(){ $('measure').innerHTML=rows.map(([id,label,unit,m,f,auto])=>`${id==='ao'||id==='edv'?`<tr class="measure-group"><th colspan="4">${id==='ao'?'Parâmetros Estruturais':'Relações e Funções Ventriculares'}</th></tr>`:''}<tr id="row-${id}"><td>${label} ${unit?'('+unit+')':''}</td><td><input id="${id}" inputmode="decimal" ${auto?'readonly':''}><span class="grade" id="grade-${id}"></span></td><td>${ref(m)}</td><td>${ref(f)}</td></tr>`).join(''); }
function calc(){let method=$('method').value, sex=$('sex').value,w=num('weight'),h=num('height'),dd=num('dd'),ds=num('ds'),sep=num('sep'),pp=num('pp'),ao=num('ao');let b=w&&h?.valueOf()?0.007184*h**.725*w**.425:null; $('bsa').value=fixed(b,2);let vol=d=>7*(d/10)**3/(2.4+d/10);let valid=dd&&ds&&ds<=dd;let c={aoi:ao&&b?ao/b:null,asci:num('asc')&&b?num('asc')/b:null,mass:dd&&sep&&pp&&b?(0.8*1.04*(((dd+sep+pp)/10)**3-(dd/10)**3)+.6)/b:null,rwt:dd&&pp?2*pp/dd:null,fs:method==='Teichholz'&&valid?100*(dd-ds)/dd:null};for(let id of ['edv','esv','ef']){$(id).readOnly=method==='Teichholz';$('row-'+id).hidden=method==='Visual'&&id!=='ef';} $('row-fs').hidden=method!=='Teichholz';if(method==='Teichholz'){c.edv=valid?vol(dd):null;c.esv=valid?vol(ds):null;c.ef=valid?100*(1-c.esv/c.edv):null;}else if(method==='Visual'){c.edv=null;c.esv=null;}for(let [id,v] of Object.entries(c))$(id).value=display(id,v);computed=c;for(let [id,l,u,m,f] of rows){let v=id in c?c[id]:num(id),r=sex==='M'?m:f, g=$('grade-'+id);if(['aoi','asci'].includes(id)&&v!=null)v=Number(v.toFixed(1));let cls='',text='';if(sex&&v!=null&&r.length){if(id==='ef'&&v<r[0]){cls=v<30?'severe':v<41?'moderate':'mild';}else if(r[0]!=null&&v<r[0])cls='other';else if(r[1]!=null&&v>r[1])cls=r.length>2?(v<=r[2]?'mild':v<=r[3]?'moderate':'severe'):'other';else cls='normal';text={normal:'Normal',mild:'Discreto',moderate:'Moderado',severe:'Importante',other:'Fora da referência'}[cls];}g.className="grade "+cls;g.textContent=text;}let mass=c.mass,rwt=c.rwt; $('geometry').textContent=sex&&mass!=null&&rwt!=null?'Geometria: '+(mass>(sex==='M'?115:95)?(rwt>.42?'hipertrofia concêntrica':'hipertrofia excêntrica'):(rwt>.42?'remodelamento concêntrico':'normal')):'';dirty=true;}
function bankFor(i){let b={};for(let name of groups[i][1])for(let [k,v] of Object.entries(BANKS[name]||{})){if(k==='MEDCIA'&&examType!=='ECOTE')continue;if(k==='POPTAVI'||k==='POPAO'){if(groups[i][0]!=='Valva aórtica')continue;}if(k==='POPMITRAL'&&groups[i][0]!=='Valva mitral')continue;if(k==='POPTRICÚSPIDE'&&groups[i][0]!=='Valva tricúspide')continue;b[k]=v;}return b;}
const markerPattern=/<x>|\[<>\]|\bXX\b/g;
function ensureBlank(i){let p=$('phrases-'+i),last=p.lastElementChild;if(!last||last.querySelector('input').value.trim()||last.querySelector('textarea').value.trim())addPhrase(i);}
const PARAMETER_LABELS = {"Septo atrial apresenta descontinuidade na região do septo primo de aproximadamente <x> mm de diâmetro, com fluxo do átrio esquerdo para o direito.": ["Diâmetro da comunicação (mm)"], "Septo atrial apresenta descontinuidade na região da fossa oval de aproximadamente <x> mm de diâmetro, com fluxo do átrio esquerdo para o direito.": ["Diâmetro da comunicação (mm)"], "Septo atrial apresenta descontinuidade na região do seio venoso de aproximadamente <x> mm de diâmetro, com fluxo do átrio esquerdo para o direito.": ["Diâmetro da comunicação (mm)"], "Septo ventricular apresenta descontinuidade na região do septo muscular próximo ao ápice ventricular de aproximadamente <x> mm de diâmetro, com fluxo do ventrículo esquerdo para o direito.": ["Diâmetro da comunicação (mm)"], "Septo ventricular apresenta descontinuidade na região do septo muscular em sua porção média de aproximadamente <x> mm de diâmetro, com fluxo do ventrículo esquerdo para o direito.": ["Diâmetro da comunicação (mm)"], "Septo ventricular apresenta descontinuidade do septo membranoso, próximo da via de entrada do ventrículo direito, de aproximadamente <x> mm de diâmetro.": ["Diâmetro da comunicação (mm)"], "Septo ventricular apresenta descontinuidade na região do septo membranoso, próximo da via de saída do ventrículo direito de aproximadamente <x> mm de diâmetro.": ["Diâmetro da comunicação (mm)"], "Estudo Doppler demonstra fluxo preferencial direita-esquerda com Qp/Qs calculado em <x>.": ["Qp/Qs"], "Estudo Doppler demonstra fluxo preferencial esquerda-direita com Qp/Qs calculado em <x>.": ["Qp/Qs"], "Aneurisma do septo atrial <x>.": ["Descrição do aneurisma"], "Prótese metálica em posição aórtica <x>.": ["Descrição da prótese"], "Prótese biológica em posição mitral <x>.": ["Descrição da prótese"], "Prótese metálica em posição mitral <x>.": ["Descrição da prótese"], "Prótese mecânica com imagem ecodensa aderida ao folheto <x>  compatível com vegetação.": ["Folheto acometido"], "Prótese mecânica apresentando imagem livre de ecos em anel <x> compatível com abscesso de anel.": ["Localização no anel"], "Sinais de contraste espontâneo no <x>.": ["Localização do contraste espontâneo"], "Gradiente sistólico máximo VD-TD estimado em <x> mmHg e médio em <x> mmHg.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)"], "Gradiente sistólico médio VD-TD estimado em <x> mmHg.": ["Gradiente médio (mmHg)"], "Sinais indiretos de hipertensão pulmonar (TAC = <x> ms).": ["Tempo de aceleração (ms)"], "Ventrículo esquerdo apresenta espessura miocárdica normal e função sistólica preservada apesar de <x>.": ["Alteração da contratilidade"], "Ventrículo esquerdo apresenta espessura miocárdica normal e função sistólica diminuída à custa de <x>.": ["Alteração da contratilidade"], "Ventrículo esquerdo apresenta aumento da espessura relativa de parede sugestivo de remodelamento concêntrico e função sistólica preservada apesar de <x>.": ["Alteração da contratilidade"], "Ventrículo esquerdo apresenta hipertrofia miocárdica concêntrica de grau <x> e função sistólica preservada, não sendo observadas alterações na mobilidade segmentar de parede.": ["Grau de hipertrofia"], "Ventrículo esquerdo apresenta hipertrofia miocárdica concêntrica de grau <x> e função sistólica diminuída à custa de <x>.": ["Grau de hipertrofia", "Alteração da contratilidade"], "Apresenta hipertrofia do segmento basal do septo (septo em sigmoide) medindo <x> mm de diâmetro, sem gerar obstrução da via de saída do ventrículo esquerdo.": ["Espessura do septo basal (mm)"], "Ventrículo esquerdo apresenta aumento importante da espessura miocárdica, mais acentuado no segmento médio do septo, gerando um gradiente intraventricular em repouso que varia entre 21-50 mmHg, sem aumento após manobra de valsalva. Observado também aumento da espessura da parede anterior e lateral de <x> mm de diâmetro.": ["Espessura das paredes anterior e lateral (mm)"], "O Strain Global Longitudinal absoluto do ventrículo esquerdo derivado do 2D Speckle Tracking foi estimado em <x>% (Valor normal > 18%).": ["Strain longitudinal global (%)"], "A fração de ejeção foi estimada em <x>% pelo método de Simpson.": ["Fração de ejeção (%)"], "A fração de ejeção foi estimada em <x>% pelo método de Teichholz.": ["Fração de ejeção (%)"], "A fração de ejeção foi estimada em <x>% pela análise visual.": ["Fração de ejeção (%)"], "Ventrículo esquerdo apresenta hipertrofia miocárdica excêntrica e função sistólica diminuída à custa de <x>.": ["Alteração da contratilidade"], "Prótese biológica com espessamento e imagem sugestiva de ruptura de folheto <x>.": ["Folheto acometido"], "Prótese biológica com imagem ecodensa aderida ao folheto <x> compatível com vegetação.": ["Folheto acometido"], "Prótese biológica apresentando imagem livre de ecos em anel <x> compatível com abscesso de anel.": ["Localização no anel"], "Endoprótese em posição aórtica com abertura preservada e sem refluxo central ou periprotético. Gradiente sistólico máximo VE-Ao estimado em <x> mmHg e médio em <x> mmHg. O pico de velocidade transprotético foi de <x> m/s (VR < 3,0 m/s). Área do orifício efetivo pela equação de continuidade em <x> cm2. O índice Doppler da prótese (DVI) (relação do VTI da via de saída do ventrículo esquerdo/VTI do fluxo transprotético) foi de <x> (VR > = 0,3). O tempo de aceleração transprotético (TAC) foi de <x> ms (VR <100 ms). O diâmetro da via de saída do ventrículo esquerdo foi medido em <x> mm.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "Área do orifício efetivo (cm²)", "Índice Doppler (DVI)", "Tempo de aceleração (ms)", "Diâmetro da VSVE (mm)"], "Gradiente sistólico máximo VE-Ao estimado em <x> mmHg e médio em <x> mmHg. O pico de velocidade transprotético foi de <x> m/s (VR < 3,0 m/s). Área do orifício efetivo valvar estimada em <x> cm² pela equação de continuidade (VR > 1,2 cm²). O tempo de aceleração transprotético (TAC) foi de <x> ms (VR <100 ms). O índice Doppler da prótese (DVI) (relação do VTI da via de saída do ventrículo esquerdo/VTI do fluxo transprotético) foi de <x> (VR > = 0,3). A via de saída do ventrículo esquerdo foi medida em <x> mm.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "Área do orifício efetivo (cm²)", "Tempo de aceleração (ms)", "Índice Doppler (DVI)", "Diâmetro da VSVE (mm)"], "Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. O pico de velocidade transvalvar ao Doppler contínuo foi de <x> m/s (VR < 1,9 m/s). Área do orifício efetivo valvar estimada em <x> cm² pela equação de continuidade (VR > 2,0 cm²). O PHT (tempo de meia pressão) foi de <x> ms (VR < 130ms). Quando > 200 ms (sugere estenose significante de prótese). O índice Doppler da prótese (DVI) (relação do VTI da prótese/VTI da via de saída do ventrículo esquerdo) = <x> (VR < 2,2). Quando > 2,5 sugere estenose significante de prótese. A via de saída do ventrículo esquerdo foi medida em <x> mm.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "Área do orifício efetivo (cm²)", "PHT (ms)", "Índice Doppler (DVI)", "Diâmetro da VSVE (mm)"], "Gradiente diastólico AD-VD médio estimado em <x> mmHg (quando > ou = 6 mmHg indica possível obstrução). O pico de velocidade transvalvar ao Doppler contínuo foi de <x> m/s (quando > ou = 1,9 m/s indica possível obstrução). O PHT (tempo de meia pressão) foi de <x> ms (quando < ou = 130 ms indica possível obstrução).": ["Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "PHT (ms)"], "Avaliação da função diastólica do ventrículo esquerdo prejudicada devido a <x>.": ["Motivo da limitação"], "Fluxo transvalvar mitral ao Doppler: Onda E <x> cm/s, Onda A <x> cm/s, relação E/A <x>, Tempo de desaceleração da onda E <x> ms. Doppler tecidual do VE: Velocidade e´ septal <x> cm/s, e´ lateral <x> cm/s, relação E/e´ média <x>. (VN < 8. Quando > 14 indica pressão atrial esquerda > 20 mmHg).": ["Onda E (cm/s)", "Onda A (cm/s)", "Relação E/A", "Tempo de desaceleração (ms)", "e´ septal (cm/s)", "e´ lateral (cm/s)", "Relação E/e´ média"], "Relação E/e´ média <x>. (VN < 8. Quando > 14 indica pressão atrial esquerda > 20 mmHg).": ["Relação E/e´ média"], "Apresenta sinais de fibrocalcificação <x>, com mobilidade <x> de suas válvulas.": ["Grau de fibrocalcificação", "Mobilidade das válvulas"], "Apresenta sinais de fibrocalcificação discreta, com redução da mobilidade de suas válvulas. Gradiente sistólico máximo VE-Ao estimado em <x> mmHg e médio em <x> mmHg. O pico de velocidade transvalvar ao Doppler contínuo foi de <x> m/s (quando > ou = 4,0 m/s corresponde a estenose importante). Área valvar estimada pela equação de continuidade em <x> cm2. A via de saída do ventrículo esquerdo foi estimada em <x> mm.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "Área valvar (cm²)", "Diâmetro da VSVE (mm)"], "Apresenta sinais de fibrocalcificação moderada com redução da mobilidade de suas válvulas. Gradiente sistólico máximo VE-Ao estimado em <x> mmHg e médio em <x> mmHg. O pico de velocidade transvalvar ao Doppler contínuo foi de <x> m/s (quando > ou = 4,0 m/s corresponde a estenose importante). Área valvar estimada pela equação de continuidade em <x> cm2. A relação das velocidades entre a via de saída do ventrículo esquerdo e da valva aórtica é estimada em <x> (< = 0,25 corresponde a estenose importante). A via de saída do ventrículo esquerdo foi estimada em <x> mm.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "Área valvar (cm²)", "Índice Doppler (DVI)", "Diâmetro da VSVE (mm)"], "Apresenta sinais de fibrocalcificação importante com redução da mobilidade de suas válvulas. Gradiente sistólico máximo VE-Ao estimado em <x> mmHg e médio em <x> mmHg. O pico de velocidade transvalvar ao Doppler contínuo foi de <x> m/s (quando > ou = 4,0 m/s corresponde a estenose importante). Área valvar estimada pela equação de continuidade em <x> cm2. A relação das velocidades entre a via de saída do ventrículo esquerdo e da valva aórtica é estimada em <x> (< = 0,25 corresponde a estenose importante). A via de saída do ventrículo esquerdo foi estimada em <x> mm.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Pico de velocidade (m/s)", "Área valvar (cm²)", "Índice Doppler (DVI)", "Diâmetro da VSVE (mm)"], "Gradiente sistólico máximo VE-Ao estimado em <x> mmHg e médio em <x> mmHg.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)"], "Gradiente sistólico máximo VE-Ao estimado em <x> mmHg.": ["Gradiente máximo (mmHg)"], "O pico de velocidade transvalvar ao Doppler contínuo foi de <x> m/s (quando > ou = 4,0 m/s corresponde a estenose importante).": ["Pico de velocidade (m/s)"], "Área valvar estimada pela equação de continuidade em <x> cm².": ["Área valvar (cm²)"], "A relação das velocidades entre a via de saída do ventrículo esquerdo e da valva aórtica (DVI) foi estimada em <x> (< = 0,25 corresponde a estenose importante).": ["Índice Doppler (DVI)"], "Vena contracta estimada em <x> cm.": ["Vena contracta (cm)"], "Área do orifício regurgitante estimada em <x> cm2 e volume regurgitante em <x> ml/bat.": ["Área do orifício regurgitante (cm²)", "Volume regurgitante (mL/bat)"], "Gradiente diastólico máximo AD-VD estimado em <x> mmHg e médio em <x> mmHg.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)"], "Gradiente diastólico médio AD-VD estimado em <x> mmHg.": ["Gradiente médio (mmHg)"], "Apresenta espessamento discreto, de aspecto degenerativo, e calcificação moderada do anel mitral, mais evidente em anel posterior, com redução da mobilidade de suas cúspides. Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade). O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Área valvar (cm²)", "PHT (ms)"], "Apresenta espessamento discreto, de aspecto degenerativo, e calcificação importante do anel mitral, mais evidente em anel posterior, com redução da mobilidade de suas cúspides. Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade). O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Área valvar (cm²)", "PHT (ms)"], "Apresenta calcificação importante do seu anel, ocupando mais de 2/3 de sua circunferência, com extensão para base de suas cúspides e porções do miocárdico adjacente, resultando em restrição importante da sua abertura e diminuição do seu orifício efetivo, compatível com MAC (Mitral Annular Calcification). Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade). O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Área valvar (cm²)", "PHT (ms)"], "Apresenta fusão comissural, espessamento de suas cúspides e redução da abertura valvar compatíveis com comprometimento reumático discreto. Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade). O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Área valvar (cm²)", "PHT (ms)"], "Apresenta fusão comissural, espessamento de suas cúspides e redução da abertura valvar compatíveis com comprometimento reumático moderado. Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade). O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Área valvar (cm²)", "PHT (ms)"], "Apresenta fusão comissural, espessamento de suas cúspides e redução da abertura valvar compatíveis com comprometimento reumático importante. Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg. Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade). O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)", "Área valvar (cm²)", "PHT (ms)"], "Gradiente diastólico máximo AE-VE estimado em <x> mmHg e médio em <x> mmHg.": ["Gradiente máximo (mmHg)", "Gradiente médio (mmHg)"], "Gradiente diastólico médio AE-VE estimado em <x> mmHg.": ["Gradiente médio (mmHg)"], "Área valvar estimada em <x> cm2 (planimetria ou equação de continuidade).": ["Área valvar (cm²)"], "O PHT (tempo de meia pressão) foi de <x> ms (VR < 100 ms). Quando ≥ 150 ms (sugere estenose mitral importante).": ["PHT (ms)"], "Escore ecocardiográfico de Wilkins: <x> (espessamento: <x>, calcificação: <x>, mobilidade: <x>, aparelho subvalvar<x>).": ["Escore total de Wilkins", "Espessamento", "Calcificação", "Mobilidade", "Aparelho subvalvar"], "Vena contracta estimada em <x> mm.": ["Vena contracta (mm)"], "Medidas da aorta: seios aórticos <x> mm, junção sinotubular <x> mm, aorta ascendente <x> mm, arco aórtico <x> mm.": ["Seios aórticos (mm)", "Junção sinotubular (mm)", "Aorta ascendente (mm)", "Arco aórtico (mm)"], "Ventrículo direito apresenta hipertrofia <x> e hipocinesia discreta.": ["Grau de hipertrofia"], "Ventrículo direito apresenta hipertrofia <x> e hipocinesia moderada.": ["Grau de hipertrofia"], "Ventrículo direito apresenta hipertrofia <x> e hipocinesia importante.": ["Grau de hipertrofia"], "A excursão sistólica do anel valvar tricúspide lateral (TAPSE) medida pelo modo M foi estimada em <x> mm (valor normal > 17 mm), a velocidade sistólica máxima do anel tricúspide lateral medida pelo Doppler tecidual (S′) foi estimada em <x> cm/seg (valor normal > 9,5 cm/seg), e a variação da área fracional (FAC) do ventrículo direito medida pelo modo 2D foi estimada em <x>% (valor normal > 35%).": ["TAPSE (mm)", "Onda S′ (cm/s)", "FAC (%)"], "A variação da área fracional (FAC) do ventrículo direito medida pelo modo 2D foi estimada em <x>% (valor normal > 35%).": ["FAC (%)"], "A excursão sistólica do anel valvar tricúspide lateral (TAPSE) medida pelo modo M foi estimada em <x> mm (valor normal > 17 mm).": ["TAPSE (mm)"], "A velocidade sistólica máxima do anel tricúspide lateral medida pelo Doppler tecidual (S′) foi estimada em <x> cm/s (valor normal > 9,5 cm/s)": ["Onda S′ (cm/s)"], "O Strain Global Longitudinal da parede livre do ventrículo direito derivado do 2D Speckle Tracking foi estimado em <x>% (Valor normal > 20%).": ["Strain da parede livre do VD (%)"], "Pressão sistólica em artéria pulmonar estimada pelo Doppler em <x> mmHg (VN < 35 mmHg).": ["PSAP (mmHg)"], "Pressão média em artéria pulmonar estimada pelo Doppler em <x> mmHg (VN < 20 mmHg).": ["PMAP (mmHg)"], "Pressão diastólica em artéria pulmonar estimada pelo Doppler em <x> mmHg (VN < 14 mmHg).": ["PDAP (mmHg)"], "Exame sem variações expressivas em relação ao de <x>.": ["Data do exame anterior"], "Ritmo cardíaco regular (frequência cardíaca média durante o exame de <x> bpm).": ["Frequência cardíaca (bpm)"], "Atrioventricular\nA relação entre o período diastólico efetivo (ondas E e A) e o ciclo cardíaco foi de [<>]% (VN > 40%).\n\nInterventricular\nIntervalo entre a abertura das valvas aórtica e pulmonar = [<>] ms.  (VN < 40 ms)\n\nIntraventricular\nIntervalo modo M septo parede posterior = [<>] ms (VN < 130 ms)\nIntervalo Doppler tecidual parede lateral = [<>] ms (VN < 65ms)\nPeríodo pré ejetivo aórtico = [<>] ms (VN < 140 ms)\nÍndice de  Yu = [<>] ms (VN < 34 ms)\nA Dispersão Mecânica é avaliada pelo método speckle tracking de [<>] ms. \n\nConclusão:\nAs análises combinadas das imagens 2D, Doppler pulsátil, tecidual e de Strain evidenciam a presença de dissincronia atrioventricular, interventricular e intraventricular (com maior atraso eletromecânico nos segmentos descritos).": ["Período diastólico efetivo/ciclo cardíaco (%)", "Intervalo de abertura aórtica-pulmonar (ms)", "Intervalo septo-parede posterior (ms)", "Intervalo Doppler tecidual parede lateral (ms)", "Período pré-ejetivo aórtico (ms)", "Índice de Yu (ms)", "Dispersão mecânica (ms)"], "O volume do átrio esquerdo medido pela regra de Simpson foi estimado em XX ml/m2 (valor normal < 34 ml/m2).": ["Volume indexado do AE (mL/m²)"], "O volume do átrio direito medido pela regra de Simpson foi estimado em XX ml/m2 (valor normal < 30 ml/m2).": ["Volume indexado do AD (mL/m²)"], "Área do átrio direito estimada em XX cm2 (VR < 18 cm2).": ["Área do AD (cm²)"], "A veia cava inferior mede <x> mm de diâmetro, com variação respiratória <x> 50%.": ["Diâmetro (mm)", "Variação respiratória (> ou <)"], "Observa-se descontinuidade no septo interatrial na altura da fossa oval, permitindo um fluxo do átrio esquerdo para átrio direito, gerando gradiente máximo de <x> mmHg. Achado compatível com comunicação interatrial (CIA) tipo ostium secundum. Solução de salina agitada foi injetada por via venosa para auxiliar na identificação do fluxo transeptal atrial. Houve passagem de grande quantidade de macrobolhas, precoce (1º batimento), direita-esquerda em repouso.\n\n**Medidas da CIA e de suas bordas:**\n\n**Esôfago Médio a 0°**\n- Borda superior = <x> mm.\n- CIA: <x> mm.\n- Borda inferior (borda das valvas AV) = <x> mm.\n\n**Esôfago Médio a 45°**\n- Borda posterior = <x> mm.\n- CIA: <x> mm.\n- Borda ântero-superior (borda da valva aórtica) = <x> mm.\n\n**Esôfago Médio 90° (Bicaval)**\n- Borda póstero-inferior (relacionada à VCI) = <x> mm.\n- CIA: <x> mm.\n- Borda póstero-superior (relacionada à VCS) = <x> mm.\n\n**Qp/Qs calculado foi de <x>.**": ["Gradiente máximo (mmHg)", "Borda superior a 0° (mm)", "Diâmetro da CIA a 0° (mm)", "Borda inferior a 0° (mm)", "Borda posterior a 45° (mm)", "Diâmetro da CIA a 45° (mm)", "Borda ântero-superior a 45° (mm)", "Borda póstero-inferior a 90° (mm)", "Diâmetro da CIA a 90° (mm)", "Borda póstero-superior a 90° (mm)", "Qp/Qs"]};
Object.assign(PARAMETER_LABELS,{
 "Ventrículo esquerdo apresenta hipertrofia miocárdica concêntrica de grau <x> e função sistólica preservada apesar de <x>.":["Grau de hipertrofia", "Alteração da contratilidade"],
 "Ventrículo esquerdo apresenta hipertrofia miocárdica excêntrica e função sistólica preservada apesar de <x>.":["Alteração da contratilidade"],
 "Ventrículo esquerdo apresenta aumento importante da espessura miocárdica do septo com maior diâmetro de <x> mm em segmento médio do septo, sem sinais de obstrução dinâmica da via de saída. Função sistólica preservada, sem alterações na mobilidade segmentar de parede.":["Espessura do septo médio (mm)"],

 "Ventrículo esquerdo apresenta aumento da espessura relativa de parede sugestivo de remodelamento concêntrico e função sistólica diminuída à custa de <x>.":['Alteração da contratilidade'],
 'Ecocardiograma sob estresse físico positivo para a presença de isquemia miocárdica em parede(s) <x>.':['Parede(s) acometida(s)'],
 'Observou-se <x> durante o estresse.':['Alteração da mobilidade segmentar'],
 'Houve relato de <x> durante o exame.':['Sintomas'],
 'Apresentou <x>.':['Alteração eletrocardiográfica']
});
function fillVariables(text,code,done){let matches=[...text.matchAll(markerPattern)],values=[],idx=0,d=$('variableDialog'),input=$('variableValue');if(!matches.length){done(text);return;}function show(){let previewIndex=0;$('variableTitle').textContent=code+' — '+(PARAMETER_LABELS[text]?.[idx] || 'Complemento da frase');$('variableContext').textContent=text.replace(markerPattern,()=>{let j=previewIndex++;return j<values.length?values[j]:matches[j][0];});input.value='';input.setCustomValidity('');input.focus();}function advance(){if(code==='VCI'&&idx===1&&input.value.trim()&&!['>','<'].includes(input.value.trim())){input.setCustomValidity('Digite > ou <');input.reportValidity();return;}input.setCustomValidity('');values.push(input.value.trim()||matches[idx][0]);idx++;if(idx<matches.length){show();return;}d.close();let j=0;done(text.replace(markerPattern,()=>values[j++]));}input.oninput=()=>input.setCustomValidity('');$('variableForm').onsubmit=e=>{e.preventDefault();advance()};$('variableSkip').onclick=()=>{input.value='';advance()};d.oncancel=e=>{e.preventDefault();while(values.length<matches.length)values.push(matches[values.length][0]);d.close();let j=0;done(text.replace(markerPattern,()=>values[j++]));};d.showModal();show();}
function addPhrase(i,code=''){let parent=$('phrases-'+i),el=document.createElement('div');el.className='phrase';let b=bankFor(i);el.innerHTML=`<input class="code" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Sigla" value="${esc(code)}"><button type="button" class="search" title="Buscar frase" aria-label="Buscar frase">⌕</button><textarea placeholder="Texto da frase"></textarea><button title="Remover frase">×</button>`;let inp=el.querySelector('input'),ta=el.querySelector('textarea'),lastCode=norm(code),confirmed=false;ta.value=stressPhrase(lastCode)||b[lastCode]||'';function expand(){let k=norm(inp.value);if(k!==lastCode){ta.value=stressPhrase(k)||b[k]||'';lastCode=k;confirmed=false;}inp.setCustomValidity(k&&!b[k]?'Sigla desconhecida':'');dirty=true;ensureBlank(i);}function next(){ensureBlank(i);let target=el.nextElementSibling?.querySelector('input');if(!target){target=$('phrases-'+(i+1))?.querySelector('input');}target?.focus();}function commit(){expand();let k=norm(inp.value);if(!k){let target=examType==='EAO'&&groups[i+1]?.[0]===aorticGroup?document.querySelector('[data-aortic=diameter]'):$('phrases-'+(i+1))?.querySelector('input');(target||$('preview').querySelector('button')).focus();return;}if(!b[k]){inp.reportValidity();return;}if(k==='S′')inp.value=k;if(stressPhrase(k)){ta.value=stressPhrase(k);confirmed=true;next();return;}if(!confirmed){confirmed=true;fillVariables(ta.value,k,v=>{ta.value=v;dirty=true;next();});}else next();}let suggestions=document.createElement('div');suggestions.className='code-suggestions';suggestions.hidden=true;el.append(suggestions);function hideSuggestions(){suggestions.hidden=true;}function showSuggestions(){let q=norm(inp.value);suggestions.replaceChildren();if(!q){hideSuggestions();return;}let matches=Object.keys(b).filter(k=>norm(k).startsWith(q));for(let k of matches){let opt=document.createElement('button');opt.type='button';opt.textContent=k+' — '+(b[k]||'Texto livre');opt.onmousedown=e=>e.preventDefault();opt.onclick=()=>{inp.value=k;hideSuggestions();commit();};suggestions.append(opt);}suggestions.hidden=!matches.length;}inp.addEventListener('input',showSuggestions);inp.addEventListener('blur',hideSuggestions);inp.addEventListener('change',expand);inp.addEventListener('keydown',e=>{if(e.key==='Escape'){hideSuggestions();return;}if((e.key==='Enter'||e.key==='Tab')&&!e.shiftKey){hideSuggestions();e.preventDefault();commit();}});ta.oninput=()=>{dirty=true;ensureBlank(i)};ta.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();next();}});el.querySelector('button[title="Remover frase"]').onclick=()=>{el.remove();dirty=true;ensureBlank(i)};el.querySelector('.search').onclick=()=>openSearch(i,inp,ta,commit);parent.append(el);return el;}
function initSections(){ $('sections').innerHTML='';$('ageBox').hidden=!['ESTRESSE','FISICO'].includes(examType);groups.forEach(([title,names,defaults],i)=>{if(examType==='EAO'&&title===aorticGroup){$('sections').append(aorticEditor());return;}let el=document.createElement('div');el.className='section';let b=bankFor(i);el.innerHTML=`<h3>${title}</h3><datalist id="list-${i}">${Object.keys(b).map(k=>`<option value="${esc(k)}">${esc((b[k]||'Texto livre').slice(0,90))}</option>`).join('')}</datalist><div id="phrases-${i}"></div><button type="button">+ Frase</button>`; if(title==='Descrição do estresse')$('sections').append(stressEditor());if(examType==='FISICO'&&title==='Protocolo do exame')$('sections').append(physicalEditor());$('sections').append(el);el.querySelector(':scope > button').onclick=()=>{addPhrase(i).querySelector('input').focus()};(examType==='ECOTE'?(eteDefaults[title]||defaults):defaults).forEach(c=>addPhrase(i,c));ensureBlank(i);});if(examType==='ESTRESSE')syncStress();if(examType==='FISICO')syncPhysicalHR();if(examType==='EAO')syncAortic();}
function warnings(){let a=examType==='ESTRESSE'?stressWarnings():examType==='FISICO'?physicalWarnings():examType==='EAO'?aorticWarnings():[];document.querySelectorAll('.phrase').forEach(el=>{let k=norm(el.querySelector('input').value),v=el.querySelector('textarea').value;if(k&&!v.trim())a.push('Sigla sem texto: '+k);if(/<x>|\[<>\]|\bXX\b|>< 50%/.test(v))a.push('Campo variável pendente: '+k);});if(num('dd')&&num('ds')&&num('ds')>num('dd'))a.push('DSVE maior que DDVE.');if($('method').value==='Simpson'&&num('edv')&&num('esv')&&num('ef')&&Math.abs(100*(1-num('esv')/num('edv'))-num('ef'))>2)a.push('FEVE Simpson difere dos volumes em mais de 2 pontos percentuais.');if(! $('sex').value&&rows.some(([id])=>num(id)))a.push('Selecione o sexo para definir as referências.');return a;}
function generate(){let a=warnings();$('warnings').textContent=a.join(' • ');let method=$('method').value;
const names={ao:'Diâmetro da Raiz da Aorta',aoi:'Raiz Ao/SC',asc:'Diâmetro da Aorta Ascendente',ae:'Diâmetro do Átrio Esquerdo',vae:'Volume do Átrio Esquerdo/SC',vdb:'Ventrículo Direito Basal',vdm:'Ventrículo Direito Médio',sep:'Septo Ventricular',pp:'Parede Posterior do VE',dd:'Diâmetro Diastólico do VE',ds:'Diâmetro Sistólico do VE',edv:'Volume Diastólico Final do VE',esv:'Volume Sistólico Final do VE',fs:'Fração de Encurtamento',mass:'IMVE',rwt:'Espessura Relativa'};
const cell='font-family:Arial;font-size:10pt;border:1px solid #ccc;padding:3px;white-space:normal;overflow-wrap:break-word;', band='background:#bdbdbd;color:#111;font-weight:bold;'+cell;
let measures='';for(let [title,subset] of [['Parâmetros Estruturais',rows.slice(0,12)],['Relações e Funções Ventriculares',rows.slice(12)]]){let body=subset.filter(([id])=>!['aoi','asci'].includes(id)&&!$('row-'+id).hidden&&$(id).value.trim()&&num(id)!=null).map(([id,l,u,m,f])=>`<tr><td width="43%" style="${cell}width:43%;font-weight:bold">${esc(id==='ef'?'Fração de Ejeção ('+(method==='Visual'?'Estimado':method)+')':names[id]||l)}</td><td width="17%" style="${cell}width:17%;text-align:center">${esc(Object.hasOwn(displayDigits,id)?display(id,id in computed?computed[id]:num(id)):$(id).value)}${u==='%'?'':' '}${u}</td>${[m,f].map(r=>`<td width="20%" style="${cell}width:20%;text-align:center">${r.length?esc(compatibleReportText(ref(r)))+(u==='%'?'':' ')+u:''}</td>`).join('')}</tr>`).join('');if(body)measures+=`<tr><td colspan="4" style="${band}">${title}</td></tr>`+body;}
let info=[['Peso',num('weight')?$('weight').value+' kg':''],['Altura',num('height')?$('height').value+' cm':''],['SC',$('bsa').value?$('bsa').value+' m²':''],['Ritmo',$('rhythm').value],['FC',num('hr')?$('hr').value+' bpm':'']].filter(x=>x[1]).map(x=>`<strong>${x[0]}:</strong> ${esc(x[1])}`).join(' &nbsp; ');let desc=examType==='FISICO'?reportHeading('ECODOPPLERCARDIOGRAMA DE REPOUSO:')+reportGap:'',conc='';groups.forEach(([title],i)=>{if(examType==='EAO'&&title===aorticGroup){desc+=aorticReport();return;}if(examType==='FISICO'&&physicalNames.has(title)){if(title==='Protocolo do exame')desc+=physicalReport();return;}let entries=[...$('phrases-'+i).querySelectorAll('.phrase')].map(el=>({code:norm(el.querySelector('input').value),text:el.querySelector('textarea').value.trim()})).filter(e=>e.text);if(title==='Descrição do estresse')desc+=stressReport();if(!entries.length)return;let label=title==='Descrição do estresse'?'DESCRIÇÃO DO ECOCARDIOGRAMA SOB ESTRESSE FARMACOLÓGICO:':title==='Conclusões'?'CONCLUSÕES:':title==='Observações'?'Observação':title.replace(/(^| )([a-zà-ú])/g,(m,a,b)=>a+b.toUpperCase()).replace(' E ',' e ');let paragraphs=[];if(title==='Ventrículos'){let buckets=[[],[],[]],obs=[];let group=0;for(let e of entries){if(e.code==='OBS'){obs.push(e.text);continue;}if(Object.hasOwn(BANKS['Diástole'],e.code))group=1;else if(Object.hasOwn(BANKS['Ventrículo Direito'],e.code)||['MP','CAT'].includes(e.code))group=2;else if(Object.hasOwn(BANKS['Ventrículo Esquerdo'],e.code)||Object.hasOwn(BANKS['Movimento do Septo + Dispositivos VD'],e.code))group=0;buckets[group].push(e.text);}paragraphs=buckets.filter(b=>b.length).map(b=>b.join(' ')).concat(obs);}else{let current=[];for(let e of entries){if(e.code==='OBS'||e.code==='DVPN'||['Descrição do estresse','Conclusões','Observações iniciais','Observações','Septos','Trombos e massas'].includes(title)){if(current.length)paragraphs.push(current.join(' '));current=[];paragraphs.push(e.text);}else current.push(e.text);}if(current.length)paragraphs.push(current.join(' '));}let html=`<div style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2">${title==='Observações iniciais'?'':`<p style="margin:0;text-align:left"><strong>${['Conclusões','Descrição do estresse'].includes(title)?'<u><b style="font-weight:bold"><span style="font-weight:bold;text-decoration:underline">'+esc(label)+'</span></b></u>':esc(label)}</strong></p>`}${paragraphs.map(x=>`<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;text-align:justify" align="justify">${esc(x).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>')}</p>`).join('')}</div>`;if(title==='Conclusões')conc=html;else desc+=html+'<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;mso-line-height-rule:exactly">&nbsp;</p>';});$('report').innerHTML=`${layout.withTitle?reportHeading(['ESTRESSE','EAO'].includes(examType)?'ECODOPPLERCARDIOGRAMA SOB ESTRESSE FARMACOLÓGICO':examType==='FISICO'?'ECODOPPLERCARDIOGRAMA SOB ESTRESSE FÍSICO':'ECODOPPLERCARDIOGRAMA '+(examType==='ECOTE'?'TRANSESOFÁGICO':'TRANSTORÁCICO'),true)+reportGap:''}${reportHeading('DADOS DO EXAME:')}${reportGap}${info?'<p style="margin:0;line-height:1.2">'+info+'</p>':''}${info&&measures?reportGap:''}${measures?'<table width="100%" style="border-collapse:collapse;width:100%;max-width:100%;min-width:0;table-layout:fixed;font-family:Arial;font-size:10pt;mso-table-lspace:0pt;mso-table-rspace:0pt"><thead><tr><th width="43%" style="'+cell+'width:43%"></th><th width="17%" style="'+cell+'width:17%"></th><th width="20%" style="'+cell+'width:20%;background:#eee;text-align:center;white-space:nowrap;overflow-wrap:normal" nowrap="nowrap">Ref.&nbsp;Masculino</th><th width="20%" style="'+cell+'width:20%;background:#eee;text-align:center;white-space:nowrap;overflow-wrap:normal" nowrap="nowrap">Ref.&nbsp;Feminino</th></tr></thead><tbody>'+measures+'</tbody></table>':''}${reportGap}<div id="description">${reportHeading('COMENTÁRIOS:')}${$('phrases-0').querySelector('textarea')&&groups[0][0]==='Observações iniciais'&&examType!=='FISICO'&&[...$('phrases-0').querySelectorAll('textarea')].some(t=>t.value.trim())?'':reportGap}${desc}</div><div id="conclusion">${conc}</div>`;applyLayout();normalizeReportSymbols($('report'));dirty=false;$('status').textContent='Prévia atualizada. Revise antes de copiar.';}
const searchable=s=>s.replace(/\bS[´‘’'′]/gi,'S′').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function openSearch(i,inp,ta,expand){let d=$('phraseSearch'),q=$('searchQuery'),results=$('searchResults'),b=bankFor(i); $('searchTitle').textContent='Buscar — '+groups[i][0];function choose(k){inp.value=k;d.close();expand();}function render(){let term=searchable(q.value.trim());results.replaceChildren();let entries=Object.entries(b).filter(([k,v])=>searchable(k+' '+v).includes(term));for(let [k,v] of entries){let btn=document.createElement('button');btn.type='button';btn.innerHTML='<strong>'+esc(k)+'</strong>'+esc(v);btn.onclick=()=>choose(k);results.append(btn);}if(!entries.length)results.textContent='Nenhuma frase encontrada.';}q.value='';q.oninput=render;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();let k=norm(q.value);if(Object.hasOwn(b,k))choose(k);else if(results.querySelectorAll('button').length===1)results.querySelector('button').click();}};$('closeSearch').onclick=()=>d.close();render();d.showModal();q.focus();}
function validate(){if(dirty){$('status').textContent='Atualize o laudo antes de exportar.';return false;}let a=warnings();if(/<x>|\[<>\]|\bXX\b|>< 50%/.test($('report').innerText))a.push('Marcadores ainda presentes no laudo.');if(a.length){$('warnings').textContent=a.join(' • ');return confirm('Existem pendências. Deseja continuar mesmo assim?');}return true;}
// Perfil experimental de cópia para editores legados que não preservam largura percentual.
// O laudo padrão e o conteúdo das células permanecem inalterados.
function applyCSTable(root){
  for(const table of root.querySelectorAll('table')){
    const rows=Array.from(table.rows);
    const count=Math.max(0,...rows.map(row=>Array.from(row.cells).reduce((n,c)=>n+c.colSpan,0)));
    // Proporções da terceira aba da planilha de referência (A-D).
    const widths=count===4?[266,100,137,137]:count===3?[340,110,190]:null;
    if(!widths)continue;
    const total=widths.reduce((a,b)=>a+b,0);
    table.setAttribute('width',String(total));
    table.setAttribute('cellspacing','0');
    table.setAttribute('cellpadding','3');
    table.setAttribute('border','1');
    const borderColor='#d0d0d0';
    table.setAttribute('bordercolor',borderColor);
    table.setAttribute('bordercolorlight',borderColor);
    table.setAttribute('bordercolordark',borderColor);
    table.style.border='1px solid '+borderColor;
    table.style.width=total+'px';
    for(const prop of ['min-width','max-width','mso-table-lspace','mso-table-rspace'])table.style.removeProperty(prop);
    table.style.tableLayout='fixed';
    table.style.borderCollapse='collapse';
    for(const old of table.querySelectorAll(':scope > colgroup'))old.remove();
    const cols=document.createElement('colgroup');
    for(const w of widths){
      const col=document.createElement('col');
      col.setAttribute('width',String(w));col.style.width=w+'px';cols.append(col);
    }
    table.insertBefore(cols,table.firstChild);
    // Simplifica o cabeçalho para a mesma estrutura de linhas do corpo.
    if(table.tHead){
      const body=table.tBodies[0]||table.createTBody();
      const first=body.firstChild;
      for(const row of Array.from(table.tHead.rows))body.insertBefore(row,first);
      table.deleteTHead();
    }
    for(const row of rows){
      let pos=0;
      for(let cell of Array.from(row.cells)){
        const wasHeader=cell.tagName==='TH';
        if(wasHeader){
          const td=document.createElement('td');
          for(const attr of cell.attributes)td.setAttribute(attr.name,attr.value);
          td.innerHTML=cell.innerHTML;td.style.fontWeight='bold';cell.replaceWith(td);cell=td;
        }
        const span=cell.colSpan,w=widths.slice(pos,pos+span).reduce((a,b)=>a+b,0);
        pos+=span;
        if(w<=0)continue;
        cell.setAttribute('width',String(w));cell.style.width=w+'px';
        cell.style.boxSizing='border-box';
        cell.setAttribute('bordercolor',borderColor);
        cell.style.border='1px solid '+borderColor;
        if(span===count&&cell.style.backgroundColor)cell.style.backgroundColor='#bfbfbf';
        if(wasHeader&&pos-span>=2)cell.style.backgroundColor='#f2f2f2';
        for(const prop of ['min-width','max-width','overflow-wrap','word-break'])cell.style.removeProperty(prop);
        cell.removeAttribute('nowrap');cell.style.whiteSpace='normal';
        cell.setAttribute('align',cell.style.textAlign||'left');
        cell.setAttribute('valign','middle');cell.style.verticalAlign='middle';
        const rgb=cell.style.backgroundColor.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
        if(rgb)cell.setAttribute('bgcolor','#'+rgb.slice(1).map(n=>Number(n).toString(16).padStart(2,'0')).join(''));
      }
    }
  }
}
function useCSTable(){return layout.format==='table'&&layout.tableCompat==='cs';}
// Em editores que reconhecem quebra de página no HTML, inicia os comentários na próxima página.
// Não se aplica à cópia isolada de comentários nem a laudos sem tabela.
function applyCSPageBreak(root){
  if(!useCSTable()||!root.querySelector('table'))return false;
  const heading=root.querySelector('#description > p:first-child');
  if(!heading)return false;
  const original=(heading.getAttribute('style')||'')
    .replace(/(?:^|;)\s*(?:page-break-before|break-before)\s*:[^;]*(?=;|$)/gi,'')
    .trim().replace(/;+\s*$/,'');
  // Grava ambas as grafias no atributo, pois leitores antigos podem ignorar break-before.
  heading.setAttribute('style',(original?original+';':'')+'page-break-before:always;break-before:page;');
  return true;
}

function clipboardHTML(el){let clone=el.cloneNode(true);normalizeReportSymbols(clone);if(useCSTable())applyCSTable(clone);for(let u of clone.querySelectorAll('u')){if(u.closest('b,strong')||u.querySelector('b,strong')){u.style.fontWeight='bold';u.style.textDecoration='underline';for(let b of u.querySelectorAll('b,strong'))b.style.fontWeight='bold';}}for(let st of clone.querySelectorAll('strong')){let b=document.createElement('b');for(let a of st.attributes)b.setAttribute(a.name,a.value);b.style.fontWeight='bold';b.innerHTML=st.innerHTML;st.replaceWith(b);}const original='<div style="font-family:Arial;font-size:10pt;line-height:1.2">'+clone.innerHTML+'</div>';const formatted=formatClipboardFont(original);if(!useCSTable()||!clone.querySelector('table'))return formatted;const output=document.createElement('template');output.innerHTML=formatted;applyCSPageBreak(output.content);return output.innerHTML;}
async function copyReport(part){if(!validate())return;if(part==='all'&&(layout.format==='text'||layout.refs==='auto')&&!$('sex').value&&rows.some(([id])=>num(id))){$('status').textContent='Selecione o sexo e atualize o laudo.';return;}let combined=part==='descriptionAndConclusion',el=part==='all'?$('report'):$(part),desc=$('description'),conc=$('conclusion');if(combined){if(!desc||!conc)return;el=document.createElement('div');el.append(desc.cloneNode(true),conc.cloneNode(true));}if(!el)return;if(layout.format==='text'){const text=combined?[plainReport(desc),plainReport(conc)].filter(Boolean).join('\n\n'):plainReport(el);try{await navigator.clipboard.writeText(text);$('status').textContent='Texto simples copiado.';}catch{normalizeReportSymbols($('report'));$('status').textContent='Não foi possível copiar. Selecione o texto e copie manualmente.';}return;}try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([clipboardHTML(el)],{type:'text/html'}),'text/plain':new Blob([compatibleReportText(combined?[desc.innerText,conc.innerText].join('\n\n'):el.innerText)],{type:'text/plain'})})]);$('status').textContent='Copiado.';}catch{normalizeReportSymbols($('report'));if(part==='all'&&useCSTable()){applyCSTable(el);applyCSPageBreak(el);}let range=document.createRange();if(combined){range.setStartBefore(desc);range.setEndAfter(conc);}else range.selectNodeContents(el);let s=getSelection();s.removeAllRanges();s.addRange(range);$('status').textContent='Texto selecionado. Use Ctrl/Cmd+C ou Copiar.';}}
function resetAll(){if(!confirm('Limpar todos os dados e iniciar novo paciente?'))return;for(let id of ['weight','height','hr','sex','age'])$(id).value='';$('rhythm').value='Regular';$('method').value='Teichholz';stressState={};physicalState={};aorticState={};initMeasures();initSections();calc();generate();}
let stressState={};
const phaseNames=['Repouso','Baixa Dose','Pico','Recuperação'];
function sv(k){return stressState[k]??(k==='low'?'10':k==='drug'?'Nenhum':k==='atr'?'0':k.endsWith('ecg')?'Ritmo sinusal, sem alteração de segmento ST.':k.endsWith('sym')?'Ausentes.':'');}
function maxHR(){let age=num('age');return age&&age<220?220-age:null;}
function percentHR(){let m=maxHR(),v=Number(sv('2fc'));return m&&sv('2fc')&&v>0?100*v/m:null;}
function stressPhrase(k){if(examType!=='ESTRESSE'||!['D','DAM','DAE'].includes(k))return null;let val=x=>sv(x)||'<x>', atr=Number(sv('atr').replace(',','.')),drug=sv('drug');return `Com a infusão de dobutamina ${val('dob')} mcg/kg/min${atr>0?' e atropina '+val('atr')+' mg':''} a frequência cardíaca atingida foi de ${val('2fc')} bpm (${percentHR()==null?'<x>':Math.round(percentHR())}% da máxima predita para a idade).${drug!=='Nenhum'?' Administrou-se '+drug.toLowerCase()+' '+val('dose')+' mg IV na recuperação.':''} Monitoração da frequência cardíaca, pressão arterial e traçado eletrocardiográfico durante todo o exame.`;}
function syncStress(){if(examType!=='ESTRESSE')return;let m=maxHR(),p=percentHR();$('stressHR').textContent=`FC máxima: ${m??'—'} bpm / FC submáxima: ${m?Math.round(m*.85):'—'} bpm / Atingida: ${p==null?'—':Math.round(p)+'%'}`;let i=groups.findIndex(g=>g[0]==='Descrição do estresse');document.querySelectorAll('#phrases-'+i+' .phrase').forEach(el=>{let inp=el.querySelector('input'),ta=el.querySelector('textarea');if(['D','DAM','DAE'].includes(norm(inp.value))){let k=sv('drug')==='Metoprolol'?'DAM':sv('drug')==='Esmolol'?'DAE':'D';ta.value=stressPhrase(k);}});dirty=true;}
function stressEditor(){let el=document.createElement('div');el.className='section';let field=(k,l)=>`<label>${l}<input data-stress="${k}" value="${esc(sv(k))}"></label>`;el.innerHTML=`<h3>Estresse pela dobutamina</h3><p id="stressHR"></p>${phaseNames.map((n,i)=>`<fieldset style="margin:10px 0;border:1px solid var(--line);border-radius:8px"><legend>${n}</legend><label><input type="checkbox" data-stress="${i}omit" ${sv(i+'omit')?'checked':''}> Etapa não realizada</label><div class="fields">${i===1?field('low','Dobutamina (mcg/kg/min)'):i===2?field('dob','Dobutamina (mcg/kg/min)')+field('atr','Atropina (mg; 0 = não utilizada)'):''}${field(i+'fc','FC (bpm)')}${field(i+'pa','PA (mmHg)')}${field(i+'ecg','ECG')}${field(i+'sym','Sintomas')}</div></fieldset>`).join('')}<div class="fields"><label>Betabloqueador<select data-stress="drug">${['Nenhum','Metoprolol','Esmolol'].map(x=>`<option ${sv('drug')===x?'selected':''}>${x}</option>`).join('')}</select></label>${field('dose','Dose IV (mg)')}</div>`;el.addEventListener('input',e=>{let k=e.target.dataset.stress;if(!k)return;stressState[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(k==='drug'){stressState.dose='';el.querySelector('[data-stress=dose]').value='';}syncStress();});return el;}
function stressWarnings(){let a=[];if(!maxHR())a.push('Informe idade válida.');if(!sv('2omit')&&(!sv('dob')||!sv('2fc')))a.push('Preencha dose de dobutamina e FC de pico.');phaseNames.forEach((n,i)=>{if(!sv(i+'omit')&&(!sv(i+'fc')||!sv(i+'pa')))a.push('FC/PA pendentes: '+n);});if(sv('drug')!=='Nenhum'&&!sv('dose'))a.push('Dose do betabloqueador pendente.');return a;}
function stressReport(){let m=maxHR(),p=(s)=>`<p style="margin:0;font-family:Arial;font-size:10pt">${s}</p>`,out=reportHeading('ESTRESSE PELA DOBUTAMINA:')+p('&nbsp;')+p(`<strong>Estimativa da FC pela idade:</strong> FC máxima: ${m??'___'} bpm / FC submáxima: ${m?Math.round(m*.85):'___'} bpm`);phaseNames.forEach((n,i)=>{if(i===3&&sv('drug')!=='Nenhum')out+=p('&nbsp;')+p('-&gt; Administração de '+esc(sv('dose')||'___')+' mg de '+esc(sv('drug'))+' Endovenoso');if(sv(i+'omit'))return;let suffix=i===1?` (Dobutamina ${sv('low')} mcg/kg/min)`:i===2?` (Dobutamina ${sv('dob')||'___'} mcg/kg/min${Number(sv('atr').replace(',','.'))>0?' + Atropina '+sv('atr')+' mg':''})`:'';out+=p('&nbsp;')+p('<strong>'+esc(n+suffix)+':</strong>')+p('- FC: '+esc(sv(i+'fc')||'___')+' bpm / PA: '+esc(sv(i+'pa')||'___')+' mmHg')+p('- ECG: '+esc(sv(i+'ecg')))+p('- Sintomas: '+esc(sv(i+'sym')));});return out+p('&nbsp;');}

/* Estresse físico: modalidade independente da máscara farmacológica. */
let physicalState={};
const physicalGroups=[
  ['Protocolo do exame',['Físico protocolo'],['CAP90','MON12']],
  ['Manifestações clínicas',['Físico sintomas'],['SINTN']],
  ['ECG basal',['Físico ECG basal'],['RS']],
  ['ECG no esforço',['Físico ECG esforço'],['STN']],
  ['ECG na recuperação',['Físico ECG recuperação'],['RECG']],
  ['Mobilidade segmentar',['Físico mobilidade'],['HIPER','RB']]
];
const physicalNames=new Set(physicalGroups.map(g=>g[0]));
const physicalDefaults={protocol:'Bruce',reason:'Exaustão',indication:'avaliação de isquemia miocárdica.'};
const pv=k=>physicalState[k]??physicalDefaults[k]??'';
function physicalValue(k){return String(pv(k)).trim();}
function physicalNumber(k,integer=false,allowZero=false){
  const s=physicalValue(k);if(!s||!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s))return null;
  const n=Number(s.replace(',','.'));return Number.isFinite(n)&&(allowZero?n>=0:n>0)&&(!integer||Number.isInteger(n))?n:null;
}
function physicalDuration(){
  const m=physicalValue('minutes')?physicalNumber('minutes',true,true):0;
  const s=physicalValue('seconds')?physicalNumber('seconds',true,true):0;
  if(m===null||s===null||s>59||m+s===0)return null;
  const parts=[];if(m)parts.push(m+' '+(m===1?'minuto':'minutos'));if(s)parts.push(s+' '+(s===1?'segundo':'segundos'));
  return parts.join(' e ');
}
function physicalProtocol(){return pv('protocol')==='Outro'?physicalValue('protocolOther'):physicalValue('protocol');}
function physicalReason(){return pv('reason')==='Outro motivo'?physicalValue('reasonOther'):physicalValue('reason');}
function physicalPeak(){return physicalNumber('peak',true);}
function physicalPercent(){const m=maxHR(),p=physicalPeak();return m&&p?Math.round(100*p/m):null;}
function physicalHRText(){const m=maxHR(),p=physicalPercent();return 'FC de repouso: '+(num('hr')??'—')+' bpm / FC máxima: '+(m??'—')+' bpm / FC submáxima: '+(m?Math.round(m*.85):'—')+' bpm / Atingida: '+(p===null?'—':p+'%');}
function syncPhysicalHR(){
  if(examType!=='FISICO')return;
  if($('physicalHR'))$('physicalHR').textContent=physicalHRText();
  dirty=true;
}
function physicalEditor(){
  const el=document.createElement('div');el.className='section';
  const field=(k,label,placeholder='',mode='text')=>`<label>${label}<input data-physical="${k}" inputmode="${mode}" value="${esc(pv(k))}" placeholder="${esc(placeholder)}"></label>`;
  const select=(k,label,values)=>`<label>${label}<select data-physical="${k}">${values.map(v=>`<option value="${esc(v)}" ${pv(k)===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  el.innerHTML=`<h3>Ecocardiograma de estresse físico</h3><div class="fields">
    ${field('indication','Indicação')}
    ${field('medications','Medicações em uso','Informar medicações')}
    ${select('protocol','Protocolo',['Bruce','Bruce modificado','Ellestad','Outro'])}
    <div id="physicalProtocolOther" ${pv('protocol')==='Outro'?'':'hidden'}>${field('protocolOther','Nome do protocolo','Digite o protocolo')}</div>
    ${select('reason','Motivo da interrupção',['Exaustão','Dor torácica','Dispneia','Arritmia','Outro motivo'])}
    <div id="physicalReasonOther" ${pv('reason')==='Outro motivo'?'':'hidden'}>${field('reasonOther','Outro motivo','Descreva o motivo')}</div>
    ${field('minutes','Tempo total — minutos','0','numeric')}
    ${field('seconds','Tempo total — segundos','0','numeric')}
    ${field('stage','Estágio atingido (opcional)','','numeric')}
    ${field('mets','METS atingidos','','decimal')}
    ${field('peak','FC máxima atingida (bpm)','','numeric')}
  </div><p id="physicalHR" class="hint" aria-live="polite"></p>
  <h3>Pressão arterial sistêmica</h3><div class="fields">
    ${field('paRest','PA basal (mmHg)','120/80')}
    ${field('paPeak','PA no pico do esforço (mmHg)','160/80')}
    ${field('paRecovery','PA na recuperação (mmHg)','130/80')}
  </div>`;
  function update(e){
    const k=e.target.dataset.physical;if(!k)return;
    physicalState[k]=e.target.value;
    el.querySelector('#physicalProtocolOther').hidden=pv('protocol')!=='Outro';
    el.querySelector('#physicalReasonOther').hidden=pv('reason')!=='Outro motivo';
    syncPhysicalHR();
  }
  el.addEventListener('input',update);el.addEventListener('change',update);
  return el;
}
function physicalEntries(title){
  const i=groups.findIndex(g=>g[0]===title);
  return i<0?[]:[...$('phrases-'+i).querySelectorAll('.phrase')].map(el=>({code:norm(el.querySelector('input').value),text:el.querySelector('textarea').value.trim()})).filter(e=>e.text);
}
function physicalWarnings(){
  const a=[];
  if(!maxHR())a.push('Informe idade válida.');
  if(!num('hr'))a.push('Informe FC de repouso nos dados do exame.');
  if(!physicalPeak())a.push('Informe FC máxima atingida válida.');
  if(!physicalDuration())a.push('Informe tempo total de exercício válido (segundos de 0 a 59).');
  if(!physicalProtocol())a.push('Informe o protocolo.');
  if(!physicalReason())a.push('Informe o motivo da interrupção.');
  if(!physicalNumber('mets'))a.push('Informe METS atingidos.');
  if(physicalValue('stage')&&physicalNumber('stage',true)===null)a.push('Estágio deve ser um número inteiro positivo ou ficar em branco.');
  for(const [key,label] of [['paRest','basal'],['paPeak','pico'],['paRecovery','recuperação']]){
    if(!physicalValue(key))a.push('PA pendente: '+label+'.');
    else if(!/^\s*\d+\s*\/\s*\d+\s*$/.test(physicalValue(key)))a.push('Revise o formato da PA: '+label+'.');
  }
  if(!physicalEntries('Conclusões').some(e=>Object.hasOwn(BANKS['Físico conclusões'],e.code)||(!e.code&&e.text)))a.push('Selecione ou escreva a conclusão do estresse físico.');
  return a;
}
function physicalStopSentence(){
  const reason=physicalReason(),duration=physicalDuration(),stage=physicalNumber('stage',true),mets=physicalNumber('mets'),peak=physicalPeak(),pct=physicalPercent(),max=maxHR();
  let s='Teste interrompido';
  if(reason)s+=' por '+reason.charAt(0).toLowerCase()+reason.slice(1);
  if(duration)s+=' após '+duration+' de exercício';
  if(stage)s+=', durante o '+stage+'º estágio';
  if(mets!==null)s+=' ('+fmt(mets,2)+' METS)';
  if(peak!==null)s+=', tendo alcançado a frequência cardíaca de '+peak+' bpm';
  if(pct!==null)s+=', correspondendo a '+pct+'% da FC máxima estimada de '+max+' bpm';
  return s+'.';
}
function physicalReport(){
  const p=t=>`<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;text-align:justify" align="justify">${esc(t).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>')}</p>`;
  const h=t=>`<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;text-align:left"><strong>${esc(t)}</strong></p>`;
  const bullet=t=>p('- '+t);
  const bulletLabel=(label,value)=>bullet('**'+label+':** '+value);
  const m=maxHR(),peak=physicalPeak(),rest=num('hr'),protocol=physicalProtocol();
  let out=reportHeading('ECODOPPLERCARDIOGRAMA DE ESTRESSE:')+reportGap+bulletLabel('Modalidade','ecocardiograma sob estresse com esforço físico em esteira ergométrica.');
  if(physicalValue('indication'))out+=bulletLabel('Indicação',physicalValue('indication'));
  if(physicalValue('medications'))out+=bulletLabel('Medicações em uso',physicalValue('medications'));
  out+=reportGap+h('Frequência Cardíaca:');
  if(rest)out+=bulletLabel('FC de repouso',rest+' bpm');
  if(m){out+=bulletLabel('FC submáxima estimada',Math.round(m*.85)+' bpm');out+=bulletLabel('FC máxima estimada',m+' bpm');}
  if(peak)out+=bulletLabel('FC máxima atingida',peak+' bpm');
  out+=reportGap+h('Protocolo do Exame:')+bullet('Esforço físico em esteira ergométrica computadorizada'+(protocol?' de acordo com o protocolo de '+protocol:'')+'.')+bullet(physicalStopSentence());
  for(const e of physicalEntries('Protocolo do exame'))out+=bullet(e.text);
  const symptoms=physicalEntries('Manifestações clínicas');if(symptoms.length){out+=reportGap+h('Manifestações Clínicas:');for(const e of symptoms)out+=bullet(e.text);}
  const ecgGroups=[['ECG basal','Basal'],['ECG no esforço','Esforço'],['ECG na recuperação','Recuperação']];
  if(ecgGroups.some(([name])=>physicalEntries(name).length)){
    out+=reportGap+h('Análise Eletrocardiográfica:');
    for(const [name,label] of ecgGroups){const vals=physicalEntries(name);if(vals.length)out+=bulletLabel(label,vals.map(e=>e.text).join(' '));}
  }
  const pa=[['paRest','Basal'],['paPeak','Pico do Esforço'],['paRecovery','Recuperação']];
  if(pa.some(([key])=>physicalValue(key))){
    out+=reportGap+h('Pressão Arterial Sistêmica:');
    for(const [key,label] of pa){const value=physicalValue(key);if(value)out+=bulletLabel(label,value+' mmHg');}
  }
  const mobility=physicalEntries('Mobilidade segmentar');
  if(mobility.length){out+=reportGap+h('Análise da Mobilidade Segmentar Durante o Estresse:');for(const e of mobility)out+=bullet(e.text);}
  return out+reportGap;
}


// Faixas de consulta sem lacunas ou sobreposição; medidas da tela usam as mesmas
// referências de rows. VD basal/médio: normalidade ASE 2015, graduação adaptada ASE 2025.
const refNum=v=>String(v).replace('.',',');
function increasingConsultation(r,strictNormal=false){
  const [lo,hi,mild,moderate]=r;
  const upper=(strictNormal?'< ':'≤ ')+refNum(hi);
  const normal=lo==null?upper:'≥ '+refNum(lo)+' e '+upper;
  if(r.length<4)return [normal,'','',''];
  return [normal,(strictNormal?'≥ ':'> ')+refNum(hi)+' e ≤ '+refNum(mild),'> '+refNum(mild)+' e ≤ '+refNum(moderate),'> '+refNum(moderate)];
}
function decreasingConsultation(normal,mild,moderate,strictNormal=false){
  return [
    (strictNormal?'> ':'≥ ')+refNum(normal),
    (strictNormal?'≤ ':'< ')+refNum(normal)+' e '+(strictNormal?'> ':'≥ ')+refNum(mild),
    (strictNormal?'≤ ':'< ')+refNum(mild)+' e '+(strictNormal?'> ':'≥ ')+refNum(moderate),
    (strictNormal?'≤ ':'< ')+refNum(moderate)
  ];
}
function measuredConsultation(label,id){
  const [, , ,m,f]=rows.find(r=>r[0]===id);
  const convert=r=>id==='ef'?decreasingConsultation(r[0],41,30):increasingConsultation(r);
  return [label,convert(m),convert(f)];
}
const consultationRows=[
  measuredConsultation('Raiz da aorta (mm)','ao'),
  measuredConsultation('Aorta ascendente (mm)','asc'),
  ['Arco aórtico (mm)',increasingConsultation([22,36])],
  measuredConsultation('AE linear (mm)','ae'),
  measuredConsultation('VAE (mL/m²)','vae'),
  measuredConsultation('DDVE (mm)','dd'),
  measuredConsultation('IMVE (g/m²)','mass'),
  measuredConsultation('FEVE (%)','ef'),
  ['AAD (cm²)',increasingConsultation([null,19,22,24],true)],
  ['VAD (mL/m²)',increasingConsultation([null,30,36,41],true)],
  measuredConsultation('VD basal (mm)','vdb'),
  measuredConsultation('VD médio (mm)','vdm'),
  ['VSVD proximal – eixo longo (mm)',increasingConsultation([null,33,35,39],true)],
  ['VSVD proximal – eixo curto (mm)',increasingConsultation([null,34,38,41],true)],
  ['VSVD distal – eixo curto (mm)',increasingConsultation([null,29,30,33],true)],
  ['TAPSE (mm)',decreasingConsultation(17,13,10,true)],
  ["S′ (cm/s)",decreasingConsultation(9.5,7.2,5,true)],
  ['FAC (%)',decreasingConsultation(35,29,22,true)]
];
// Display whole-number intervals compactly without changing the exact cutoffs.
function compactReferenceRange(value){
  let m=value.match(/^(≥|>) (\d+) e ≤ (\d+)$/);
  if(m)return (Number(m[2])+(m[1]==='>'?1:0))+'–'+m[3];
  m=value.match(/^< (\d+) e ≥ (\d+)$/);
  if(m)return m[2]+'–'+(Number(m[1])-1);
  // TAPSE, S′ and FAC keep their explicit inequalities.
  return value;
}
function showMeasureReferences(sex){
  sex=sex==='F'?'F':'M';
  $('referenceTableBody').innerHTML=consultationRows.map(([label,m,f=m])=>'<tr><th scope="row">'+esc(label)+'</th>'+ (sex==='F'?f:m).map(value=>'<td>'+esc(compactReferenceRange(value))+'</td>').join('')+'</tr>').join('');
  $('referenceTable').setAttribute('aria-label','Valores de referência – '+(sex==='F'?'Feminino':'Masculino'));
  document.querySelectorAll('[data-reference-sex]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.referenceSex===sex)));
}
function openMeasureReferences(){showMeasureReferences($('sex').value);$('measureReferences').showModal();}

const fontKey='echolaudo-copy-font-v1';
const layoutKey='echolaudo-layout-v1';
const profileKey='echolaudo-clinic-profiles-v1';
const allowedFonts=['Arial','Calibri','Times New Roman','Verdana','Tahoma','default'];
const profileDefaults=Object.freeze({
  standard:{format:'table',refs:'both',withTitle:true,tableCompat:'standard',font:'Arial',size:10},
  webris:{format:'table',refs:'both',withTitle:false,tableCompat:'standard',font:'Arial',size:10},
  climaterium:{format:'table',refs:'both',withTitle:false,tableCompat:'standard',font:'default',size:10},
  cs:{format:'table',refs:'both',withTitle:false,tableCompat:'cs',font:'default',size:10},
  hapvida:{format:'text',refs:'auto',withTitle:false,tableCompat:'standard',font:'default',size:10},
  medware:{format:'table',refs:'both',withTitle:false,tableCompat:'standard',font:'Arial',size:10}
});
function getSavedSetting(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
function sanitizedProfile(v,defaults){
  return {
    format:['table','text'].includes(v?.format)?v.format:defaults.format,
    refs:['both','auto'].includes(v?.refs)?v.refs:defaults.refs,
    withTitle:typeof v?.withTitle==='boolean'?v.withTitle:defaults.withTitle,
    tableCompat:['standard','cs'].includes(v?.tableCompat)?v.tableCompat:defaults.tableCompat,
    font:allowedFonts.includes(v?.font)?v.font:defaults.font,
    size:Number.isInteger(v?.size)&&v.size>=8&&v.size<=14?v.size:defaults.size
  };
}
function readLayout(){const v=getSavedSetting(layoutKey);const {format,refs,withTitle,tableCompat}=sanitizedProfile(v,profileDefaults.standard);return {format,refs,withTitle,tableCompat};}
function readFontSettings(){const {font,size}=sanitizedProfile(getSavedSetting(fontKey),profileDefaults.standard);return {font,size};}
function readProfiles(){
  const stored=getSavedSetting(profileKey), valid=stored&&Object.hasOwn(profileDefaults,stored.active)&&stored.profiles&&typeof stored.profiles==='object';
  const profiles={};
  for(const [id,preset] of Object.entries(profileDefaults))profiles[id]=sanitizedProfile(valid?stored.profiles[id]:null,preset);
  // Preserve preferences from Beta 0.35 as the generic profile, without guessing a clinic.
  if(!valid)profiles.standard={...readLayout(),...readFontSettings()};
  return {active:valid?stored.active:'standard',profiles};
}
const clinicSettings=readProfiles();
let activeProfile=clinicSettings.active;
let layout,copyFontSettings;
function loadProfile(id){
  const {format,refs,withTitle,tableCompat,font,size}=clinicSettings.profiles[id];
  layout={format,refs,withTitle,tableCompat};copyFontSettings={font,size};
}
loadProfile(activeProfile);
function syncLayoutControls(){
  $('clinicProfile').value=activeProfile;
  $('reportFormat').value=layout.format;
  $('reportTitle').value=layout.withTitle?'with':'without';
  $('reportRefs').value=layout.format==='text'?'auto':layout.refs;
  $('reportRefs').disabled=layout.format==='text';
  $('reportTableCompat').value=layout.tableCompat;
  $('reportTableCompat').disabled=layout.format==='text';
  $('reportFont').value=copyFontSettings.font;
  $('reportFont').disabled=layout.format==='text';
  $('reportSize').value=String(copyFontSettings.size);
  $('reportSize').disabled=layout.format==='text'||copyFontSettings.font==='default';
  const notices=[];
  if(layout.format==='table'&&layout.tableCompat==='cs')notices.push('Tabela compatível com CS Laudos e solicitação de quebra de página antes dos comentários.');
  if(activeProfile==='medware')notices.push('Medware: a cópia direta com formatação não funcionou no teste anterior. Se necessário, cole primeiro no Word e depois no Medware.');
  $('profileNotice').textContent=notices.join(' ');
  $('profileNotice').hidden=notices.length===0;
}
function persistProfile(){
  clinicSettings.active=activeProfile;
  clinicSettings.profiles[activeProfile]={...layout,...copyFontSettings};
  try{
    localStorage.setItem(profileKey,JSON.stringify(clinicSettings));
    // Keep previous keys for compatibility if the user rolls back to an earlier release.
    localStorage.setItem(layoutKey,JSON.stringify(layout));
    localStorage.setItem(fontKey,JSON.stringify(copyFontSettings));
    $('fontStatus').textContent='Preferência salva para este perfil.';
  }catch{$('fontStatus').textContent='Preferência aplicada nesta sessão; navegador não permitiu salvar.';}
}
function layoutChanged(){
  // Preserve the explicit review step of the existing report workflow.
  dirty=true;$('status').textContent='Formato alterado. Atualize o laudo.';
}
function switchProfile(){
  const id=$('clinicProfile').value;
  if(!Object.hasOwn(profileDefaults,id)||id===activeProfile)return;
  activeProfile=id;loadProfile(id);syncLayoutControls();persistProfile();layoutChanged();
}
function saveLayout(){
  const format=$('reportFormat').value;
  const refs=format==='text'||$('reportRefs').disabled?layout.refs:$('reportRefs').value;
  layout={format,refs,withTitle:$('reportTitle').value!=='without',tableCompat:$('reportTableCompat').value==='cs'?'cs':'standard'};
  syncLayoutControls();persistProfile();layoutChanged();
}
function restoreSettings(){
  clinicSettings.profiles[activeProfile]={...profileDefaults[activeProfile]};
  loadProfile(activeProfile);syncLayoutControls();persistProfile();layoutChanged();
}
function cleanPlainText(text){return compatibleReportText(text).replace(/\u00a0/g,' ').replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n').trim();}
function plainReport(el){
  // Separate preview blocks with a real empty line in clipboard text, not visual margins.
  if(el.id==='report'&&layout.format==='text'){
    return [...el.childNodes].map(n=>cleanPlainText(n.nodeType===1?n.innerText:n.textContent)).filter(Boolean).join('\n\n');
  }
  return cleanPlainText(el.innerText);
}
// Shared casing rules for plain-text export and styled (on-screen) preview.
function plainParagraphPresentation(p){
  const original=p.innerText.replace(/\u00a0/g,' ').trim(), first=p.firstElementChild;
  if(!original)return {text:'',html:''};
  const heading=first?.matches('strong,u,b'),lead=heading?first.innerText.trim():'';
  const underlined=heading&&(first.matches('u')||!!first.querySelector?.('u'));
  const bold=t=>'<strong>'+(underlined?'<u>'+esc(t)+'</u>':esc(t))+'</strong>';
  // Keep the original section casing and never uppercase dose units.
  if(heading&&lead===original){
    const split=lead.indexOf(' (');
    const text=/^Dobutamina \d+ mcg\/kg\/min:$/i.test(lead)?lead.replace(/^Dobutamina/i,'DOBUTAMINA'):split!==-1&&/^(Repouso|Baixa Dose|Pico|Recuperação)\b/i.test(lead)?lead.slice(0,split).toUpperCase()+lead.slice(split):lead.toUpperCase();
    return {text,html:bold(text)};
  }
  if(heading&&lead==='Estimativa da FC pela idade:'){
    const label=lead.toUpperCase(),rest=original.slice(lead.length);
    return {text:label+rest,html:bold(label)+esc(rest)};
  }
  // The paragraph was built by generate() using escaped user content. Retain
  // its inline bold/underline and BR elements (e.g. measurements or stress labels).
  return {text:original,html:typeof p.innerHTML==='string'?p.innerHTML.trim():esc(original)};
}
function plainParagraphs(block){
  return cleanPlainText([...block.querySelectorAll('p')].map(p=>plainParagraphPresentation(p).text).join('\n'));
}
function styledPlainParagraphs(block){
  return [...block.querySelectorAll('p')].map(p=>plainParagraphPresentation(p).html).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}
function plainBlock(text,id,html){
  const el=document.createElement('div');
  if(id)el.id=id;
  el.className='plain-report-block';
  el.textContent=compatibleReportText(text);
  if(html!==undefined)el.innerHTML=html;
  return el;
}
function styledPlainMeasureGroup(text){
  return text.split('\n').map((line,i)=>{
    if(i===0)return '<strong>'+esc(line)+'</strong>';
    const split=line.indexOf(': ');
    return split===-1?esc(line):'<strong>'+esc(line.slice(0,split+1))+'</strong>'+esc(line.slice(split+1));
  }).join('\n');
}
function textMeasures(table,sex){
  const groups=[];
  if(!table)return groups;
  let lines=[];
  for(const tr of table.tBodies[0].rows){
    if(tr.cells.length===1){
      if(lines.length)groups.push(lines.join('\n'));
      lines=[tr.cells[0].textContent.toUpperCase()];
      continue;
    }
    const original=tr.cells[0].textContent;
    const name=original==='IMVE'?'Índice de Massa do VE':original==='Espessura Relativa'?'Espessura Relativa da Parede':original;
    const value=tr.cells[1].textContent.trim();
    const ref=sex==='M'?tr.cells[2].textContent.trim():sex==='F'?tr.cells[3].textContent.trim():'';
    lines.push(name+': '+value+(ref?' (VR: '+compatibleReportText(ref).replace(/(\d)\.(\d)/g,'$1,$2')+')':''));
  }
  if(lines.length)groups.push(lines.join('\n'));
  return groups;
}
function applyLayout(){
  const report=$('report'), sex=$('sex').value, table=report.querySelector('table');
  if(layout.format==='table'&&layout.refs==='both')return;
  if(table&&layout.format==='table'){
    const col=sex==='M'?3:sex==='F'?2:null;
    for(const tr of table.rows){
      if(tr.cells.length===1){tr.cells[0].colSpan=3;continue;}
      if(col===null){tr.deleteCell(3);tr.cells[2].textContent=tr.parentElement.tagName==='THEAD'?'Selecione o sexo':'';}
      else tr.deleteCell(col);
      for(let i=0;i<3;i++){tr.cells[i].style.width=['55%','20%','25%'][i];tr.cells[i].width=['55%','20%','25%'][i];}
    }
    return;
  }
  if(layout.format!=='text')return;
  const desc=$('description'),conc=$('conclusion');
  const info=[['Peso',num('weight')?$('weight').value+' kg':''],['Altura',num('height')?$('height').value+' cm':''],['SC',$('bsa').value?$('bsa').value+' m²':''],['Ritmo',$('rhythm').value],['FC',num('hr')?$('hr').value+' bpm':'']].filter(([,v])=>v);
  const parts=[],htmlParts=[];
  const heading=t=>'<strong><u>'+esc(t)+'</u></strong>';
  if(layout.withTitle){const title=report.firstElementChild.textContent;parts.push(title);htmlParts.push(heading(title));}
  parts.push('DADOS DO EXAME:');htmlParts.push(heading('DADOS DO EXAME:'));
  if(info.length){
    parts.push(info.map(([k,v])=>k+': '+v).join(' | '));
    htmlParts.push(info.map(([k,v])=>'<strong>'+esc(k)+':</strong> '+esc(v)).join(' | '));
  }
  for(const group of textMeasures(table,sex)){parts.push(group);htmlParts.push(styledPlainMeasureGroup(group));}
  report.replaceChildren(
    plainBlock(parts.join('\n\n'),'plainHeader',htmlParts.join('\n\n')),
    plainBlock(plainParagraphs(desc),'description',styledPlainParagraphs(desc)),
    plainBlock(plainParagraphs(conc),'conclusion',styledPlainParagraphs(conc))
  );
}

function copyPlainSelection(event){
  if(layout.format!=='text'||!event.clipboardData)return;
  const selection=window.getSelection();
  if(!selection||selection.isCollapsed)return;
  const text=compatibleReportText(String(selection));
  if(!text)return;
  event.clipboardData.clearData();
  event.clipboardData.setData('text/plain',text);
  event.preventDefault();
}

function openFontSettings(){syncLayoutControls();$('fontStatus').textContent='';$('fontSettings').showModal();}
function saveFontSettings(){
  const font=$('reportFont').value,size=Number($('reportSize').value);
  if(!allowedFonts.includes(font)||!Number.isInteger(size)||size<8||size>14)return;
  copyFontSettings={font,size};syncLayoutControls();persistProfile();
}
function formatClipboardFont(html){const {font,size}=copyFontSettings;if(font==='Arial'&&size===10)return html;const template=document.createElement('template');template.innerHTML=html;for(const el of template.content.querySelectorAll('*')){el.style.removeProperty('font-family');el.style.removeProperty('font-size');if(el.tagName==='FONT'){el.removeAttribute('face');el.removeAttribute('size');}}if(font!=='default'){for(const el of template.content.querySelectorAll('div,p,table,td,th,span,b,u,strong')){el.style.fontFamily=font;el.style.fontSize=size+'pt';}}return template.innerHTML;}

/* Dobutamine stress for aortic stenosis. The selected stage is compared with
   baseline, never with a different stage's gradient, VTI or ejection time.
   All calculations use unrounded values, not the formatted report strings. */
let aorticState={};
const aorticPhases=[{dose:0,label:'Repouso'},{dose:5,label:'Dobutamina 5 mcg/kg/min'},{dose:10,label:'Dobutamina 10 mcg/kg/min'},{dose:15,label:'Dobutamina 15 mcg/kg/min'},{dose:20,label:'Dobutamina 20 mcg/kg/min'}];
const aorticGroup='Estresse para estenose aórtica';
const av=k=>aorticState[k]??(k==='duration'?'5':k.endsWith('ecg')?'ritmo sinusal, sem alteração de segmento ST.':k.endsWith('sym')?'ausentes.':'');
function aorticNumber(k,zero=false){
  const s=String(av(k)).trim();
  if(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s))return null;
  const n=Number(s.replace(',','.'));
  return Number.isFinite(n)&&(zero?n>=0:n>0)?n:null;
}
const aorticActive=i=>Number.isInteger(i)&&i>=0&&i<aorticPhases.length&&(i===0||!av(i+'omit'));
const aorticDuration=()=>['3','4','5'].includes(String(av('duration')))?String(av('duration')):'5';
function aorticEF(i){const n=aorticNumber(i+'ef',true);return n!==null&&n<=100?n:null;}
function aorticBSA(){
  const w=num('weight'),h=num('height');
  return w&&h?0.007184*h**.725*w**.425:null;
}
function aorticPhase(i){
  if(!aorticActive(i))return null;
  const d=aorticNumber('diameter'),lvot=aorticNumber(i+'lvot'),ao=aorticNumber(i+'ao'),et=aorticNumber(i+'et'),bsa=aorticBSA();
  const csa=d==null?null:Math.PI*(d/2)**2;
  const sv=csa&&lvot?csa*lvot:null;
  return {sv,ava:sv&&ao?sv/ao:null,svi:sv&&bsa?sv/bsa:null,q:sv&&et?sv/(et/1000):null,mean:aorticNumber(i+'mean',true),max:aorticNumber(i+'max',true)};
}
function aorticFinalStage(){
  const selected=String(av('final'));
  if(/^\d+$/.test(selected)&&+selected>0&&aorticActive(+selected))return +selected;
  for(let i=aorticPhases.length-1;i>=1;i--)if(aorticActive(i))return i;
  return null;
}
function aorticDelta(before,after){
  if(!(before>0&&after>0))return null;
  const v=100*(after-before)/before;
  // Prevent a floating-point artefact at the exact agreed cutoff.
  return Math.abs(v-20)<1e-9?20:v;
}
function aorticResults(){
  const i=aorticFinalStage(),rest=aorticPhase(0),peak=i===null?null:aorticPhase(i);
  const deltaSV=aorticDelta(rest.sv,peak?.sv),deltaQ=aorticDelta(rest.q,peak?.q);
  let projected=null;
  if(deltaQ!==null&&deltaQ>=20&&rest.ava>0&&peak?.ava>0){
    const n=rest.ava+(peak.ava-rest.ava)/(peak.q-rest.q)*(250-rest.q);
    if(Number.isFinite(n)&&n>0)projected=n;
  }
  return {i,rest,peak,deltaSV,deltaQ,projected};
}
const aorticFmt=(n,d=1)=>n==null||!Number.isFinite(n)?'___':fixed(n,d);
function aorticPercent(n){
  if(n==null||!Number.isFinite(n))return '___';
  // More figures close to the threshold, to avoid a displayed 20% for a result below 20%.
  if(n<20&&Number(n.toFixed(1))>=20){for(let d=2;d<=9;d++)if(Number(n.toFixed(d))<20)return fixed(n,d);}
  return fixed(n,1);
}
function aorticFC(i){return aorticNumber(i+'fc')??(i===0&&!String(av('0fc')).trim()?num('hr'):null);}
function aorticEditor(){
  const el=document.createElement('div');el.className='section';
  const field=(k,label,mode='decimal',placeholder='')=>`<label>${label}<input data-aortic="${k}" inputmode="${mode}" value="${esc(av(k))}" placeholder="${esc(placeholder)}" autocomplete="off" autocorrect="off" spellcheck="false"></label>`;
  const result=(i,key,label)=>`<label>${label}<input readonly aria-label="${label}" id="aortic-${i}-${key}"></label>`;
  el.innerHTML=`<h3>Estresse pela dobutamina - avaliação de estenose aórtica</h3>
  <div class="fields">${field('diameter','Diâmetro da VSVE (cm)','decimal','Ex.: 2,0')}<label>Duração de cada estágio<select id="aortic-duration" data-aortic="duration">${['3','4','5'].map(n=>`<option value="${n}" ${aorticDuration()===n?'selected':''}>${n} minutos</option>`).join('')}</select></label></div>
  <p class="hint">O diâmetro da VSVE é usado em todas as etapas. Informe o tempo de ejeção em ms para calcular a taxa de fluxo.</p>
  ${aorticPhases.map(({label},i)=>`<fieldset class="aortic-stage"><legend>${label}</legend>
    ${i===0?'':`<label class="aortic-omit"><input type="checkbox" data-aortic="${i}omit" ${aorticActive(i)?'':'checked'}> Etapa não realizada</label>`}
    <div id="aortic-fields-${i}" ${aorticActive(i)?'':'hidden'}>
    <div class="fields">${field(i+'fc','FC (bpm)','numeric',i===0?'FC dos dados do exame, se informada':'')}${field(i+'pa','PA (mmHg)','text','Ex.: 120/80')}${field(i+'max','Gradiente máximo VE-Ao (mmHg)')}${field(i+'mean','Gradiente médio VE-Ao (mmHg)')}${field(i+'vmax','Vmáx aórtica (m/s) — opcional')}${field(i+'ef','FEVE (%) — opcional')}${field(i+'ao','VTI valva aórtica (cm)')}${field(i+'lvot','VTI VSVE (cm)')}${field(i+'et','Tempo de ejeção (ms)','decimal')}</div>
    <div class="aortic-calculated"><div class="fields">${result(i,'ava','Área valvar (cm²)')}${result(i,'sv','Stroke Volume (mL)')}${result(i,'svi','Stroke Volume indexado (mL/m²)')}${result(i,'q','Taxa de fluxo Q (mL/s)')}</div></div>
    <div class="fields">${field(i+'ecg','ECG','text')}${field(i+'sym','Sintomas','text')}</div></div></fieldset>`).join('')}
  <h3>Resultado do estresse</h3>
  <label>Etapa final para comparação com repouso<select id="aortic-final" data-aortic="final"><option value="">Última etapa não omitida</option>${aorticPhases.slice(1).map(({label},j)=>`<option value="${j+1}" ${String(av('final'))===String(j+1)?'selected':''}>${label}</option>`).join('')}</select></label>
  <p class="hint" id="aortic-comparison"></p>
  <div class="fields aortic-calculated">${result('summary','dsv','Delta SV (%)')}${result('summary','dq','Delta Q (%)')}${result('summary','projected','Área valvar projetada (cm²)')}</div>
  <p class="hint" id="aortic-reserve" aria-live="polite"></p>
  <label>Descrição automática do estresse<textarea id="aortic-description" data-aortic="description" rows="5"></textarea></label>
  <button type="button" id="aortic-restore-description">Restaurar descrição automática</button>
  <p class="hint" id="aortic-description-status"></p>
  <label>Complemento da descrição (opcional)<textarea data-aortic="extra" rows="2" placeholder="Texto livre">${esc(av('extra'))}</textarea></label>
  <p class="hint">A conclusão é pré-preenchida conforme o modelo e deve ser revisada pelo médico; não é definida automaticamente pelos cálculos.</p>`;
  const update=e=>{
    const k=e.target.dataset.aortic;if(!k)return;
    aorticState[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;
    if(k==='description')aorticState.manualDescription=true;
    syncAortic();
  };
  el.addEventListener('input',update);el.addEventListener('change',update);
  el.querySelector('#aortic-restore-description').onclick=()=>{delete aorticState.manualDescription;delete aorticState.description;syncAortic();};
  return el;
}
function syncAortic(){
  if(examType!=='EAO')return;
  const final=$('aortic-final');if(!final)return;
  for(let i=0;i<aorticPhases.length;i++){
    $('aortic-fields-'+i).hidden=!aorticActive(i);
    const r=aorticPhase(i);
    for(const [key,digits] of [['ava',2],['sv',1],['svi',1],['q',1]])$('aortic-'+i+'-'+key).value=r?.[key]==null?'':aorticFmt(r[key],digits);
  }
  for(const o of final.options)o.disabled=!!o.value&&!aorticActive(+o.value);
  const selected=String(av('final'));
  if(selected&&!aorticActive(+selected)){aorticState.final='';final.value='';}
  const a=aorticResults();
  $('aortic-summary-dsv').value=a.deltaSV==null?'':aorticPercent(a.deltaSV);
  $('aortic-summary-dq').value=a.deltaQ==null?'':aorticPercent(a.deltaQ);
  $('aortic-summary-projected').value=a.projected==null?'':aorticFmt(a.projected,2);
  $('aortic-comparison').textContent=a.i===null?'Nenhuma etapa de estresse selecionada.':'Comparação: repouso × '+aorticPhases[a.i].label+'.';
  $('aortic-reserve').textContent=(a.deltaSV==null?'Reserva de fluxo: dados insuficientes.':a.deltaSV>=20?'Reserva de fluxo presente (delta SV ≥ 20%).':'Reserva de fluxo ausente (delta SV < 20%).')+' '+(a.deltaQ==null?'Informe os tempos de ejeção para o delta Q.':a.deltaQ<20?'Delta Q < 20%: área projetada não calculada.':a.projected==null?'Delta Q ≥ 20%, mas área projetada indisponível: revise as medidas.':'Área projetada calculada para Q = 250 mL/s.');
  if(!aorticState.manualDescription)$('aortic-description').value=aorticDescriptionLines(a).join('\n');
  else if($('aortic-description').value!==av('description'))$('aortic-description').value=av('description');
  $('aortic-description-status').textContent=aorticState.manualDescription?'Descrição editada manualmente. Revise após alterar medidas ou restaure o texto automático.':'A descrição é atualizada automaticamente com as medidas.';
  dirty=true;
}
function aorticWarnings(){
  const a=[];
  if(aorticNumber('diameter')==null)a.push('Informe o diâmetro da VSVE (cm).');
  if(!aorticBSA())a.push('Informe peso e altura para indexar o stroke volume.');
  for(let i=0;i<aorticPhases.length;i++){
    if(!aorticActive(i))continue;
    const missing=[];
    if(aorticFC(i)==null)missing.push('FC');
    if(!String(av(i+'pa')).trim())missing.push('PA');
    for(const [key,name,zero] of [['max','gradiente máximo',true],['mean','gradiente médio',true],['ao','VTI aórtica'],['lvot','VTI VSVE']])if(aorticNumber(i+key,zero)==null)missing.push(name);
    if(missing.length)a.push(aorticPhases[i].label+': '+missing.join(', ')+' pendente(s).');
    const p=aorticPhase(i);
    if(p.max!=null&&p.mean!=null&&p.mean>p.max)a.push(aorticPhases[i].label+': gradiente médio superior ao máximo.');
    if(String(av(i+'et')).trim()&&aorticNumber(i+'et')==null)a.push(aorticPhases[i].label+': tempo de ejeção inválido.');
    if(String(av(i+'vmax')).trim()&&aorticNumber(i+'vmax')==null)a.push(aorticPhases[i].label+': Vmáx aórtica inválida.');
    if(String(av(i+'ef')).trim()&&aorticEF(i)==null)a.push(aorticPhases[i].label+': FEVE inválida (informe um valor entre 0 e 100%).');
  }
  const r=aorticResults();
  if(aorticState.manualDescription&&String(av('description')).trim()!==aorticDescriptionLines(r).join('\n'))a.push('Descrição do estresse editada manualmente: confira os valores.');
  if(r.i===null)a.push('Selecione uma etapa de estresse realizada.');
  if(r.deltaSV==null)a.push('Delta SV indisponível.');
  if(r.deltaSV!==null&&r.deltaSV<20&&r.deltaQ==null)a.push('Sem reserva de fluxo: informe o tempo de ejeção de repouso e da etapa final para calcular o delta Q.');
  if(r.deltaSV!==null&&r.deltaSV<20&&r.deltaQ!==null&&r.deltaQ>=20&&r.projected==null)a.push('Área projetada indisponível: revise os dados.');
  const index=groups.findIndex(g=>g[0]==='Conclusões');
  if(index>=0){
    const areaConclusions=[...($('phrases-'+index)?.querySelectorAll('.phrase')||[])].filter(e=>['EEAO1','EEAO2','EEAOI'].includes(norm(e.querySelector('input').value))&&e.querySelector('textarea').value.trim());
    if(!areaConclusions.length)a.push('Revise e selecione a conclusão do estresse para EAo.');
    if(areaConclusions.length>1)a.push('Mais de uma conclusão específica de estresse para EAo foi selecionada.');
    if(areaConclusions.some(e=>['EEAO1','EEAO2'].includes(norm(e.querySelector('input').value)))&&(r.deltaSV==null||r.deltaSV<20))a.push('Revise a conclusão com reserva contrátil: o delta SV não demonstra reserva ou está indisponível.');
    if(areaConclusions.some(e=>norm(e.querySelector('input').value)==='EEAOI')&&r.deltaSV!==null&&r.deltaSV>=20)a.push('Revise a conclusão sem reserva contrátil: o delta SV demonstra reserva.');
  }
  return a;
}
function aorticDescriptionLines(r=aorticResults()){
  const lines=['- Com a infusão de dobutamina '+(r.i===null?'___':aorticPhases[r.i].dose)+' mcg/kg/min a variação do stroke volume (delta SV) foi de '+aorticPercent(r.deltaSV)+'%, o gradiente médio foi de '+aorticFmt(r.peak?.mean,1)+' mmHg e a área valvar final foi de '+aorticFmt(r.peak?.ava,2)+' cm².'];
  if(r.deltaSV!==null&&r.deltaSV<20&&r.deltaQ!==null){
    if(r.deltaQ>=20&&r.projected!==null)lines.push('- A variação da taxa de fluxo (delta Q) foi de '+aorticPercent(r.deltaQ)+'% e a área valvar projetada foi de '+aorticFmt(r.projected,2)+' cm².');
    else if(r.deltaQ<20)lines.push('- A variação da taxa de fluxo (delta Q) foi de '+aorticPercent(r.deltaQ)+'% não sendo possível o cálculo da área valvar projetada.');
  }
  return lines;
}
function aorticReport(){
  const p=t=>`<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;text-align:justify" align="justify">${esc(t)}</p>`;
  const h=t=>`<p style="font-family:Arial;font-size:10pt;margin:0;line-height:1.2;text-align:left"><strong>${esc(t)}</strong></p>`;
  const val=(i,key,d=1,zero=false)=>aorticFmt(aorticNumber(i+key,zero),d);
  let out=reportHeading('ESTRESSE PELA DOBUTAMINA - PROTOCOLO PARA AVALIAÇÃO DE ESTENOSE AÓRTICA:')+reportGap;
  const doses=aorticPhases.filter((x,i)=>i>0&&aorticActive(i)).map(x=>x.dose);
  if(doses.length)out+=p('- Realizada infusão de dobutamina '+(doses.length===1?'na dose de '+doses[0]+' mcg/kg/min (estágio de '+aorticDuration()+' minutos)':'em doses crescentes a cada '+aorticDuration()+' minutos ('+doses.join(', ')+' mcg/kg/min)')+' para avaliação de estenose aórtica. Monitoração da frequência cardíaca, pressão arterial e traçado eletrocardiográfico durante todo o exame.');
  for(let i=0;i<aorticPhases.length;i++){
    if(!aorticActive(i))continue;
    const r=aorticPhase(i);
    out+=reportGap+h(aorticPhases[i].label+':')
      +p('- FC: '+aorticFmt(aorticFC(i),0)+' bpm / PA: '+(String(av(i+'pa')).trim()||'___')+' mmHg')
      +p('- Gradiente sistólico VE-Ao: máximo: '+val(i,'max',1,true)+' mmHg / médio: '+val(i,'mean',1,true)+' mmHg'+(aorticNumber(i+'vmax')!==null?' / Vmáx: '+val(i,'vmax',2)+' m/s':''))
      +p('- VTI Valva Aórtica: '+val(i,'ao')+' cm / VTI VSVE: '+val(i,'lvot')+' cm / AV: '+aorticFmt(r.ava,2)+' cm²')
      +p('- Stroke Volume: '+aorticFmt(r.sv,1)+' mL (indexado: '+aorticFmt(r.svi,1)+' mL/m²)')
      +(aorticEF(i)!==null?p('- FEVE: '+aorticFmt(aorticEF(i),1).replace(/,0$/,'')+'%'):'')
      +p('- ECG: '+(String(av(i+'ecg')).trim()||'___'))
      +p('- Sintomas: '+(String(av(i+'sym')).trim()||'___'));
  }
  const r=aorticResults();
  const lines=aorticState.manualDescription?String(av('description')).split(/\r?\n/):aorticDescriptionLines(r);
  out+=reportGap+reportHeading('DESCRIÇÃO DO ECOCARDIOGRAMA SOB ESTRESSE FARMACOLÓGICO:')+lines.filter(x=>x.trim()).map(p).join('');
  if(String(av('extra')).trim())out+=String(av('extra')).trim().split(/\r?\n/).filter(Boolean).map(p).join('');
  return out+reportGap;
}

initMeasures();initSections();$('report').addEventListener('copy',copyPlainSelection);document.querySelector('main').addEventListener('input',e=>{if(e.target.closest('#measure')||['weight','height','sex'].includes(e.target.id))calc();else if(!e.target.closest('#report'))dirty=true;if(examType==='EAO'&&['weight','height','hr'].includes(e.target.id))syncAortic();});$('method').addEventListener('change',()=>{for(let id of ['edv','esv','ef'])$(id).value='';calc();});$('sex').addEventListener('change',calc);$('age').addEventListener('input',()=>{syncStress();syncPhysicalHR();});$('hr').addEventListener('input',syncPhysicalHR);calc();generate();

