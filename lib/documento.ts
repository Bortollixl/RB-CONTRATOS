export interface DadosLocador {
  nome: string
  cpf: string
  endereco: string
  numero: string
  complemento: string
  cep: string
  cidade: string
  estado: string
  email: string
  telefone: string
}

export interface DadosLocatario {
  razaoSocial: string
  cnpj: string
  endereco: string
  cep: string
  cidade: string
  estado: string
}

export interface DadosImovel {
  endereco: string
  numero: string
  complemento: string
  bairro: string
  cep: string
  cidade: string
  estado: string
}

export interface DadosContrato {
  numero: string
  dataInicio: string
  dataFim: string
  valorAluguel: string
  valorDeposito: string
  diaVencimento: string
  prazo: string
  primeiroPagamento: string
  centroCusto: string
  banco: string
  agencia: string
  conta: string
}

export interface DadosTestemunhas {
  testemunha1: { nome: string; cpf: string }
  testemunha2: { nome: string; cpf: string }
}

export interface DadosAssinatura {
  cidade: string
  data: string
}

export interface DadosAssinatura {
  cidade: string
  data: string
}

export interface TemplateDocumentoJuridico {
  locador: DadosLocador
  locatario: DadosLocatario
  imovel: DadosImovel
  contrato: DadosContrato
  testemunhas: DadosTestemunhas
  assinatura: DadosAssinatura
}

export interface TemplateTermoResponsabilidade {
  numeroContrato: string
  locadorNome: string
  locatariaRazaoSocial: string
  cidadeAssinatura: string
  dataAssinatura: string
  testemunha1: { nome: string; cpf: string }
  testemunha2: { nome: string; cpf: string }
}

