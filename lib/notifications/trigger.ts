import { createNotificationClient } from './client'
import type { NotificationType, NotificationPriority } from './constants'

export async function notifyContractCreated(userId: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'novo_contrato',
    mensagem: `Contrato ${contratoNumero} criado com sucesso.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'media',
    dados: { numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyContractSentForReview(userId: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'enviado_conferencia',
    mensagem: `Contrato ${contratoNumero} aguarda sua conferência.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'alta',
    dados: { numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyContractApproved(userId: string, contratoNumero: string, contratoId: string, aprovadoPor: string) {
  return createNotificationClient({
    tipo: 'contrato_aprovado',
    titulo: 'Contrato Aprovado',
    mensagem: `Contrato ${contratoNumero} foi aprovado por ${aprovadoPor}.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'alta',
    dados: { numero: contratoNumero, contrato_id: contratoId, aprovado_por: aprovadoPor },
  })
}

export async function notifyContractRejected(userId: string, contratoNumero: string, contratoId: string, motivo?: string) {
  return createNotificationClient({
    tipo: 'contrato_reprovado',
    mensagem: `Contrato ${contratoNumero} foi reprovado.${motivo ? ` Motivo: ${motivo}` : ''}`,
    link: `/contratos/${contratoId}`,
    prioridade: 'alta',
    dados: { numero: contratoNumero, contrato_id: contratoId, motivo },
  })
}

export async function notifyWaitingSignature(userId: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'aguardando_assinatura',
    mensagem: `Contrato ${contratoNumero} aguarda assinatura.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'alta',
    dados: { numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyContractFinalized(userId: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'contrato_finalizado',
    mensagem: `Contrato ${contratoNumero} foi finalizado.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'media',
    dados: { numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyNewDocument(userId: string, documentoTitulo: string, contratoNumero: string, contratoId: string, documentoId: string) {
  return createNotificationClient({
    tipo: 'novo_documento',
    mensagem: `Documento "${documentoTitulo}" foi anexado ao contrato ${contratoNumero}.`,
    link: `/contratos/${contratoId}/documentos`,
    prioridade: 'media',
    dados: { titulo: documentoTitulo, contrato_numero: contratoNumero, contrato_id: contratoId, documento_id: documentoId },
  })
}

export async function notifyDocumentApproved(userId: string, documentoTitulo: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'documento_aprovado',
    mensagem: `Documento "${documentoTitulo}" foi aprovado.`,
    link: `/contratos/${contratoId}/documentos`,
    prioridade: 'media',
    dados: { titulo: documentoTitulo, contrato_numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyDocumentRejected(userId: string, documentoTitulo: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'documento_recusado',
    mensagem: `Documento "${documentoTitulo}" foi recusado.`,
    link: `/contratos/${contratoId}/documentos`,
    prioridade: 'alta',
    dados: { titulo: documentoTitulo, contrato_numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyExpirationWarning(userId: string, contratoNumero: string, dias: number, contratoId: string) {
  return createNotificationClient({
    tipo: 'vencimento_proximo',
    mensagem: `Contrato ${contratoNumero} vence em ${dias} dias.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'alta',
    dados: { numero: contratoNumero, dias, contrato_id: contratoId },
  })
}

export async function notifyContractExpired(userId: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'contrato_expirado',
    mensagem: `Contrato ${contratoNumero} expirou.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'alta',
    dados: { numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifyCommentAdded(userId: string, autor: string, contratoNumero: string, contratoId: string) {
  return createNotificationClient({
    tipo: 'comentario_adicionado',
    mensagem: `${autor} comentou no contrato ${contratoNumero}.`,
    link: `/contratos/${contratoId}`,
    prioridade: 'baixa',
    dados: { autor, contrato_numero: contratoNumero, contrato_id: contratoId },
  })
}

export async function notifySystem(userId: string, mensagem: string, link?: string) {
  return createNotificationClient({
    tipo: 'sistema',
    titulo: 'Notificação do Sistema',
    mensagem,
    link,
    prioridade: 'baixa',
    dados: { mensagem },
  })
}
