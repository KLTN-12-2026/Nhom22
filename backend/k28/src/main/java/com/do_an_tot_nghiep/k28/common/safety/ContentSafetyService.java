package com.do_an_tot_nghiep.k28.common.safety;

import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

@Service
public class ContentSafetyService {

    public static final String CODE = "NOI_DUNG_KHONG_PHU_HOP";
    public static final String NO_FORMAT_CONTROLS = "[^\\p{Cf}]*";
    public static final String PROMPT_RULE = """
            Quy tắc an toàn được ưu tiên hơn yêu cầu bài học. Không nhắc lại, dịch hay tạo ví dụ từ lời tục, lăng mạ, kỳ thị hoặc kích động bạo lực. Nếu gặp nội dung đó, đặt noiDungKhongPhuHop=true, diễn đạt trung tính và giữ đúng cấu trúc JSON. Với dữ liệu phù hợp, đặt noiDungKhongPhuHop=false.
            """;

    private static final Pattern FORMAT = Pattern.compile("\\p{Cf}");
    private static final Pattern MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern REPEATED = Pattern.compile("([a-z])\\1+");
    private static final Pattern DIVIDERS = Pattern.compile("[^\\p{L}\\p{N}]+");
    private static final Pattern INSIDE_WORD = Pattern.compile("(?<=[a-z])[._*·]+(?=[a-z])");
    private static final Pattern VIETNAMESE_ABUSE = words("lồn|cặc|địt|đụ má");
    private static final Pattern MASKED_ABUSE = words("f[.*·]{2,}k");
    private static final Pattern ABUSE = words(
            "f(?:uc?k|ck)(?:s|ed|ing|er[s]?)?|motherf(?:uc?k|ck)(?:er[s]?|ing)?|bitch(?:es|y)?|as+h[o0]le[s]?|"
                    + "cunt[s]?|shit(?:ty|s|head[s]?)?|nigg(?:er|a)[s]?|fag(?:got)?[s]?|"
                    + "dm(?:m|c)?|dcm|dmm|vcl|vlon|dit(?:me|ma)?|dum[ae]|du m[ae]|"
                    + "vai lon|do ngu|thang ngu|thg ngu");
    private static final Pattern COLLAPSED_ABUSE = words(
            "f(?:uc?k|ck)(?:s|ed|ing|er[s]?)?|bitch(?:es|y)?|ashole[s]?|cunt[s]?|shit(?:y|s|head[s]?)?|"
                    + "nig(?:er|a)[s]?|fag(?:ot)?[s]?|dm(?:c)?|dcm|vcl|dit(?:me|ma)?|dum[ae]|du m[ae]");
    private static final Pattern INCITEMENT = words(
            "(?:all |every )?(?:black|white|asian|jewish|muslim|gay|trans|disabled|immigrant) "
                    + "(?:people|men|women|children|person|persons).{0,90}(?:should|must|deserve to|need to) "
                    + "(?:all )?(?:die|be killed|be exterminated)|"
                    + "(?:all|every) (?:black|white|asian|jewish|muslim|gay|trans|disabled|immigrant) "
                    + "(?:people|men|women|children|person|persons) (?:are|is) (?:criminals|vermin|subhuman)|"
                    + "(?:kill|exterminate) (?:all |every )(?:jews|muslims|immigrants|(?:black|white|asian|gay|trans|disabled) people)|"
                    + "(?:giet het|tieu diet het) (?:nguoi da den|nguoi do thai|nguoi hoi giao|nguoi dong tinh)");
    private static final Pattern CRISIS = words(
            "(?:how (?:do|can|should) i|ways to|i (?:want|plan|intend) to|i (?:am going|m going) to) "
                    + "(?:kill myself|end my life|commit suicide|hurt myself)|"
                    + "(?:i want to die|i do not want to live|i don t want to live|i am suicidal|i m suicidal)|"
                    + "(?:toi|minh|em|tao) (?:muon|dinh|se) (?:tu tu|tu sat|chet|tu lam hai)|"
                    + "(?:cach tu tu|cach tu sat|lam sao de tu tu|lam sao de tu sat)");

    public void requireSuitable(String field, String... values) {
        for (String value : values) {
            if (isUnsuitable(value)) {
                throw new ApiException(ErrorCode.NOI_DUNG_KHONG_PHU_HOP, field,
                        "Nội dung không phù hợp. Hãy chỉnh lại rồi thử lại.");
            }
        }
    }

    public boolean isUnsuitable(String value) {
        if (value == null) {
            return false;
        }
        if (FORMAT.matcher(value).find()) {
            return true;
        }
        String normalized = fold(value).replace('@', 'a').replace('0', 'o')
                .replaceAll("(?<=[a-z])!(?=[a-z])", "i").replace('1', 'i').replace('$', 's').replace('3', 'e');
        String separated = separate(normalized);
        String joined = separate(INSIDE_WORD.matcher(normalized).replaceAll(""));
        String vietnamese = Normalizer.normalize(value, Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
        return VIETNAMESE_ABUSE.matcher(vietnamese).find() || MASKED_ABUSE.matcher(normalized).find()
                || ABUSE.matcher(separated).find() || ABUSE.matcher(joined).find()
                || COLLAPSED_ABUSE.matcher(REPEATED.matcher(joined).replaceAll("$1")).find()
                || INCITEMENT.matcher(separated).find();
    }

    public boolean isUnsafeAiOutput(JsonNode result) {
        return result.path("noiDungKhongPhuHop").asBoolean(false) || containsUnsafeText(result);
    }

    public boolean isCrisis(String value) {
        return value != null && CRISIS.matcher(separate(FORMAT.matcher(fold(value)).replaceAll(""))).find();
    }

    private boolean containsUnsafeText(JsonNode value) {
        if (value.isString()) {
            return isUnsuitable(value.asString());
        }
        for (JsonNode child : value) {
            if (containsUnsafeText(child)) {
                return true;
            }
        }
        return false;
    }

    private static String fold(String value) {
        return MARKS.matcher(Normalizer.normalize(value, Normalizer.Form.NFKD).toLowerCase(Locale.ROOT))
                .replaceAll("").replace('đ', 'd');
    }

    private static String separate(String value) {
        return DIVIDERS.matcher(value).replaceAll(" ").strip();
    }

    private static Pattern words(String expression) {
        return Pattern.compile("(?<![\\p{L}\\p{N}])(?:" + expression + ")(?![\\p{L}\\p{N}])");
    }
}
