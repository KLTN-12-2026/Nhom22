package com.do_an_tot_nghiep.k28.admin.controller;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;

public final class AdminListSort {
    private AdminListSort() {
    }

    public static void requireDefault(String sort) {
        if (sort != null && !"default".equals(sort)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "sort", "Sắp xếp phải là default");
        }
    }
}
