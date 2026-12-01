package squad.nononotaa.backend.f1report.adapter.web

import jakarta.validation.constraints.Positive

data class RunF1ReportRequest(
    val documentClassId: String?,
    @field:Positive val classVersion: Int?,
)
