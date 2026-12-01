package squad.nononotaa.backend.f1report.adapter.web

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import squad.nononotaa.backend.shared.web.ApiController

@ApiController("/f1-reports")
class F1ReportController {
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun runF1Report(
        @Valid @RequestBody request: RunF1ReportRequest,
    ): F1ReportResponse {
        // TODO: RunF1ReportUseCase - classifies and extracts every Training Set Document anew with the chosen Class Version
        //  (current active ones otherwise), ignoring Corrections and creating no Case; 404 unknown class or Class Version,
        //  422 when the chosen class is a Draft.
        TODO("Not implemented yet")
    }

    @GetMapping
    fun listF1Reports(): List<F1ReportSummaryResponse> {
        // TODO: ListF1ReportsUseCase - F1 Reports with run date and the Document Class and Class Version chosen, newest first.
        TODO("Not implemented yet")
    }

    @GetMapping("/comparison")
    fun compareF1Reports(
        @RequestParam firstF1ReportId: String,
        @RequestParam secondF1ReportId: String,
        @RequestParam documentClassId: String,
    ): F1ReportComparisonResponse {
        // TODO: CompareF1ReportsUseCase - F1 of one Document Class and its Fields in two runs side by side;
        //  404 unknown F1 Report or class, 422 when either run has no F1 for that class.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}")
    fun getF1Report(
        @PathVariable id: String,
    ): F1ReportResponse {
        // TODO: GetF1ReportUseCase - F1 per Document Class and per Field, micro-averaged over Documents; a class with no
        //  expected JSON in the Training Set has no F1 and the note; 404 when it does not exist.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}/misses")
    fun listMisses(
        @PathVariable id: String,
        @RequestParam documentClassId: String?,
        @RequestParam fieldName: String?,
    ): List<MissResponse> {
        // TODO: ListMissesUseCase - Misses of the F1 Report (wrong, missing or extra value with both values and the
        //  Source Quote, marked misclassified or failed), filtered by Document Class and Field; 404 unknown F1 Report.
        TODO("Not implemented yet")
    }
}
