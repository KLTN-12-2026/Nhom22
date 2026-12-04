package com.do_an_tot_nghiep.k28.ai.service;

import com.do_an_tot_nghiep.k28.ai.dto.ContextExplanationResult;
import com.do_an_tot_nghiep.k28.ai.dto.ConversationTurnResult;
import com.do_an_tot_nghiep.k28.ai.dto.MistakeExplanationResult;
import com.do_an_tot_nghiep.k28.ai.dto.MucAnswerResult;
import com.do_an_tot_nghiep.k28.ai.dto.PersonalReviewResult;
import com.do_an_tot_nghiep.k28.ai.dto.SentenceFeedbackResult;
import com.do_an_tot_nghiep.k28.ai.dto.StoryResult;
import com.do_an_tot_nghiep.k28.common.job.JobException;
import com.do_an_tot_nghiep.k28.common.job.JobException.Kieu;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
@RequiredArgsConstructor
public class AiTaskParser {

    static final int MAX_TEXT = 1000;
    static final int MAX_LOI = 10;
    static final int MAX_CAU_TRUYEN = 3;
    static final int MAX_DOAN_TRUYEN = 2500;
    private static final Set<String> TU_LOAI = Set.of("noun", "verb", "adjective", "adverb", "phrase",
            "phrasal verb", "idiom", "preposition", "conjunction", "pronoun", "determiner", "interjection");

    private final JsonMapper json;

    public ContextExplanationResult nguCanh(String content) {
        JsonNode root = root(content);
        String phienAm = optional(root, "phienAm", 100);
        String tuLoai = optional(root, "tuLoai", 30);
        return new ContextExplanationResult(
                required(root, "tu", 100),
                tuLoai != null && TU_LOAI.contains(tuLoai.toLowerCase(Locale.ROOT)) ? tuLoai.toLowerCase(Locale.ROOT) : null,
                phienAm != null && phienAm.matches("/[^/]+/") ? phienAm : null,
                required(root, "nghiaVi", 300),
                required(root, "giaiThich", MAX_TEXT),
                required(root, "viDuEn", 500),
                required(root, "dichVi", 500),
                optional(root, "meoNho", 500),
                optional(root, "doanLienQuan", MAX_TEXT));
    }

    public MucAnswerResult hoiMuc(String content) {
        JsonNode root = root(content);
        JsonNode items = root.get("viDu");
        if (items == null || !items.isArray()) {
            throw schema();
        }
        List<MucAnswerResult.ViDu> viDu = new ArrayList<>();
        for (JsonNode item : items) {
            if (viDu.size() == AiTaskPrompt.MAX_VI_DU || !item.isObject()) {
                continue;
            }
            String en = optional(item, "viDuEn", 500);
            String vi = optional(item, "dichVi", 500);
            if (en != null && vi != null) {
                viDu.add(new MucAnswerResult.ViDu(en, vi));
            }
        }
        List<String> tuLienQuan = strings(root.get("tuLienQuan"), AiTaskPrompt.MAX_TU_LIEN_QUAN, 100).stream()
                .map(tu -> tu.toLowerCase(Locale.ROOT)).distinct().toList();
        return new MucAnswerResult(required(root, "traLoi", MAX_TEXT), viDu, tuLienQuan);
    }

    public MistakeExplanationResult giaiThichLoi(String content) {
        JsonNode root = root(content);
        return new MistakeExplanationResult(required(root, "giaiThich", MAX_TEXT),
                optional(root, "meoNho", 500), optional(root, "viDu", 500));
    }

    public SentenceFeedbackResult suaCau(String content) {
        JsonNode root = root(content);
        JsonNode items = root.get("loi");
        JsonNode dung = root.get("dungTuMucTieu");
        if (items == null || !items.isArray() || dung == null || !dung.isBoolean()) {
            throw schema();
        }
        List<SentenceFeedbackResult.LoiCau> loi = new ArrayList<>();
        for (JsonNode item : items) {
            if (loi.size() == MAX_LOI || !item.isObject()) {
                continue;
            }
            String loai = optional(item, "loai", 20);
            String goc = optional(item, "doanGoc", 500);
            String sua = optional(item, "doanSua", 500);
            String giaiThich = optional(item, "giaiThich", MAX_TEXT);
            if (loai != null && AiTaskPrompt.LOAI_LOI.contains(loai) && goc != null && sua != null && giaiThich != null) {
                loi.add(new SentenceFeedbackResult.LoiCau(loai, goc, sua, giaiThich));
            }
        }
        return new SentenceFeedbackResult(required(root, "cauGoc", 500), required(root, "cauSua", 500),
                dung.asBoolean(), loi, required(root, "nhanXet", MAX_TEXT), required(root, "cachDungTu", MAX_TEXT),
                strings(root.get("loiLapLai"), 3, 300), null);
    }

