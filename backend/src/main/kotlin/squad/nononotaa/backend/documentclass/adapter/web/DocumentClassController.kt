package squad.nononotaa.backend.documentclass.adapter.web

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RequestPart
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.multipart.MultipartFile
import squad.nononotaa.backend.shared.web.ApiController

@ApiController("/document-classes")
class DocumentClassController {
    @GetMapping
    fun listDocumentClasses(
        @RequestParam status: DocumentClassStatus?,
    ): List<DocumentClassResponse> {
        // TODO: ListDocumentClassesUseCase - Document Classes with their Description, Key Phrases, Fields,
        //  the Data Classes they use and current Class Version; Draft and active ones unless a status is given.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}")
    fun getDocumentClass(
        @PathVariable id: String,
    ): DocumentClassResponse {
        // TODO: GetDocumentClassUseCase - one Document Class with its configuration; 404 when it does not exist.
        TODO("Not implemented yet")
    }

    @PostMapping("/suggestions", consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    fun suggestDocumentClass(
        @RequestPart("file") file: MultipartFile,
    ): DocumentClassSuggestionResponse {
        // TODO: SuggestDocumentClassUseCase - Suggested Description, Key Phrases and Fields from one example PDF;
        //  Party and Payment matches are suggested as those Data Classes; a match with an active Document Class
        //  is named with its Classification Reason; 422 when the PDF is unreadable, nothing is stored.
        TODO("Not implemented yet")
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun createDocumentClass(
        @Valid @RequestBody request: CreateDocumentClassRequest,
    ): DocumentClassResponse {
        // TODO: CreateDocumentClassUseCase - saves a Draft with the accepted Description, Key Phrases and Fields;
        //  409 when the name is taken by an active or Draft class, 404 when a used Data Class does not exist.
        TODO("Not implemented yet")
    }

    @PutMapping("/{id}")
    fun updateDocumentClass(
        @PathVariable id: String,
        @Valid @RequestBody request: UpdateDocumentClassRequest,
    ): DocumentClassResponse {
        // TODO: UpdateDocumentClassUseCase - edits a Draft in place, or saves the next Class Version of an active class
        //  (removed Fields are Archived, Documents keep their Class Version); 404 unknown class or Data Class,
        //  409 name taken by another active or Draft class, 422 when the class is Archived.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/activate")
    fun activateDocumentClass(
        @PathVariable id: String,
    ): DocumentClassResponse {
        // TODO: ActivateDocumentClassUseCase - turns a Draft into an active class as v1, used for Classification from now on;
        //  404 unknown class, 409 when it is not a Draft, 422 when the name, Description or every Field is missing.
        TODO("Not implemented yet")
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun deleteDocumentClass(
        @PathVariable id: String,
    ) {
        // TODO: DeleteDocumentClassUseCase - erases a Draft; archives an active class so new Classifications skip it
        //  while Documents keep their values and Class Version; 404 unknown class, 409 when already Archived.
        TODO("Not implemented yet")
    }

    @PostMapping("/{id}/class-trials", consumes = [MediaType.MULTIPART_FORM_DATA_VALUE])
    fun trialDocumentClass(
        @PathVariable id: String,
        @RequestPart("file") file: MultipartFile,
        @Valid
        @RequestPart("configuration")
        configuration: TrialDocumentClassRequest,
    ): ClassTrialResponse {
        // TODO: TrialDocumentClassUseCase - Class Trial of the Draft or unsaved edits on a sample PDF: per Page Range the
        //  winner among active classes plus the trialled configuration, always extracted with the trialled one; stores
        //  nothing, no Class Version; 404 unknown class, 422 Archived class or unreadable PDF.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}/class-export")
    fun exportDocumentClass(
        @PathVariable id: String,
    ): ClassExportResponse {
        // TODO: ExportDocumentClassUseCase - Class Export with Description, Key Phrases, Fields and the Data Classes used;
        //  404 unknown class.
        TODO("Not implemented yet")
    }

    @PostMapping("/imports")
    @ResponseStatus(HttpStatus.CREATED)
    fun importDocumentClass(
        @Valid @RequestBody request: ImportDocumentClassRequest,
    ): DocumentClassImportResponse {
        // TODO: ImportDocumentClassUseCase - creates a Draft from a Class Export; Data Classes with a known name are reused
        //  as they are (differing Fields named), missing ones created; 409 when the name is taken by an active or Draft class.
        TODO("Not implemented yet")
    }
}
