export class TemplateError extends Error {
  constructor(message: string, public code: string, public details?: unknown) {
    super(message)
    this.name = 'TemplateError'
  }
}

export class TemplateNotFoundError extends TemplateError {
  constructor(id: string) {
    super(`Template not found: ${id}`, 'TEMPLATE_NOT_FOUND', { id })
  }
}

export class InvalidTemplateError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`Invalid template: ${message}`, 'INVALID_TEMPLATE', details)
  }
}

export class CorruptedDocumentError extends TemplateError {
  constructor(fileName: string) {
    super(`Document is corrupted or not a valid DOCX file: ${fileName}`, 'CORRUPTED_DOCUMENT', { fileName })
  }
}

export class VariableExtractionError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`Variable extraction failed: ${message}`, 'VARIABLE_EXTRACTION_ERROR', details)
  }
}

export class DuplicateVariableError extends TemplateError {
  constructor(variables: string[]) {
    super(`Duplicate variables found: ${variables.join(', ')}`, 'DUPLICATE_VARIABLE', { variables })
  }
}

export class FieldMappingError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`Field mapping error: ${message}`, 'FIELD_MAPPING_ERROR', details)
  }
}

export class RenderError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`Document rendering failed: ${message}`, 'RENDER_ERROR', details)
  }
}

export class LibreOfficeError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`LibreOffice conversion failed: ${message}`, 'LIBREOFFICE_ERROR', details)
  }
}

export class StorageError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`Storage error: ${message}`, 'STORAGE_ERROR', details)
  }
}

export class ValidationError extends TemplateError {
  constructor(message: string, details?: unknown) {
    super(`Validation error: ${message}`, 'VALIDATION_ERROR', details)
  }
}