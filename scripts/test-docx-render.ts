const PizZip = require('pizzip')
const Docxtemplater = require('docxtemplater')
const fs = require('fs')

const templatePath = 'test-template.docx'
const templateBuffer = fs.readFileSync(templatePath)

const zip = new PizZip(templateBuffer)
const doc = new Docxtemplater(zip, {
  paragraphLoop: true,
  linebreaks: true,
  delimiters: { start: '{{', end: '}}' },
})

const data = {
  NUMERO_CONTRATO: 'CT-2024-001',
  LOCADOR_NOME: 'João Silva',
  LOCATARIA_RAZAO_SOCIAL: 'Empresa XYZ Ltda',
  CIDADE_ASSINATURA: 'São Paulo',
  DATA_ASSINATURA: '29 de julho de 2026',
  TESTEMUNHA1_NOME: 'Maria Souza',
  TESTEMUNHA1_CPF: '123.456.789-00',
  TESTEMUNHA2_NOME: 'Pedro Costa',
  TESTEMUNHA2_CPF: '987.654.321-00',
}

doc.render()

const buf = doc.getZip().generate({
  type: 'nodebuffer',
  compression: 'DEFLATE',
  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
})

fs.writeFileSync('test-filled.docx', buf)
console.log('Filled DOCX saved, size:', buf.length)

const text = zip.file('word/document.xml').asText()
const matches = text.match(/\{\{.*?\}\}/g)
if (matches) {
  console.log('Unreplaced variables:', matches)
} else {
  console.log('All variables replaced!')
}
