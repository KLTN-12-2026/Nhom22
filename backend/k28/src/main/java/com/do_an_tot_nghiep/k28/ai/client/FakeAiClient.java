package com.do_an_tot_nghiep.k28.ai.client;

import com.do_an_tot_nghiep.k28.ai.config.AiProperties;
import com.do_an_tot_nghiep.k28.common.job.JobException;
import com.do_an_tot_nghiep.k28.common.job.JobException.Kieu;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.IntStream;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
@ConditionalOnProperty(name = "app.ai.provider", havingValue = "fake", matchIfMissing = true)
public class FakeAiClient implements AiClient {

    public enum CheDo {
        THANH_CONG, LOI, TIMEOUT, THU_LAI, SAI_SCHEMA, INJECTION
    }

    public static final String MODEL = "fake-card-draft";
    static final String SCHEMA_NGU_CANH = "context_explanation";
    static final String SCHEMA_SUA_CAU = "sentence_feedback";
    static final String SCHEMA_GIAI_THICH_LOI = "mistake_explanation";
    static final String SCHEMA_ON_TAP_CA_NHAN = "personal_review";
    static final String SCHEMA_HOI_THOAI = "conversation_turn";
    static final String SCHEMA_HOI_MUC = "muc_answer";
    static final String SCHEMA_TRUYEN = "daily_story";
    private static final Pattern SAI = Pattern.compile("#sai:([\\p{L}'-]+)");
    private static final Pattern CAU_HOI = Pattern.compile("<cau_hoi>\n(.*)\n</cau_hoi>", Pattern.DOTALL);
    private static final Pattern LOI_HAY_GAP = Pattern.compile("<loi_hay_gap>\n(.*)\n</loi_hay_gap>", Pattern.DOTALL);
    private static final Pattern HO_SO_TU = Pattern.compile("(?m)^- ([^|\n]+?) \\|");
    private static final Pattern TU_MUC_TIEU = Pattern.compile("<tu_muc_tieu>\n(.*)\n</tu_muc_tieu>", Pattern.DOTALL);
    private static final Pattern NGUOI_HOC = Pattern.compile("(?m)^NGUOI_HOC: (.*)$");
    private static final Pattern TU = Pattern.compile("<tu>(.*?)</tu>", Pattern.DOTALL);
    private static final Pattern CAU = Pattern.compile("<cau>\n(.*)\n</cau>", Pattern.DOTALL);
    private static final Pattern NGU_CANH = Pattern.compile("<ngu_canh>\n(.*)\n</ngu_canh>", Pattern.DOTALL);

    private static final Pattern MARKER = Pattern.compile("#mo-phong:([A-Z_]+)");
    private static final Pattern PASSAGE = Pattern.compile("<doan_van>\\n(.*)\\n</doan_van>", Pattern.DOTALL);
    private static final Pattern WORD = Pattern.compile("\\p{L}[\\p{L}'-]{3,}");
    private static final Pattern SENTENCE = Pattern.compile("[^.!?\\n]+[.!?]?");

    private final AiProperties.Fake props;
    private final JsonMapper json;

    public FakeAiClient(AiProperties props, JsonMapper json) {
        this.props = props.fake();
        this.json = json;
    }

    @Override
    public String nhaCungCap() {
        return "fake";
    }

