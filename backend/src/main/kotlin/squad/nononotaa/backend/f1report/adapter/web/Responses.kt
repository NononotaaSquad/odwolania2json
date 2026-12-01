package squad.nononotaa.backend.f1report.adapter.web

import java.time.Instant

enum class MissKind {
    WRONG_VALUE,
    MISSING_VALUE,
    EXTRA_VALUE,
}

enum class MissMarker {
    MISCLASSIFIED,
    FAILED,
}

data class F1ReportSummaryResponse(
    val id: String,
    val ranAt: Instant,
    val chosenDocumentClassName: String?,
    val chosenClassVersion: Int?,
)

data class F1ReportResponse(
    val id: String,
    val ranAt: Instant,
    val chosenDocumentClassId: String?,
    val chosenDocumentClassName: String?,
    val chosenClassVersion: Int?,
    val documentClasses: List<DocumentClassF1Response>,
)

data class DocumentClassF1Response(
    val documentClassId: String,
    val documentClassName: String,
    val classVersion: Int,
    val f1: Double?,
    val noExpectedData: Boolean,
    val fields: List<FieldF1Response>,
)

data class FieldF1Response(
    val fieldName: String,
    val dataClassName: String?,
    val f1: Double,
)

data class F1ReportComparisonResponse(
    val documentClassId: String,
    val documentClassName: String,
    val first: ComparedF1ReportResponse,
    val second: ComparedF1ReportResponse,
    val fields: List<FieldF1ComparisonResponse>,
)

data class ComparedF1ReportResponse(
    val f1ReportId: String,
    val classVersion: Int,
    val f1: Double,
)

data class FieldF1ComparisonResponse(
    val fieldName: String,
    val dataClassName: String?,
    val firstF1: Double?,
    val secondF1: Double?,
)

data class MissResponse(
    val trainingSetDocumentName: String,
    val documentClassName: String,
    val fieldName: String,
    val dataClassName: String?,
    val kind: MissKind,
    val ourValue: String?,
    val expectedValue: String?,
    val sourceQuote: String?,
    val marker: MissMarker?,
)
