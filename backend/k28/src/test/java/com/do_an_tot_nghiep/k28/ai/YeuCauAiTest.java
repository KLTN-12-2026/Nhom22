package com.do_an_tot_nghiep.k28.ai;

import com.do_an_tot_nghiep.k28.ai.entity.YeuCauAi;
import com.do_an_tot_nghiep.k28.common.quota.GiuCho;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class YeuCauAiTest {

    @Test
    void nhanMoPhongTheoNhaCungCapThucChay() {
        var yeuCau = YeuCauAi.taoThe(1L, "ref", "v1", "fake", new GiuCho(LocalDate.of(2026, 12, 3), null));
        assertThat(yeuCau.isMoPhong()).isTrue();

        yeuCau.ghiCuocGoi("deepseek", "deepseek-chat", "req-1", 10, 1, 1);
        assertThat(yeuCau.isMoPhong()).isFalse();

        yeuCau.ghiCuocGoi("fake", "fake-model", "req-2", 10, 1, 1);
        assertThat(yeuCau.isMoPhong()).isTrue();
    }
}