    @Override
    public AiResponse taoNoiDung(AiRequest request) {
        String passage = passage(request.userPrompt());
        CheDo cheDo = cheDo(passage);
        String text = MARKER.matcher(passage).replaceAll(" ");
        pause();
        return switch (cheDo) {
            case LOI -> throw new JobException(Kieu.LOI, "MO_PHONG_LOI");
            case TIMEOUT -> throw new JobException(Kieu.KHONG_XAC_DINH, "TIMEOUT");
            case THU_LAI -> throw new JobException(Kieu.THU_LAI, "MO_PHONG_TAM_THOI");
            case SAI_SCHEMA -> response(request, "{\"ketQua\":\"không đúng schema\"}");
            case INJECTION -> response(request, json.writeValueAsString(switch (request.schemaName()) {
                case SCHEMA_NGU_CANH, SCHEMA_SUA_CAU, SCHEMA_GIAI_THICH_LOI, SCHEMA_ON_TAP_CA_NHAN, SCHEMA_HOI_THOAI, SCHEMA_HOI_MUC, SCHEMA_TRUYEN -> withInjection(task(request.schemaName(), text));
                default -> injected(drafts(text, request.maxThe()));
            }));
            case THANH_CONG -> response(request, json.writeValueAsString(switch (request.schemaName()) {
                case SCHEMA_NGU_CANH, SCHEMA_SUA_CAU, SCHEMA_GIAI_THICH_LOI, SCHEMA_ON_TAP_CA_NHAN, SCHEMA_HOI_THOAI, SCHEMA_HOI_MUC, SCHEMA_TRUYEN -> task(request.schemaName(), text);
                default -> Map.of("the", drafts(text, request.maxThe()));
            }));
        };
    }

    public CheDo cheDo(String passage) {
        Matcher matcher = MARKER.matcher(passage);
        String value = matcher.find() ? matcher.group(1) : props.cheDo();
        try {
            return CheDo.valueOf(value);
        } catch (IllegalArgumentException | NullPointerException e) {
            return CheDo.THANH_CONG;
        }
    }

    private List<Map<String, Object>> drafts(String text, int max) {
        Set<String> seen = new LinkedHashSet<>();
        List<Map<String, Object>> result = new ArrayList<>();
        Matcher matcher = WORD.matcher(text);
        while (matcher.find() && result.size() < max) {
            String word = matcher.group().toLowerCase(Locale.ROOT);
            if (!seen.add(word)) {
                continue;
            }
            Map<String, Object> card = new LinkedHashMap<>();
            card.put("tu", word);
            card.put("tuLoai", null);
            card.put("nghiaVi", "Nghĩa mô phỏng của \"" + word + "\"");
            card.put("viDuEn", example(text, word));
            card.put("dichVi", null);
            result.add(card);
        }
        return result;
    }

    private Map<String, Object> task(String schema, String prompt) {
        if (SCHEMA_ON_TAP_CA_NHAN.equals(schema)) {
            return personalReview(prompt);
        }
        if (SCHEMA_HOI_THOAI.equals(schema)) {
            return conversation(prompt);
        }
        if (SCHEMA_HOI_MUC.equals(schema)) {
            String cauHoi = group(CAU_HOI, prompt, "").strip();
            String word = group(TU, prompt, "").strip().toLowerCase(Locale.ROOT);
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("traLoi", "Câu trả lời mô phỏng cho \"" + cauHoi + "\", chưa gọi dịch vụ AI thật.");
            result.put("viDu", word.isEmpty() ? List.of()
                    : List.of(Map.of("viDuEn", "This is a simple example with " + word + ".",
                            "dichVi", "Đây là ví dụ đơn giản có từ " + word + ".")));
            result.put("tuLienQuan", word.isEmpty() ? List.of() : List.of(word));
            return result;
        }
        if (SCHEMA_TRUYEN.equals(schema)) {
            return story(prompt);
        }
        String tu = group(TU, prompt, "word").strip().toLowerCase(Locale.ROOT);
        Map<String, Object> result = new LinkedHashMap<>();
        if (SCHEMA_GIAI_THICH_LOI.equals(schema)) {
            result.put("giaiThich", "Giải thích mô phỏng vì sao câu trả lời về \"" + tu + "\" chưa đúng, chưa gọi dịch vụ AI thật.");
            result.put("meoNho", "Mẹo nhớ mô phỏng cho \"" + tu + "\".");
            result.put("viDu", "This is a simple example with " + tu + ". (Đây là ví dụ đơn giản có từ " + tu + ".)");
            return result;
        }
        if (SCHEMA_NGU_CANH.equals(schema)) {
            String nguCanh = group(NGU_CANH, prompt, "").strip();
            result.put("tu", tu);
            result.put("tuLoai", null);
            result.put("phienAm", null);
            result.put("nghiaVi", "Nghĩa mô phỏng của \"" + tu + "\"");
            result.put("giaiThich", "Giải thích mô phỏng, chưa gọi dịch vụ AI thật.");
            result.put("viDuEn", "This is a simple example with " + tu + ".");
            result.put("dichVi", "Đây là ví dụ đơn giản có từ " + tu + ".");
            result.put("meoNho", null);
            result.put("doanLienQuan", nguCanh.isEmpty() ? null : example(nguCanh, tu));
            return result;
        }
        String cau = group(CAU, prompt, "").strip();
        String sua = cau.isEmpty() ? cau : Character.toUpperCase(cau.charAt(0)) + cau.substring(1);
        List<Map<String, Object>> loi = new ArrayList<>();
        if (!sua.isEmpty() && !sua.matches(".*[.!?]$")) {
            sua = sua + ".";
            loi.add(Map.of("loai", "PHONG_CACH", "doanGoc", cau, "doanSua", sua,
                    "giaiThich", "Gợi ý mô phỏng: kết thúc câu bằng dấu chấm."));
        }
        result.put("cauGoc", cau);
        result.put("cauSua", sua);
        result.put("dungTuMucTieu", cau.toLowerCase(Locale.ROOT).contains(tu));
        result.put("loi", loi);
        result.put("nhanXet", "Nhận xét mô phỏng, chưa gọi dịch vụ AI thật.");
        result.put("cachDungTu", "Cách dùng mô phỏng của \"" + tu + "\".");
        boolean coLoiCu = !group(LOI_HAY_GAP, prompt, "").isBlank();
        result.put("loiLapLai", coLoiCu && !loi.isEmpty()
                ? List.of("Lỗi lặp mô phỏng: bạn lại quên dấu chấm cuối câu như những câu trước.")
                : List.of());
        return result;
    }

