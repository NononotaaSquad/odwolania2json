package squad.nononotaa.backend.dataclass.adapter.web

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.ResponseStatus
import squad.nononotaa.backend.shared.web.ApiController

@ApiController("/data-classes")
class DataClassController {
    @GetMapping
    fun listDataClasses(): List<DataClassResponse> {
        // TODO: ListDataClassesUseCase - active Data Classes such as Party and Payment, with their Fields
        //  and the Document Classes that use them.
        TODO("Not implemented yet")
    }

    @GetMapping("/{id}")
    fun getDataClass(
        @PathVariable id: String,
    ): DataClassResponse {
        // TODO: GetDataClassUseCase - one Data Class with its Fields; 404 when it does not exist.
        TODO("Not implemented yet")
    }

    @PutMapping("/{id}")
    fun updateDataClass(
        @PathVariable id: String,
        @Valid @RequestBody request: UpdateDataClassRequest,
    ): DataClassResponse {
        // TODO: UpdateDataClassUseCase - saves the Fields and creates a new Class Version of every active Document Class
        //  using it; removed Fields are Archived, Documents keep their Class Version; 404 unknown, 422 when Archived.
        TODO("Not implemented yet")
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun deleteDataClass(
        @PathVariable id: String,
    ) {
        // TODO: DeleteDataClassUseCase - archives the Data Class: new Classifications and Extractions no longer use it,
        //  existing Documents keep their values; 404 unknown, 409 when already Archived.
        TODO("Not implemented yet")
    }
}
