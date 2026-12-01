package squad.nononotaa.backend.documentclass.adapter.web

import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank

data class CreateDocumentClassRequest(
    @field:NotBlank val name: String,
    val description: String,
    val keyPhrases: List<String>,
    @field:Valid val fields: List<FieldRequest>,
    @field:Valid val dataClasses: List<DataClassReferenceRequest>,
)

data class UpdateDocumentClassRequest(
    @field:NotBlank val name: String,
    val description: String,
    val keyPhrases: List<String>,
    @field:Valid val fields: List<FieldRequest>,
    @field:Valid val dataClasses: List<DataClassReferenceRequest>,
)

data class TrialDocumentClassRequest(
    @field:NotBlank val name: String,
    val description: String,
    val keyPhrases: List<String>,
    @field:Valid val fields: List<FieldRequest>,
    @field:Valid val dataClasses: List<DataClassReferenceRequest>,
)

data class ImportDocumentClassRequest(
    @field:NotBlank val name: String,
    val description: String,
    val keyPhrases: List<String>,
    @field:Valid val fields: List<FieldRequest>,
    @field:Valid val dataClasses: List<ImportedDataClassRequest>,
)

data class FieldRequest(
    val id: String? = null,
    @field:NotBlank val name: String,
    val description: String,
    val valueType: ValueType,
    val repeatable: Boolean,
    val required: Boolean,
)

data class DataClassReferenceRequest(
    @field:NotBlank val dataClassId: String,
    val repeatable: Boolean,
    val required: Boolean,
)

data class ImportedDataClassRequest(
    @field:NotBlank val name: String,
    val repeatable: Boolean,
    val required: Boolean,
    @field:Valid val fields: List<FieldRequest>,
)
