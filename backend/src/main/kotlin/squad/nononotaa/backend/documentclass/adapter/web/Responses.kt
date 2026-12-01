package squad.nononotaa.backend.documentclass.adapter.web

enum class DocumentClassStatus {
    DRAFT,
    ACTIVE,
    ARCHIVED,
}

enum class ValueType {
    TEXT,
    DATE,
    AMOUNT,
    NIP,
}

data class DocumentClassResponse(
    val id: String,
    val name: String,
    val description: String,
    val keyPhrases: List<String>,
    val fields: List<FieldResponse>,
    val dataClasses: List<DataClassReferenceResponse>,
    val status: DocumentClassStatus,
    val classVersion: Int?,
)

data class FieldResponse(
    val id: String,
    val name: String,
    val description: String,
    val valueType: ValueType,
    val repeatable: Boolean,
    val required: Boolean,
)

data class DataClassReferenceResponse(
    val dataClassId: String,
    val name: String,
    val repeatable: Boolean,
    val required: Boolean,
)

data class DocumentClassSuggestionResponse(
    val suggestedDescription: String,
    val suggestedKeyPhrases: List<String>,
    val suggestedFields: List<SuggestedFieldResponse>,
    val suggestedDataClasses: List<SuggestedDataClassResponse>,
    val matchingDocumentClass: MatchingDocumentClassResponse?,
)

data class SuggestedFieldResponse(
    val name: String,
    val description: String,
    val valueType: ValueType,
    val repeatable: Boolean,
    val required: Boolean,
)

data class SuggestedDataClassResponse(
    val dataClassId: String,
    val name: String,
    val repeatable: Boolean,
    val required: Boolean,
)

data class MatchingDocumentClassResponse(
    val documentClassId: String,
    val name: String,
    val classificationReason: String,
)

data class ClassTrialResponse(
    val pageRanges: List<ClassTrialPageRangeResponse>,
)

data class ClassTrialPageRangeResponse(
    val firstPage: Int,
    val lastPage: Int,
    val documentClassName: String?,
    val trialledClassWon: Boolean,
    val classificationReason: String,
    val extractedValues: List<ExtractedValueResponse>,
)

data class ExtractedValueResponse(
    val fieldName: String,
    val dataClassName: String?,
    val itemIndex: Int,
    val valueType: ValueType,
    val value: String?,
    val evidence: EvidenceResponse?,
)

data class EvidenceResponse(
    val sourcePage: Int,
    val sourceQuote: String,
    val confidence: Double,
)

data class ClassExportResponse(
    val name: String,
    val description: String,
    val keyPhrases: List<String>,
    val fields: List<ClassExportFieldResponse>,
    val dataClasses: List<ClassExportDataClassResponse>,
)

data class ClassExportFieldResponse(
    val name: String,
    val description: String,
    val valueType: ValueType,
    val repeatable: Boolean,
    val required: Boolean,
)

data class ClassExportDataClassResponse(
    val name: String,
    val repeatable: Boolean,
    val required: Boolean,
    val fields: List<ClassExportFieldResponse>,
)

data class DocumentClassImportResponse(
    val documentClass: DocumentClassResponse,
    val dataClassDifferences: List<DataClassDifferenceResponse>,
)

data class DataClassDifferenceResponse(
    val dataClassName: String,
    val differingFieldNames: List<String>,
)
