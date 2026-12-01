package squad.nononotaa.backend.casereview.adapter.web

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestPart
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.multipart.MultipartFile
import squad.nononotaa.backend.shared.web.ApiController

@ApiController("/cases")
class CaseReviewController {
    @PostMapping(consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    @ResponseStatus(HttpStatus.CREATED)
    fun uploadCase(
        @RequestPart("files") files: List<MultipartFile>,
    ): CaseResponse {
        // TODO: UploadCaseUseCase - one upload = one new Case in Processing, its Source Files split into Documents by Page Range;
        //  a Source File identical to one in another Case adds a Duplicate Warning, blocks nothing;
        //  400 when no file is sent, 422 when a file is not a PDF or exceeds the size or page limit.
        TODO("Not implemented yet")
    }

    @GetMapping
    fun listCases(): List<CaseSummaryResponse> {
        // TODO: ListCasesUseCase - Cases with their Case Label, Case Status and upload date, newest first.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}")
    fun getCase(
        @PathVariable id: String,
    ): CaseResponse {
        // TODO: GetCaseUseCase - the Case with its Documents, Extracted Values with Evidence, Corrections,
        //  Cross-Document Conflicts, Approval history and approval warnings; 404 when it does not exist.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/documents")
    @ResponseStatus(HttpStatus.CREATED)
    fun createDocument(
        @PathVariable id: String,
        @Valid @RequestBody request: CreateDocumentRequest,
    ): CaseResponse {
        // TODO: CreateDocumentUseCase - moves a Page Range of a Source File into a new Document with the chosen Document Class,
        //  re-extracting the affected Documents; 404 unknown Case, Source File or class, 409 when the Case is not To review,
        //  422 when the pages are outside the Source File or the move would put a page into two Documents.
        TODO("Not implemented yet")
    }

    @DeleteMapping("/{id}/documents/{documentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun removeDocument(
        @PathVariable id: String,
        @PathVariable documentId: String,
    ) {
        // TODO: RemoveDocumentUseCase - removes an Extracted or Failed Document from the Case and recalculates its
        //  Cross-Document Conflicts; 404 unknown Case or Document, 409 when the Case is not To review.
        TODO("Not implemented yet")
    }

    @PutMapping("/{id}/documents/{documentId}/document-class")
    fun changeDocumentClass(
        @PathVariable id: String,
        @PathVariable documentId: String,
        @Valid @RequestBody request: ChangeDocumentClassRequest,
    ): CaseResponse {
        // TODO: ChangeDocumentClassUseCase - gives the Document another Document Class (or Unknown) and re-extracts it with
        //  that class's current Class Version; 404 unknown Case, Document or class, 409 when the Case is not To review.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/documents/{documentId}/re-extract")
    fun reExtractDocument(
        @PathVariable id: String,
        @PathVariable documentId: String,
    ): CaseResponse {
        // TODO: ReExtractDocumentUseCase - Re-extraction with the current Class Version, keeping Corrections and filling
        //  Fields new in that version; 404 unknown Case or Document, 409 when the Case is not To review.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/documents/{documentId}/retry")
    fun retryDocument(
        @PathVariable id: String,
        @PathVariable documentId: String,
    ): CaseResponse {
        // TODO: RetryDocumentUseCase - Retry of a Failed Document's Classification and Extraction, leaving the other Documents
        //  unchanged; 404 unknown Case or Document, 409 when the Document is not Failed or the Case is not To review.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/re-extract")
    fun reExtractCase(
        @PathVariable id: String,
    ): CaseResponse {
        // TODO: ReExtractCaseUseCase - Re-extraction of every Document of the Case, keeping Corrections;
        //  404 unknown Case, 409 when the Case is not To review.
        TODO("Not implemented yet")
    }

    @PutMapping("/{id}/documents/{documentId}/field-values/{fieldValueId}/correction")
    fun correctFieldValue(
        @PathVariable id: String,
        @PathVariable documentId: String,
        @PathVariable fieldValueId: String,
        @Valid @RequestBody request: CorrectFieldValueRequest,
    ): CaseResponse {
        // TODO: CorrectFieldValueUseCase - stores the Correction next to the original Extracted Value and recalculates the
        //  Cross-Document Conflicts; 404 unknown Case, Document or Field, 409 when the Case is not To review,
        //  422 when the value does not fit the Field's Value Type.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/cross-document-conflicts/{conflictId}/dismiss")
    fun dismissCrossDocumentConflict(
        @PathVariable id: String,
        @PathVariable conflictId: String,
    ): CaseResponse {
        // TODO: DismissCrossDocumentConflictUseCase - marks the Cross-Document Conflict "not a conflict" while both normalized
        //  values stay unchanged; 404 unknown Case or Conflict, 409 when the Case is not To review or it is already Dismissed.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/approve")
    fun approveCase(
        @PathVariable id: String,
        @Valid @RequestBody request: ApproveCaseRequest,
    ): CaseResponse {
        // TODO: ApproveCaseUseCase - makes the Case Approved and adds an Approval; 404 unknown Case, 409 when it is not
        //  To review or has a Failed Document, 422 when an Unknown Document, empty Required Field or open Conflict is unconfirmed.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/reopen")
    fun reopenCase(
        @PathVariable id: String,
    ): CaseResponse {
        // TODO: ReopenCaseUseCase - returns an Approved Case to To review, keeping the Approval history;
        //  404 unknown Case, 409 when the Case is not Approved.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}/json-exports")
    fun listJsonExports(
        @PathVariable id: String,
    ): List<JsonExportResponse> {
        // TODO: ListJsonExportsUseCase - one JSON Export per non-Failed Document in the Expected JSON Model, normalized to
        //  Value Types, Corrections applied, no Evidence; Unknown gets type unknown; 404 unknown Case, 409 while Processing.
        TODO("Not implemented yet")
    }
}