function escaparHtml(valor: string | number | null | undefined): string {
  return String(valor ?? '').replace(/[&<>'"]/g, (caractere) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[caractere] || caractere)
}

function linhaAssinatura(nome: string, papel: string) {
  return `<div class="assinatura"><div class="linha"></div><p class="nome-assinatura">${escaparHtml(nome)}</p><p>${papel}</p></div>`
}

function linhaTestemunha(indice: number, nome: string, cpf: string) {
  return `<div class="testemunha"><div class="linha"></div><p><strong>${indice}.</strong> ${escaparHtml(nome)}</p><p>CPF: ${escaparHtml(cpf)}</p></div>`
}

export function criarTemplateDocumentoJuridico(dados: TemplateDocumentoJuridico): string {
  const { locador, locatario, imovel, contrato, testemunhas, assinatura } = dados
  const locadorNome = escaparHtml(locador.nome)
  const locatariaNome = escaparHtml(locatario.razaoSocial)

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Contrato de Locação Não Residencial</title>
<style>
  @page { size: A4; margin: 32.5mm 22.5mm 12mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; line-height: 13.9pt; color: #000; background: #fff; }
  .marca-dagua { display: none; background-image: url('/images/minuta-marca-dagua.png'); background-repeat: no-repeat; background-position: center; background-size: contain; opacity: 0.06; }
  .cabecalho { position: fixed; z-index: 1; top: 8mm; right: 0; width: 112.3mm; display: flex; flex-direction: row; align-items: center; gap: 8pt; min-height: 16mm; }
  .cabecalho img { display: block; width: 38mm; height: auto; }
  .cabecalho .logo-text { font-size: 15pt; font-weight: 700; color: #004270; text-align: left; line-height: 19pt; margin-left: 8pt; letter-spacing: 2px; font-family: 'Arial Black', Arial, Helvetica, sans-serif; }
  .documento { width: 100%; }
  h1 { margin: 0 0 25pt; font-size: 11pt; line-height: 13.9pt; font-weight: 700; text-align: center; }
  p { margin: 0 0 8pt; text-align: justify; }
  .abertura { margin-bottom: 8pt; }
  .identificacao { margin-bottom: 13.9pt; }
  .identificacao p { margin-bottom: 8pt; }
  .clausula { margin: 0 0 10pt; }
  .clausula-titulo { margin: 0 0 8pt; font-weight: 700; break-after: avoid; page-break-after: avoid; }
  .clausula p { break-inside: auto; page-break-inside: auto; }
  .contato { margin: 10pt 0 14pt; }
  .contato p { margin: 0 0 4pt; text-align: left; }
  .local-data { margin-top: 24pt; text-align: right; }
  .local-data p { text-align: right; }
  .bloco-assinaturas { margin-top: 34pt; break-inside: avoid; page-break-inside: avoid; }
  .assinaturas, .testemunhas { display: flex; gap: 22mm; }
  .testemunhas { margin-top: 30pt; }
  .assinatura, .testemunha { flex: 1; text-align: center; }
  .linha { border-top: 1px solid #000; height: 8pt; }
  .assinatura p, .testemunha p { margin: 0 0 3pt; text-align: center; font-size: 10pt; line-height: 12pt; }
  .nome-assinatura { font-weight: 700; text-transform: uppercase; }
  @media screen {
    body { background: #eceff1; }
    .documento { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 32.5mm 22.5mm 12mm; background: #fff; box-shadow: 0 1mm 5mm rgba(0,0,0,.16); }
    .cabecalho { position: absolute; top: 8mm; right: 0; }
  }
  @media print {
    .marca-dagua { display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: -1; }
    .cabecalho { position: fixed; }
    .documento { width: 100%; }
  }
</style>
</head>
<body>
<div class="marca-dagua"></div>
<div class="cabecalho">
  <img src="/images/logogrupo.png" alt="Grupo RB">
  <span class="logo-text">GRUPO RB</span>
</div>
<main class="documento">
  <h1>CONTRATO DE LOCAÇÃO NÃO RESIDENCIAL (“Contrato”)</h1>
  <p class="abertura">Pelo presente instrumento particular de locação, de um lado,</p>
  <section class="identificacao">
    <p><strong>LOCADOR:</strong> ${locadorNome}, inscrito(a) no CPF sob nº ${escaparHtml(locador.cpf)}, com sede/endereço à ${escaparHtml(locador.endereco)}, nº ${escaparHtml(locador.numero)}${locador.complemento ? `, ${escaparHtml(locador.complemento)}` : ''}, CEP ${escaparHtml(locador.cep)}, na cidade de ${escaparHtml(locador.cidade)}, Estado de ${escaparHtml(locador.estado)}, doravante denominado <strong>LOCADOR</strong>;</p>
    <p>e, de outro lado:</p>
    <p><strong>LOCATÁRIA:</strong> ${locatariaNome}, inscrita no CNPJ sob nº ${escaparHtml(locatario.cnpj)}, com sede à ${escaparHtml(locatario.endereco)}, CEP ${escaparHtml(locatario.cep)}, na cidade de ${escaparHtml(locatario.cidade)}, Estado de ${escaparHtml(locatario.estado)}, neste ato representada por seu(s) representante(s) legal(is), doravante denominada <strong>LOCATÁRIA</strong>, têm entre si, justo e contratado o seguinte:</p>
  </section>

  <section class="clausula"><p class="clausula-titulo">CLÁUSULA PRIMEIRA – DO OBJETO</p><p>1.1. O presente contrato tem por objeto a locação do imóvel situado à ${escaparHtml(imovel.endereco)}, nº ${escaparHtml(imovel.numero)}${imovel.complemento ? `, ${escaparHtml(imovel.complemento)}` : ''}, CEP ${escaparHtml(imovel.cep)}, na cidade de ${escaparHtml(imovel.cidade)}, Estado de ${escaparHtml(imovel.estado)}, de propriedade do LOCADOR.</p><p>1.2. A presente locação é destinada exclusivamente à hospedagem de colaborador(es) da LOCATÁRIA, nos termos do artigo 55 da Lei do Inquilinato, enquanto vigente o respectivo contrato de trabalho, não gerando qualquer direito de retenção ou permanência no imóvel, a qualquer título.</p><p>1.3. O LOCATÁRIO declara receber o imóvel no estado de conservação descrito no laudo de vistoria que integra o presente contrato como Anexo I, devidamente assinado pelas partes. Compromete-se a devolvê-lo nas mesmas condições em que o recebeu, ressalvadas apenas as deteriorações naturais decorrentes do uso regular e do decurso do tempo.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA SEGUNDA – DO PRAZO</p><p>2.1. O prazo de locação será de ${escaparHtml(contrato.prazo)} meses, com início em ${escaparHtml(contrato.dataInicio)} e término em ${escaparHtml(contrato.dataFim)}.</p><p>2.2. Caso não haja manifestação das partes no prazo de 30 (trinta) dias anteriores ao término, o contrato será prorrogado por prazo indeterminado.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA TERCEIRA – DO VALOR DO ALUGUEL E CONTAS DE CONSUMO</p><p>3.1. A LOCATÁRIA pagará ao LOCADOR o valor mensal de ${escaparHtml(contrato.valorAluguel)}, até o dia ${escaparHtml(contrato.diaVencimento)} de cada mês, a ser efetuado diretamente ao LOCADOR, através de depósito bancário no Banco ${escaparHtml(contrato.banco)}, Ag ${escaparHtml(contrato.agencia)}, CC ${escaparHtml(contrato.conta)}, devendo fazê-lo até o dia ${escaparHtml(contrato.diaVencimento)} de cada mês, subsequente ao vencimento, sendo o primeiro pagamento em ${escaparHtml(contrato.primeiroPagamento)}, valendo o comprovante de depósito como comprovante de quitação e pagamento.</p></section>
  <section class="contato"><p><strong>EMAIL:</strong> ${escaparHtml(locador.email)}</p><p><strong>TELEFONE:</strong> ${escaparHtml(locador.telefone)}</p><p><strong>C.C:</strong> ${escaparHtml(contrato.centroCusto)}</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA QUARTA – DAS OBRIGAÇÕES DA LOCATÁRIA</p><p>4.1. Fica à LOCATÁRIA a responsabilidade em zelar pela conservação e limpeza do imóvel, conforme laudo de vistoria (Anexo I).</p><p>4.2. A LOCATÁRIA não poderá realizar obras que alterem ou modifiquem a estrutura do imóvel locado, sem prévia autorização por escrito do LOCADOR. Caso este consinta na realização das obras, estas ficarão desde logo, incorporadas ao imóvel, sem que assista a LOCATÁRIA qualquer indenização pelas obras ou retenção por benfeitorias. As benfeitorias removíveis poderão ser retiradas, desde que não desfigurem o imóvel locado.</p><p>4.3. A LOCATÁRIA se obriga a satisfazer todas as exigências dos poderes públicos a que der causa, e a não fazer modificações ou transformações no imóvel, sem a autorização prévia do LOCADOR.</p><p>4.4. Todos os avisos, comunicações, circulares, correspondências particulares e intimações enviadas para o endereço do imóvel objeto deste instrumento, que não sejam destinados à LOCATÁRIA, deverão ser imediatamente entregues ao LOCADOR.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA QUINTA – DO DESCUMPRIMENTO CONTRATUAL</p><p>5.1. Constatada a inobservância de qualquer condição ou cláusula deste Contrato pela LOCATÁRIA e/ou seu colaborador, continuará a LOCATÁRIA respondendo pelos aluguéis e demais encargos de locação, até a data em que forem atendidas as exigências constantes deste Contrato.</p><p>5.2. A responsabilidade da LOCATÁRIA cessará somente quando da entrega das chaves do imóvel.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA SEXTA – DA RESCISÃO</p><p>6.1. O presente Contrato poderá ser rescindido antecipadamente, sem aplicação de qualquer multa, mediante aviso prévio de 30 (trinta) dias de antecedência.</p><p>6.2. O LOCADOR poderá rescindir o presente Contrato, independente de qualquer comunicação prévia ou indenização nos seguintes casos:</p><p>a) Ocorrência de sinistro, incêndio ou qualquer evento que torne o imóvel total ou parcialmente impróprio para uso ou impeça sua posse regular, desde que tais fatos sejam comprovados e decorram de ação ou omissão da LOCATÁRIA ou de seus ocupantes.</p><p>b) Em hipótese de desapropriação do imóvel alugado.</p><p>6.3. O presente contrato poderá ser rescindido imediatamente, pela LOCATÁRIA, independentemente de aviso prévio, nas seguintes hipóteses:</p><p>a) desligamento do colaborador ocupante do imóvel, por justa causa, por pedido de demissão e/ou transferência;</p><p>b) suspensão ou interrupção do contrato de trabalho do colaborador;</p><p>c) afastamento médico ou previdenciário do colaborador;</p><p>d) descumprimento de obrigações contratuais pelo LOCADOR;</p><p>e) falecimento do colaborador;</p><p>f) existência de vício ou defeito estrutural do imóvel que comprometa sua utilização e a segurança do colaborador;</p><p>g) caso fortuito ou força maior.</p><p><strong>Parágrafo único.</strong> Entende-se por caso fortuito ou força maior, os eventos imprevisíveis e inevitáveis, alheios à vontade das partes, que impeçam total ou parcialmente a utilização do imóvel, tais como, exemplificativamente, desastres naturais (enchentes, tempestades, vendavais, descargas elétricas), incêndios não imputáveis à LOCATÁRIA, determinações de autoridades públicas, interdições administrativas, pandemias, guerras, comoções sociais ou quaisquer outros eventos que inviabilizem a permanência no imóvel.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA SÉTIMA – DO REAJUSTE</p><p>7.1. O reajuste dos aluguéis será aplicado na menor periodicidade permitida em Lei, obedecendo-se a variação positiva do índice do IGP-M (Índice Geral de Preços Mensal) e na sua falta, por outro índice criado pelo Governo Federal. O reajustamento será sempre incidente e calculado sobre o último aluguel pago no último mês do ano anterior.</p><p><strong>Parágrafo único.</strong> Na hipótese de o índice de reajuste aplicável apresentar variação negativa (deflação) no período de apuração, as Partes acordam que tal variação não será aplicada, permanecendo o valor do aluguel inalterado em relação ao período imediatamente anterior.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA OITAVA – HIPÓTESE DE ATRASO</p><p>8.1. Incidirá multa de 2% (dois por cento) mais juros de mora de 1% (um por cento) ao mês, sobre os aluguéis pagos em atraso.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA NONA – DAS DISPOSIÇÕES GERAIS</p><p>9.1. A tolerância de uma parte para com a outra quanto ao descumprimento de qualquer das obrigações assumidas não implicará novação ou renúncia de direito.</p><p>9.2. A eventual nulidade de qualquer cláusula não prejudicará a validade das demais disposições contratuais.</p><p>9.3. O presente contrato obriga as partes e seus sucessores a qualquer título.</p><p>9.4. Qualquer alteração deste contrato somente terá validade se realizada por escrito e assinada pelas partes.</p><p>9.5. As partes comprometem-se a manter sigilo sobre todas as informações e dados a que tiverem acesso em razão deste contrato, não podendo divulgá-los ou utilizá-los para fins diversos de sua execução.</p><p>9.6. As partes comprometem-se a tratar os dados pessoais eventualmente envolvidos na execução deste contrato em conformidade com a legislação aplicável, em especial a Lei nº 13.709/2018 (LGPD), utilizando-os exclusivamente para as finalidades relacionadas à execução deste instrumento. Os dados pessoais não poderão ser compartilhados com terceiros, salvo quando necessário para cumprimento de obrigação legal ou execução deste contrato.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA DÉCIMA – FORO</p><p>10.1. Elegem as Partes o Foro da Comarca do local do imóvel locado para dirimir eventuais conflitos que possam surgir em decorrência do presente contrato, com renúncia de qualquer outro.</p></section>
  <section class="clausula"><p class="clausula-titulo">CLÁUSULA DÉCIMA PRIMEIRA – ASSINATURA</p><p>11.1. As partes concordam que a assinatura deste Contrato poderá ser realizada por meio físico e/ou eletrônico, na presença de duas testemunhas, que assegure a identificação dos envolvidos, bem como a integridade e confidencialidade do documento, nos termos da legislação aplicável, incluindo, mas não se limitando, à Medida Provisória nº 2.200-2/2001.</p><p>11.2. Para todos os fins de direito, considera-se como data de assinatura do Contrato aquela expressamente indicada na cláusula 2.1., independentemente da data, horário ou de eventual validação, certificação ou confirmação técnica realizada pela plataforma de assinatura eletrônica utilizada. As partes declaram que os signatários possuem poderes legais para firmar o presente instrumento, responsabilizando-se pela veracidade das informações prestadas e reconhecem a autenticidade, integridade e validade deste Contrato, independentemente da forma de assinatura adotada.</p></section>

  <section class="local-data"><p>${escaparHtml(assinatura.cidade).toUpperCase()}, ${escaparHtml(assinatura.data).toUpperCase()}.</p></section>
  <section class="bloco-assinaturas"><div class="assinaturas">${linhaAssinatura(locador.nome, 'LOCADOR')}${linhaAssinatura(locatario.razaoSocial, 'LOCATÁRIA')}</div><div class="testemunhas">${linhaTestemunha(1, testemunhas.testemunha1.nome, testemunhas.testemunha1.cpf)}${linhaTestemunha(2, testemunhas.testemunha2.nome, testemunhas.testemunha2.cpf)}</div></section>
</main>
</body>
</html>`
}

