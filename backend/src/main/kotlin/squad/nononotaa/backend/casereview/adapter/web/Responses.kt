package squad.nononotaa.backend.casereview.adapter.web

import java.time.Instant

enum class CaseStatus {
    PROCESSING,
    TO_REVIEW,
    APPROVED,
}

enum class DocumentStatus {
    PROCESSING,
    EXTRACTED,
    FAILED,
}

enum class ValueType {
    TEXT,
    DATE,
    AMOUNT,
    NIP,
}

enum class PartyRole {
    ODWOLUJACY,
    ZAMAWIAJACY,
    PRZYSTEPUJACY,
    PELNOMOCNIK,
}

enum class CrossDocumentConflictStatus {
    OPEN,
    DISMISSED,
}

enum class ApprovalWarningKind {
    UNKNOWN_DOCUMENT,
    EMPTY_REQUIRED_FIELD,
    OPEN_CROSS_DOCUMENT_CONFLICT,
}

data class CaseSummaryResponse(
    val id: String,
    val caseLabel: String,
    val status: CaseStatus,
    val uploadedAt: Instant,
)

data class CaseResponse(
    val id: String,
    val caseLabel: String,
    val status: CaseStatus,
    val uploadedAt: Instant,
    val sourceFiles: List<SourceFileResponse>,
    val documents: List<DocumentResponse>,
    val crossDocumentConflicts: List<CrossDocumentConflictResponse>,
    val approvals: List<ApprovalResponse>,
    val approvalWarnings: List<ApprovalWarningResponse>,
    val duplicateWarnings: List<DuplicateWarningResponse>,
)

data class SourceFileResponse(
    val id: String,
    val fileName: String,
    val pageCount: Int,
)

data class DocumentResponse(
    val id: String,
    val sourceFileId: String,
    val pageRange: PageRangeResponse,
    val status: DocumentStatus,
    val documentClass: DocumentClassReferenceResponse?,
    val classVersion: Int?,
    val unknown: Boolean,
    val classificationReason: String?,
    val failureReason: String?,
    val fieldValues: List<FieldValueResponse>,
)

data class PageRangeResponse(
    val firstPage: Int,
    val lastPage: Int,
)

data class DocumentClassReferenceResponse(
    val id: String,
    val name: String,
)

data class FieldValueResponse(
    val id: String,
    val fieldName: String,
    val dataClassName: String?,
    val partyRole: PartyRole?,
    val itemIndex: Int,
    val valueType: ValueType,
    val required: Boolean,
    val extractedValue: String?,
    val evidence: EvidenceResponse?,
    val correction: String?,
    val lowConfidence: Boolean,
    val requiredEmpty: Boolean,
)

data class EvidenceResponse(
    val sourcePage: Int,
    val sourceQuote: String,
    val confidence: Double,
)

data class CrossDocumentConflictResponse(
    val id: String,
    val dataClassName: String,
    val fieldName: String,
    val partyRole: PartyRole?,
    val firstDocumentId: String,
    val firstFieldValueId: String,
    val firstValue: String,
    val secondDocumentId: String,
    val secondFieldValueId: String,
    val secondValue: String,
    val status: CrossDocumentConflictStatus,
)

data class ApprovalResponse(
    val approvedAt: Instant,
)

data class ApprovalWarningResponse(
    val kind: ApprovalWarningKind,
    val documentId: String?,
    val fieldName: String?,
    val crossDocumentConflictId: String?,
)

data class DuplicateWarningResponse(
    val sourceFileId: String,
    val fileName: String,
    val caseId: String,
    val caseLabel: String,
)

data class JsonExportResponse(
    val documentId: String,
    val fileName: String,
    val content: Map<String, Any?>,
)
