package squad.nononotaa.backend.casereview.adapter.web

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Positive

data class CreateDocumentRequest(
    @field:NotBlank val sourceFileId: String,
    @field:Positive val firstPage: Int,
    @field:Positive val lastPage: Int,
    val documentClassId: String?,
)

data class ChangeDocumentClassRequest(
    val documentClassId: String?,
)

data class CorrectFieldValueRequest(
    @field:NotBlank(message = "Podaj poprawioną wartość.") val value: String,
)

data class ApproveCaseRequest(
    val warningsConfirmed: Boolean,
)
