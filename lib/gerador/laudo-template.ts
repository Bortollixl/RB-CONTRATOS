import { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, VerticalAlign } from 'docx'
import { Packer } from 'docx'

export async function criarTemplateLaudo(variables: Record<string, unknown>): Promise<Buffer> {
  const locadorNome = String(variables.LOCADOR_NOME || '')
  const locadorCpfCnpj = String(variables.LOCADOR_CPF_CNPJ || '')
  const locadorEndereco = String(variables.LOCADOR_ENDERECO || '')
  const locadorNumero = String(variables.LOCADOR_NUMERO || '')
  const locadorCep = String(variables.LOCADOR_CEP || '')
  const locadorCidade = String(variables.LOCADOR_CIDADE || '')
  const locadorUf = String(variables.LOCADOR_UF || '')
  const locatarioNome = String(variables.LOCATARIA_RAZAO_SOCIAL || '')
  const locatarioCnpj = String(variables.LOCATARIA_CNPJ || '')
  const locatarioEndereco = String(variables.LOCATARIA_ENDERECO || '')
  const locatarioCep = String(variables.LOCATARIA_CEP || '')
  const locatarioCidade = String(variables.LOCATARIA_CIDADE || '')
  const locatarioUf = String(variables.LOCATARIA_UF || '')
  const imovelEndereco = String(variables.IMOVEL_ENDERECO || '')
  const imovelNumero = String(variables.IMOVEL_NUMERO || '')
  const imovelComplemento = String(variables.IMOVEL_COMPLEMENTO || '')
  const imovelCep = String(variables.IMOVEL_CEP || '')
  const imovelCidade = String(variables.IMOVEL_CIDADE || '')
  const imovelUf = String(variables.IMOVEL_UF || '')
  const contratoDataInicio = String(variables.CONTRATO_DATA_INICIO || '')
  const contratoDataFim = String(variables.CONTRATO_DATA_TERMINO || '')
  const dataAssinatura = String(variables.DATA_ASSINATURA || '')

  const borderStyle: BorderStyle = { style: 'single', size: 1, color: '000000' }
  const borders = {
    top: borderStyle,
    bottom: borderStyle,
    left: borderStyle,
    right: borderStyle,
  }

  const cell = (text: string, bold = false, width?: string) => new TableCell({
    width: width ? { size: width, type: WidthType.PERCENTAGE } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      children: [new TextRun({ text, bold, font: 'Arial', size: 20 })],
      spacing: { after: 80 },
    })],
    borders,
  })

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 },
        },
      },
      children: [
        new Paragraph({
          text: 'LAUDO DE VISTORIA DE IMÓVEL',
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 },
          children: [new TextRun({ text: 'LAUDO DE VISTORIA DE IMÓVEL', bold: true, font: 'Arial', size: 28 })],
        }),
        new Paragraph({
          text: `Data: ${dataAssinatura}`,
          alignment: AlignmentType.RIGHT,
          spacing: { after: 300 },
          children: [new TextRun({ text: `Data: ${dataAssinatura}`, font: 'Arial', size: 20 })],
        }),
        new Paragraph({
          text: 'IDENTIFICAÇÃO',
          spacing: { after: 200 },
          children: [new TextRun({ text: 'IDENTIFICAÇÃO', bold: true, font: 'Arial', size: 22 })],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('LOCADOR:', true, '25'),
                cell(locadorNome, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('CPF/CNPJ:', true, '25'),
                cell(locadorCpfCnpj, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('ENDEREÇO:', true, '25'),
                cell(`${locadorEndereco}, ${locadorNumero} - ${locadorCep} ${locadorCidade}/${locadorUf}`, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('LOCATÁRIO:', true, '25'),
                cell(locatarioNome, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('CNPJ:', true, '25'),
                cell(locatarioCnpj, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('ENDEREÇO:', true, '25'),
                cell(`${locatarioEndereco} - ${locatarioCep} ${locatarioCidade}/${locatarioUf}`, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('IMÓVEL:', true, '25'),
                cell(`${imovelEndereco}, ${imovelNumero}${imovelComplemento ? ', ' + imovelComplemento : ''} - ${imovelCep} ${imovelCidade}/${imovelUf}`, false, '75'),
              ],
            }),
            new TableRow({
              children: [
                cell('PERÍODO:', true, '25'),
                cell(`${contratoDataInicio} a ${contratoDataFim}`, false, '75'),
              ],
            }),
          ],
        }),
        new Paragraph({ text: '', spacing: { after: 300 } }),
        new Paragraph({
          text: 'CONDIÇÕES DO IMÓVEL',
          spacing: { after: 200 },
          children: [new TextRun({ text: 'CONDIÇÕES DO IMÓVEL', bold: true, font: 'Arial', size: 22 })],
        }),
        new Paragraph({
          text: 'As condições do imóvel foram verificadas no ato da vistoria. Para detalhes, consulte o sistema de laudos.',
          spacing: { after: 300 },
          children: [new TextRun({ text: 'As condições do imóvel foram verificadas no ato da vistoria. Para detalhes, consulte o sistema de laudos.', font: 'Arial', size: 20 })],
        }),
        new Paragraph({ text: '', spacing: { after: 400 } }),
        new Paragraph({
          text: 'ASSINATURAS',
          spacing: { after: 200 },
          children: [new TextRun({ text: 'ASSINATURAS', bold: true, font: 'Arial', size: 22 })],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                cell('Locador(a)', true, '50'),
                cell('Representante da Empresa', true, '50'),
              ],
            }),
            new TableRow({
              children: [
                cell('', false, '50'),
                cell('', false, '50'),
              ],
            }),
            new TableRow({
              children: [
                cell('', false, '50'),
                cell('', false, '50'),
              ],
            }),
          ],
        }),
      ],
    }],
  })

  return await Packer.toBuffer(doc)
}
