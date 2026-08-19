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
  data_encerramento?: string
  motivo_encerramento?: string
}

export interface DadosAssinatura {
  cidade: string
  data: string
}

export interface TemplateTermoEncerramento {
  locador: DadosLocador
  locatario: DadosLocatario
  imovel: DadosImovel
  contrato: DadosContrato
  assinatura: DadosAssinatura
}

function escaparHtml(valor: string | number | null | undefined): string {
  return String(valor ?? '').replace(/[&<>'"]/g, (caractere) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[caractere] || caractere)
}

function linhaAssinatura(nome: string, papel: string) {
  return `<div class="assinatura"><div class="linha"></div><p class="nome-assinatura">${escaparHtml(nome)}</p><p>${papel}</p></div>`
}

export function gerarHtmlTermoEncerramento(dados: TemplateTermoEncerramento): string {
  const { locador, locatario, imovel, contrato, assinatura } = dados
  const locadorNome = escaparHtml(locador.nome)
  const locatariaNome = escaparHtml(locatario.razaoSocial)

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Termo de Encerramento e Quitação</title>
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
  .local-data { margin-top: 24pt; text-align: right; }
  .local-data p { text-align: right; }
  .bloco-assinaturas { margin-top: 34pt; break-inside: avoid; page-break-inside: avoid; }
  .assinaturas, .testemunhas { display: flex; gap: 22mm; }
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
  <h1>TERMO DE ENCERRAMENTO E QUITAÇÃO</h1>
  <p class="abertura">Pelo presente instrumento particular de termo de encerramento e quitação, de um lado,</p>
  <section class="identificacao">
    <p><strong>LOCADOR:</strong> ${locadorNome}, inscrito(a) no CPF sob nº ${escaparHtml(locador.cpf)}, com sede/endereço à ${escaparHtml(locador.endereco)}, nº ${escaparHtml(locador.numero)}${locador.complemento ? `, ${escaparHtml(locador.complemento)}` : ''}, CEP ${escaparHtml(locador.cep)}, na cidade de ${escaparHtml(locador.cidade)}, Estado de ${escaparHtml(locador.estado)}, doravante denominado <strong>LOCADOR</strong>;</p>
    <p>e, de outro lado:</p>
    <p><strong>LOCATÁRIA:</strong> ${locatariaNome}, inscrita no CNPJ sob nº ${escaparHtml(locatario.cnpj)}, com sede à ${escaparHtml(locatario.endereco)}, CEP ${escaparHtml(locatario.cep)}, na cidade de ${escaparHtml(locatario.cidade)}, Estado de ${escaparHtml(locatario.estado)}, neste ato representada por seu(s) representante(s) legal(is), doravante denominada <strong>LOCATÁRIA</strong>, têm entre si, justo e acertado o seguinte:</p>
  </section>

  <section class="clausula">
    <p class="clausula-titulo">CLÁUSULA PRIMEIRA – DO ENCERRAMENTO</p>
    <p>1.1. As partes declaram que o contrato de locação nº ${escaparHtml(contrato.numero)}, iniciado em ${escaparHtml(contrato.dataInicio)} e com término previsto para ${escaparHtml(contrato.dataFim)}, foi encerrado em ${escaparHtml(contrato.data_encerramento ?? '___/___/___')}, por motivo de ${escaparHtml(contrato.motivo_encerramento ?? 'encerramento normal do prazo contratual')}.</p>
    <p>1.2. O imóvel situado à ${escaparHtml(imovel.endereco)}, nº ${escaparHtml(imovel.numero)}${imovel.complemento ? `, ${escaparHtml(imovel.complemento)}` : ''}, CEP ${escaparHtml(imovel.cep)}, na cidade de ${escaparHtml(imovel.cidade)}, Estado de ${escaparHtml(imovel.estado)}, foi devolvido pelo LOCATÁRIO ao LOCADOR nas mesmas condições em que o recebeu, ressalvadas as deteriorações naturais decorrentes do uso regular e do decurso do tempo.</p>
  </section>

  <section class="clausula">
    <p class="clausula-titulo">CLÁUSULA SEGUNDA – DA QUITAÇÃO</p>
    <p>2.1. O LOCATÁRIO declara que todos os aluguéis, encargos, taxas e demais verbas decorrentes do contrato de locação foram quitados até a data do presente termo, não havendo qualquer valor pendente de pagamento em favor do LOCADOR.</p>
    <p>2.2. O LOCADOR declara, por sua vez, que não há qualquer crédito a ser exigido do LOCATÁRIO em decorrência do contrato de locação ora encerrado.</p>
  </section>

  <section class="clausula">
    <p class="clausula-titulo">CLÁUSULA TERCEIRA – DAS OBRIGAÇÕES</p>
    <p>3.1. O LOCATÁRIO compromete-se a realizar a entrega das chaves do imóvel ao LOCADOR no ato da assinatura deste termo.</p>
    <p>3.2. O LOCADOR declara que o imóvel foi recebido em perfeito estado de conservação, ressalvadas as deteriorações naturais decorrentes do uso regular e do decurso do tempo, e que não tem nenhuma reclamação a fazer ao LOCATÁRIO no que tange ao estado do imóvel.</p>
  </section>

  <section class="clausula">
    <p class="clausula-titulo">CLÁUSULA QUARTA – DO FORO</p>
    <p>4.1. As partes elegem o Foro da Comarca do local do imóvel locado para dirimir eventuais conflitos que possam surgir em decorrência do presente termo, com renúncia de qualquer outro.</p>
  </section>

  <section class="local-data"><p>${escaparHtml(assinatura.cidade).toUpperCase()}, ${escaparHtml(assinatura.data).toUpperCase()}.</p></section>
  <section class="bloco-assinaturas"><div class="assinaturas">${linhaAssinatura(locador.nome, 'LOCADOR')}${linhaAssinatura(locatariaNome, 'LOCATÁRIA')}</div></section>
</main>
</body>
</html>`
}
