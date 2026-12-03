package com.do_an_tot_nghiep.k28.ai.dto;

import com.do_an_tot_nghiep.k28.ai.entity.enums.TinhHuong;
import java.util.List;

public record ScenarioResponse(TinhHuong tinhHuong, String ten, List<String> nhiemVu) {
}