    public PersonalReviewResult onTapCaNhan(String content) {
        JsonNode root = root(content);
        List<PersonalReviewResult.TrongTam> trongTam = new ArrayList<>();
        for (JsonNode item : array(root, "trongTam")) {
            String tu = optional(item, "tu", 100);
            String vanDe = optional(item, "vanDe", 500);
            String cachOn = optional(item, "cachOn", 500);
            if (trongTam.size() < 5 && tu != null && vanDe != null && cachOn != null) {
                trongTam.add(new PersonalReviewResult.TrongTam(tu, vanDe, cachOn));
            }
        }
        List<PersonalReviewResult.BaiTap> baiTap = new ArrayList<>();
        for (JsonNode item : array(root, "baiTap")) {
            String cauHoi = optional(item, "cauHoi", 500);
            String dapAn = optional(item, "dapAn", 200);
            String giaiThich = optional(item, "giaiThich", 500);
            if (baiTap.size() < 5 && cauHoi != null && dapAn != null && giaiThich != null) {
                baiTap.add(new PersonalReviewResult.BaiTap(cauHoi, dapAn, giaiThich, null, null));
            }
        }
        return new PersonalReviewResult(required(root, "nhanXet", MAX_TEXT), trongTam, baiTap,
                required(root, "loiKhuyen", MAX_TEXT));
    }

    public ConversationTurnResult hoiThoai(String content, Collection<String> tuMucTieu, int soNhiemVu) {
        JsonNode root = root(content);
        Set<String> allowed = new HashSet<>();
        tuMucTieu.forEach(tu -> allowed.add(tu.toLowerCase(Locale.ROOT)));
        List<String> tuDaDung = targets(root.get("tuDaDung"), allowed);
        Set<String> dung = new HashSet<>();
        tuDaDung.forEach(tu -> dung.add(tu.toLowerCase(Locale.ROOT)));
        List<String> tuDungSai = targets(root.get("tuDungSai"), allowed).stream()
                .filter(tu -> !dung.contains(tu.toLowerCase(Locale.ROOT)))
                .toList();
        List<Integer> nhiemVuDat = new ArrayList<>();
        JsonNode missions = root.get("nhiemVuDat");
        if (missions != null && missions.isArray()) {
            for (JsonNode item : missions) {
                if (item.isIntegralNumber() && item.asInt() >= 1 && item.asInt() <= soNhiemVu
                        && !nhiemVuDat.contains(item.asInt())) {
                    nhiemVuDat.add(item.asInt());
                }
            }
        }
        return new ConversationTurnResult(required(root, "traLoi", MAX_TEXT), optional(root, "nhanXet", MAX_TEXT),
                tuDaDung, tuDungSai, nhiemVuDat);
    }

    public StoryResult truyen(String content) {
        JsonNode root = root(content);
        List<StoryResult.CauHoi> cauHoi = new ArrayList<>();
        for (JsonNode item : array(root, "cauHoi")) {
            String hoi = optional(item, "cauHoi", 500);
            String dichHoi = optional(item, "dichVi", 500);
            String tu = optional(item, "tu", 100);
            String dapAn = optional(item, "dapAn", 200);
            String giaiThich = optional(item, "giaiThich", 500);
            List<String> luaChon = strings(item.get("luaChon"), 4, 200).stream().distinct().toList();
            if (cauHoi.size() < MAX_CAU_TRUYEN && hoi != null && tu != null && dapAn != null && giaiThich != null
                    && luaChon.size() >= 2 && luaChon.contains(dapAn)) {
                cauHoi.add(new StoryResult.CauHoi(hoi, dichHoi, tu, luaChon, dapAn, giaiThich, null, null));
            }
        }
        if (cauHoi.isEmpty()) {
            throw schema();
        }
        return new StoryResult(required(root, "tieuDe", 200), required(root, "doanVan", MAX_DOAN_TRUYEN),
                required(root, "dichVi", MAX_DOAN_TRUYEN), List.of(), cauHoi);
    }

    private static List<String> targets(JsonNode items, Set<String> allowed) {
        return strings(items, 20, 100).stream()
                .filter(tu -> allowed.contains(tu.toLowerCase(Locale.ROOT)))
                .distinct()
                .toList();
    }

    private static Iterable<JsonNode> array(JsonNode root, String field) {
        JsonNode items = root.get(field);
        if (items == null || !items.isArray()) {
            throw schema();
        }
        return items;
    }

    private static List<String> strings(JsonNode items, int maxItems, int maxText) {
        List<String> result = new ArrayList<>();
        if (items == null || !items.isArray()) {
            return result;
        }
        for (JsonNode item : items) {
            if (result.size() == maxItems || !item.isString()) {
                continue;
            }
            String text = item.asString().strip();
            if (!text.isEmpty() && text.codePointCount(0, text.length()) <= maxText) {
                result.add(text);
            }
        }
        return result;
    }

    private JsonNode root(String content) {
        try {
            JsonNode root = json.readTree(content);
            if (root == null || !root.isObject()) {
                throw schema();
            }
            return root;
        } catch (JacksonException e) {
            throw schema();
        }
    }

    private static String required(JsonNode node, String field, int max) {
        String value = optional(node, field, max);
        if (value == null) {
            throw schema();
        }
        return value;
    }

    private static String optional(JsonNode node, String field, int max) {
        JsonNode value = node.get(field);
        if (value == null || !value.isString()) {
            return null;
        }
        String text = value.asString().strip();
        if (text.isEmpty()) {
            return null;
        }
        return text.codePointCount(0, text.length()) <= max ? text : null;
    }

    private static JobException schema() {
        return new JobException(Kieu.LOI, "SAI_SCHEMA");
    }
}