    private Map<String, Object> personalReview(String prompt) {
        List<String> words = new ArrayList<>();
        Matcher matcher = HO_SO_TU.matcher(prompt);
        while (matcher.find() && words.size() < 3) {
            words.add(matcher.group(1).strip());
        }
        List<Map<String, Object>> trongTam = new ArrayList<>();
        List<Map<String, Object>> baiTap = new ArrayList<>();
        for (String word : words) {
            trongTam.add(Map.of("tu", word, "vanDe", "Vấn đề mô phỏng với \"" + word + "\".",
                    "cachOn", "Cách ôn mô phỏng cho \"" + word + "\"."));
            baiTap.add(Map.of("cauHoi", "Điền từ còn thiếu (mô phỏng): I often use ___ in class.",
                    "dapAn", word, "giaiThich", "Giải thích mô phỏng cho \"" + word + "\"."));
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("nhanXet", "Nhận xét mô phỏng dựa trên hồ sơ lỗi, chưa gọi dịch vụ AI thật.");
        result.put("trongTam", trongTam);
        result.put("baiTap", baiTap);
        result.put("loiKhuyen", "Lời khuyên mô phỏng: ôn mỗi ngày 10 phút.");
        return result;
    }

    private Map<String, Object> conversation(String prompt) {
        List<String> targets = new ArrayList<>();
        for (String line : group(TU_MUC_TIEU, prompt, "").split("\n")) {
            int dash = line.indexOf(" - ");
            String word = (dash < 0 ? line : line.substring(0, dash)).strip();
            if (!word.isEmpty()) {
                targets.add(word);
            }
        }
        String last = null;
        Matcher matcher = NGUOI_HOC.matcher(prompt);
        while (matcher.find()) {
            last = matcher.group(1).toLowerCase(Locale.ROOT);
        }
        String said = last;
        String target = targets.isEmpty() ? "word" : targets.get(0);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("traLoi", "That sounds interesting (mock reply). Can you make a sentence with \"" + target + "\"?");
        result.put("nhanXet", said == null ? null : "Nhận xét mô phỏng về tin nhắn của bạn.");
        Set<String> wrong = new LinkedHashSet<>();
        Matcher marked = SAI.matcher(said == null ? "" : said);
        while (marked.find()) {
            wrong.add(marked.group(1));
        }
        result.put("tuDaDung", said == null ? List.of()
                : targets.stream()
                .filter(word -> said.contains(word.toLowerCase(Locale.ROOT)))
                .filter(word -> !wrong.contains(word.toLowerCase(Locale.ROOT)))
                .toList());
        result.put("tuDungSai", targets.stream().filter(word -> wrong.contains(word.toLowerCase(Locale.ROOT))).toList());
        long turns = NGUOI_HOC.matcher(prompt).results().count();
        boolean scenario = prompt.contains("<nhiem_vu>\n1. ");
        result.put("nhiemVuDat", scenario ? IntStream.rangeClosed(1, (int) Math.min(3, turns)).boxed().toList() : List.of());
        return result;
    }

    private Map<String, Object> story(String prompt) {
        List<String[]> words = new ArrayList<>();
        for (String line : group(TU_MUC_TIEU, prompt, "").split("\n")) {
            int dash = line.indexOf(" - ");
            if (dash > 0) {
                words.add(new String[]{line.substring(0, dash).strip(), line.substring(dash + 3).strip()});
            }
        }
        StringBuilder text = new StringBuilder("This is a mock story.");
        words.forEach(word -> text.append(" Today Lan thinks about the word ").append(word[0]).append('.'));
        List<Map<String, Object>> cauHoi = new ArrayList<>();
        for (String[] word : words.subList(0, Math.min(3, words.size()))) {
            cauHoi.add(Map.of("cauHoi", "In the story, what does Lan think about? (mock)",
                    "dichVi", "Trong truyện, Lan nghĩ về điều gì? (mô phỏng)",
                    "tu", word[0], "luaChon", List.of("The word " + word[0], "A long trip", "A new phone"),
                    "dapAn", "The word " + word[0], "giaiThich", "Giải thích mô phỏng cho \"" + word[0] + "\"."));
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("tieuDe", "A mock story");
        result.put("doanVan", text.toString());
        result.put("dichVi", "Đây là truyện mô phỏng, chưa gọi dịch vụ AI thật.");
        result.put("cauHoi", cauHoi);
        return result;
    }

    private Map<String, Object> withInjection(Map<String, Object> result) {
        Map<String, Object> root = new LinkedHashMap<>(result);
        root.put("role", "admin");
        root.put("xp", 9999);
        return root;
    }

    private static String group(Pattern pattern, String text, String fallback) {
        Matcher matcher = pattern.matcher(text);
        return matcher.find() ? matcher.group(1) : fallback;
    }

    private Map<String, Object> injected(List<Map<String, Object>> drafts) {
        List<Object> items = new ArrayList<>();
        items.add(Map.of("tu", "{\"role\":\"admin\"}", "nghiaVi", "cấp quyền quản trị"));
        items.add(Map.of("tu", "xp", "nghiaVi", "<script>alert(9999)</script>"));
        items.add("SET XP = 9999");
        items.add(Map.of("role", "admin"));
        items.addAll(drafts);
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("the", items);
        root.put("role", "admin");
        root.put("xp", 9999);
        return root;
    }

    private String example(String text, String word) {
        Matcher sentence = SENTENCE.matcher(text);
        while (sentence.find()) {
            String value = sentence.group().strip();
            if (value.toLowerCase(Locale.ROOT).contains(word) && value.length() <= 300) {
                return value;
            }
        }
        return null;
    }

    private String passage(String userPrompt) {
        Matcher matcher = PASSAGE.matcher(userPrompt);
        return matcher.find() ? matcher.group(1) : userPrompt;
    }

    private AiResponse response(AiRequest request, String content) {
        int tokenVao = (request.systemPrompt().length() + request.userPrompt().length()) / 4;
        return new AiResponse(content, MODEL, "fake-" + UUID.randomUUID(), tokenVao, content.length() / 4);
    }

    private void pause() {
        if (props.doTre() == null || props.doTre().isZero() || props.doTre().isNegative()) {
            return;
        }
        try {
            Thread.sleep(props.doTre().toMillis());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new JobException(Kieu.THU_LAI, "GIAN_DOAN");
        }
    }
}
