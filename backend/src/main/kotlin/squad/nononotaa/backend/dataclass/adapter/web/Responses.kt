package squad.nononotaa.backend.dataclass.adapter.web

enum class DataClassStatus {
    ACTIVE,
    ARCHIVED,
}

enum class ValueType {
    TEXT,
    DATE,
    AMOUNT,
    NIP,
}

data class DataClassResponse(
    val id: String,
    val name: String,
    val status: DataClassStatus,
    val fields: List<FieldResponse>,
    val documentClasses: List<DocumentClassReferenceResponse>,
)

data class FieldResponse(
    val id: String,
    val name: String,
    val description: String,
    val valueType: ValueType,
    val repeatable: Boolean,
    val required: Boolean,
)

data class DocumentClassReferenceResponse(
    val id: String,
    val name: String,
)
