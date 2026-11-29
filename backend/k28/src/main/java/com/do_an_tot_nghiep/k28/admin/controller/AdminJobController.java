package com.do_an_tot_nghiep.k28.admin.controller;

import com.do_an_tot_nghiep.k28.admin.dto.AdminJobQuery;
import com.do_an_tot_nghiep.k28.admin.dto.AdminJobResponse;
import com.do_an_tot_nghiep.k28.admin.dto.AdminJobSummaryResponse;
import com.do_an_tot_nghiep.k28.admin.service.AdminJobService;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/api/v1/admin/jobs")
public class AdminJobController {

    private final AdminJobService service;

    @GetMapping
    public PageResponse<AdminJobResponse> list(@Valid @ModelAttribute AdminJobQuery query) {
        return service.page(query);
    }

    @GetMapping("/summary")
    public AdminJobSummaryResponse summary() {
        return service.summary();
    }

    @GetMapping("/{id}")
    public AdminJobResponse get(@PathVariable Long id) {
        return service.get(id);
    }
}
