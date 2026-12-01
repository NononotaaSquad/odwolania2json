package squad.nononotaa.backend.dataclass.adapter.web

import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank

data class UpdateDataClassRequest(
    @field:Valid val fields: List<FieldRequest>,
)

data class FieldRequest(
    val id: String? = null,
    @field:NotBlank val name: String,
    val description: String,
    val valueType: ValueType,
    val repeatable: Boolean,
    val required: Boolean,
)
