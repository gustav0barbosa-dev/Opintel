package com.opintel.api.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class SlaPolicyDtos {
    private SlaPolicyDtos() {}

    public record CreateRequest(
            @NotBlank @Size(max = 64)
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$")
            String code,
            @Size(max = 1000) String description,
            boolean pauseEnabled,
            boolean businessHoursOnly,
            @DecimalMin("0") @DecimalMax("525600") Integer slaMinutes,
            @NotNull @Min(0) @Max(1000000) Integer sortOrder
    ) {}

    public record UpdateRequest(
            @Size(max = 1000) String description,
            boolean pauseEnabled,
            boolean businessHoursOnly,
            @DecimalMin("0") @DecimalMax("525600") Integer slaMinutes,
            @NotNull @Min(0) @Max(1000000) Integer sortOrder,
            boolean active
    ) {}

    public record SlaPolicyView(
            String id, String operationalSystemId, String code, String description,
            boolean pauseEnabled, boolean businessHoursOnly, Integer slaMinutes,
            Integer sortOrder, boolean active, Instant createdAt, Instant updatedAt
    ) {}
}