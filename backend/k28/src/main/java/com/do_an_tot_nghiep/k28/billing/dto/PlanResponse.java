package com.do_an_tot_nghiep.k28.billing.dto;

public record PlanResponse(
        String ma,
        String ten,
        long giaThang,
        long giaNam,
        Integer gioiHanThe,
        boolean phatAm,
        boolean thongKeNangCao,
        boolean baiNangCao,
        boolean caNhanHoa,
        boolean phatAmChuyenSau,
        boolean hoiThoaiAi,
        Integer hanMucAiTaoThe,
        Integer hanMucAiGiaiThich,
        Integer hanMucAiSuaCau,
        Integer hanMucAnh,
        Integer hanMucPhatAm,
        Integer hanMucTts,
        Integer hanMucLuyenTap,
        Integer hanMucHoiThoai
) {
}
