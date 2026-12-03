package com.do_an_tot_nghiep.k28.learning.service;

import com.do_an_tot_nghiep.k28.account.entity.enums.TrinhDo;
import com.do_an_tot_nghiep.k28.learning.entity.enums.ThuTuTuMoi;
import com.do_an_tot_nghiep.k28.learning.repository.NewCardRow;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Predicate;

public final class NewCardSelector {

    static final double TY_LE_THU_THACH = 0.2;
    static final double TY_LE_ON_NHE = 0.1;

    public enum Tam {
        DUNG_TAM,
        THU_THACH,
        ON_NHE,
        BU_MUC
    }

    public record Band(int min, int max, Integer thuThach, Integer onNhe) {

        boolean target(int doKho) {
            return doKho >= min && doKho <= max;
        }

        int distance(int doKho) {
            return doKho < min ? min - doKho : Math.max(0, doKho - max);
        }
    }

    public record Picked(Long theId, Tam tam) {
    }

    private NewCardSelector() {
    }

    public static Band band(TrinhDo trinhDo) {
        return switch (trinhDo) {
            case MOI_BAT_DAU -> new Band(1, 2, 3, null);
            case CO_BAN -> new Band(2, 2, 3, 1);
            case TRUNG_CAP -> new Band(3, 3, 4, 2);
            case NANG_CAO -> new Band(4, 5, null, 3);
        };
    }

    public static List<Picked> select(List<NewCardRow> candidates, TrinhDo trinhDo, int limit, ThuTuTuMoi thuTu) {
        int size = Math.min(Math.max(0, limit), candidates.size());
        if (thuTu == ThuTuTuMoi.KHO_TRUOC) {
            return head(candidates.stream()
                    .sorted(Comparator.comparingInt(NewCardRow::doKho).reversed())
                    .toList(), trinhDo, size);
        }
        if (thuTu == ThuTuTuMoi.THEO_BO || trinhDo == null) {
            return head(candidates, trinhDo, size);
        }

        Band band = band(trinhDo);
        int[] quota = quota(size, band);
        Set<Long> taken = new HashSet<>();
        List<Picked> picked = new ArrayList<>();
        take(candidates, row -> band.target(row.doKho()), quota[0], Tam.DUNG_TAM, taken, picked);
        if (band.thuThach() != null) {
            take(candidates, row -> row.doKho() == band.thuThach(), quota[1], Tam.THU_THACH, taken, picked);
        }
        if (band.onNhe() != null) {
            take(candidates, row -> row.doKho() == band.onNhe(), quota[2], Tam.ON_NHE, taken, picked);
        }
        candidates.stream()
                .filter(row -> !taken.contains(row.theId()))
                .sorted(Comparator.<NewCardRow>comparingInt(row -> band.distance(row.doKho()))
                        .thenComparingInt(NewCardRow::doKho))
                .limit(size - picked.size())
                .forEach(row -> picked.add(new Picked(
                        row.theId(), band.target(row.doKho()) ? Tam.DUNG_TAM : Tam.BU_MUC)));

        Map<Long, Integer> order = new HashMap<>();
        for (int i = 0; i < candidates.size(); i++) {
            order.put(candidates.get(i).theId(), i);
        }
        picked.sort(Comparator.comparingInt(item -> order.get(item.theId())));
        return List.copyOf(picked);
    }

    static int[] quota(int size, Band band) {
        double thuThach = band.thuThach() == null ? 0 : TY_LE_THU_THACH;
        double onNhe = band.onNhe() == null ? 0 : TY_LE_ON_NHE;
        double[] exact = {size * (1 - thuThach - onNhe), size * thuThach, size * onNhe};
        int[] result = new int[exact.length];
        int left = size;
        for (int i = 0; i < exact.length; i++) {
            result[i] = (int) Math.floor(exact[i] + 1e-9);
            left -= result[i];
        }
        boolean[] raised = new boolean[exact.length];
        while (left > 0) {
            int best = -1;
            for (int i = 0; i < exact.length; i++) {
                if (!raised[i] && (best < 0 || exact[i] - result[i] > exact[best] - result[best] + 1e-9)) {
                    best = i;
                }
            }
            result[best]++;
            raised[best] = true;
            left--;
        }
        return result;
    }

    private static List<Picked> head(List<NewCardRow> rows, TrinhDo trinhDo, int size) {
        return rows.stream()
                .limit(size)
                .map(row -> new Picked(row.theId(), tamOf(row.doKho(), trinhDo)))
                .toList();
    }

    private static void take(
            List<NewCardRow> candidates,
            Predicate<NewCardRow> filter,
            int limit,
            Tam tam,
            Set<Long> taken,
            List<Picked> picked
    ) {
        candidates.stream()
                .filter(filter)
                .filter(row -> !taken.contains(row.theId()))
                .limit(limit)
                .toList()
                .forEach(row -> {
                    taken.add(row.theId());
                    picked.add(new Picked(row.theId(), tam));
                });
    }

    private static Tam tamOf(int doKho, TrinhDo trinhDo) {
        if (trinhDo == null) {
            return Tam.BU_MUC;
        }
        Band band = band(trinhDo);
        if (band.target(doKho)) {
            return Tam.DUNG_TAM;
        }
        if (band.thuThach() != null && doKho == band.thuThach()) {
            return Tam.THU_THACH;
        }
        if (band.onNhe() != null && doKho == band.onNhe()) {
            return Tam.ON_NHE;
        }
        return Tam.BU_MUC;
    }
}
