package com.do_an_tot_nghiep.k28.billing;

import com.do_an_tot_nghiep.k28.billing.gateway.VnpaySigner;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class VnpaySignerTest {

    @Test
    void signsSortedAndEncodedFieldsAgainstIndependentHmac() {
        var signer = new VnpaySigner("test-vnpay-secret");
        assertThat(signer.query(Map.of("vnp_TxnRef", "DH01", "vnp_TmnCode", "TESTTMN1",
                "vnp_Amount", "500000", "vnp_OrderInfo", "Thanh toan : DH01")))
                .isEqualTo("vnp_Amount=500000&vnp_OrderInfo=Thanh+toan+%3A+DH01&vnp_TmnCode=TESTTMN1&vnp_TxnRef=DH01"
                        + "&vnp_SecureHash=6279c78cbe5c1998bd8f2f5478bd44565b69383c3fb9c2884d5639e6021b3b9595"
                        + "2318fcffb7ae1e23794cecb4bbe646d71f00d67def5078fd2ea2f083b51b2f");
        assertThat(VnpaySigner.ngay(Instant.parse("2026-12-10T06:00:12Z"))).isEqualTo("20261210130012");
    }
}
