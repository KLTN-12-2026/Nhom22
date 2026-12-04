package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.content.dto.CopyDiffResponse;
import com.do_an_tot_nghiep.k28.content.dto.CopyDiffResponse.CardChange;
import com.do_an_tot_nghiep.k28.content.dto.CopyDiffResponse.FieldChange;
import com.do_an_tot_nghiep.k28.content.entity.BoThe;
import com.do_an_tot_nghiep.k28.content.entity.ChuDe;
import com.do_an_tot_nghiep.k28.content.entity.TheTuVung;
import com.do_an_tot_nghiep.k28.content.repository.ChuDeRepository;
import com.do_an_tot_nghiep.k28.content.repository.TheTuVungRepository;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
public class CopyDiffService {

    public record DeckView(String ten, String moTa, Long chuDeId, String trinhDo, String mucTieu) {
    }

    public record CardView(Long id, Map<String, String> truong) {

        String tu() {
            return truong.get("tu");
        }

        String nghiaVi() {
            return truong.get("nghiaVi");
        }
    }

    public record Snapshot(DeckView boThe, List<CardView> the) {
    }

    private static final List<Map.Entry<String, Function<TheTuVung, Object>>> CARD_FIELDS = List.of(
            Map.entry("tu", TheTuVung::getTu),
            Map.entry("tuLoai", TheTuVung::getTuLoai),
            Map.entry("phienAm", TheTuVung::getPhienAm),
            Map.entry("nghiaVi", TheTuVung::getNghiaVi),
            Map.entry("viDuEn", TheTuVung::getViDuEn),
            Map.entry("dichVi", TheTuVung::getDichVi),
            Map.entry("viDuThem", CopyDiffService::examples),
            Map.entry("doKho", TheTuVung::getDoKho),
            Map.entry("nguon", TheTuVung::getNguon)
    );

    private final TheTuVungRepository cards;
    private final ChuDeRepository topics;
    private final JsonMapper json;

    @Transactional(readOnly = true)
    public CopyDiffResponse diff(BoThe copy, BoThe source) {
        return diff(snapshot(copy), snapshot(source));
    }

    @Transactional(readOnly = true)
    public String snapshotJson(BoThe deck) {
        return json.writeValueAsString(snapshot(deck));
    }

    @Transactional(readOnly = true)
    public CopyDiffResponse diffSinceSnapshot(BoThe deck, String snapshotJson) {
        return diff(snapshot(deck), json.readValue(snapshotJson, Snapshot.class));
    }

    private Snapshot snapshot(BoThe deck) {
        DeckView view = new DeckView(deck.getTen(), deck.getMoTa(), deck.getChuDeId(),
                name(deck.getTrinhDo()), name(deck.getMucTieu()));
        return new Snapshot(view, cards.findAllForCopy(deck.getId()).stream().map(CopyDiffService::view).toList());
    }

    private static CardView view(TheTuVung card) {
        Map<String, String> fields = new LinkedHashMap<>();
        CARD_FIELDS.forEach(field -> fields.put(field.getKey(), text(field.getValue().apply(card))));
        return new CardView(card.getId(), fields);
    }

    private CopyDiffResponse diff(Snapshot copy, Snapshot source) {
        List<FieldChange> deckChanges = deckChanges(copy.boThe(), source.boThe());
        List<CardView> sourceCards = source.the();
        List<CardView> copyCards = copy.the();

        Map<String, Deque<CardView>> byWord = new LinkedHashMap<>();
        copyCards.forEach(card -> byWord.computeIfAbsent(key(card.tu()), ignored -> new ArrayDeque<>()).add(card));

        List<CardChange> changed = new ArrayList<>();
        List<CardView> removed = new ArrayList<>();
        for (CardView original : sourceCards) {
            Deque<CardView> candidates = byWord.get(key(original.tu()));
            CardView match = candidates == null ? null : candidates.pollFirst();
            if (match == null) {
                removed.add(original);
                continue;
            }
            List<FieldChange> fields = cardChanges(match, original);
            if (!fields.isEmpty()) {
                changed.add(new CardChange("SUA", match.id().toString(), match.tu(), original.tu(), fields));
            }
        }
        List<CardView> added = new ArrayList<>();
        byWord.values().forEach(added::addAll);

        Iterator<CardView> removedIterator = removed.iterator();
        while (removedIterator.hasNext()) {
            CardView original = removedIterator.next();
            CardView renamed = added.stream()
                    .filter(card -> key(card.nghiaVi()).equals(key(original.nghiaVi())))
                    .findFirst()
                    .orElse(null);
            if (renamed != null) {
                added.remove(renamed);
                removedIterator.remove();
                changed.add(new CardChange("SUA", renamed.id().toString(), renamed.tu(), original.tu(),
                        cardChanges(renamed, original)));
            }
        }

        List<CardChange> cardChanges = new ArrayList<>();
        added.forEach(card -> cardChanges.add(new CardChange("THEM", card.id().toString(), card.tu(), null,
                List.of())));
        changed.forEach(cardChanges::add);
        removed.forEach(card -> cardChanges.add(new CardChange("XOA", card.id().toString(), card.tu(),
                card.tu(), List.of())));

        boolean any = !deckChanges.isEmpty() || !cardChanges.isEmpty();
        return new CopyDiffResponse(any, sourceCards.size(), copyCards.size(), added.size(), removed.size(),
                changed.size(), deckChanges, cardChanges);
    }

    private List<FieldChange> deckChanges(DeckView copy, DeckView source) {
        List<FieldChange> changes = new ArrayList<>();
        add(changes, "ten", source.ten(), copy.ten());
        add(changes, "moTa", source.moTa(), copy.moTa());
        if (!Objects.equals(source.chuDeId(), copy.chuDeId())) {
            changes.add(new FieldChange("chuDe", topicName(source.chuDeId()), topicName(copy.chuDeId())));
        }
        add(changes, "trinhDo", source.trinhDo(), copy.trinhDo());
        add(changes, "mucTieu", source.mucTieu(), copy.mucTieu());
        return changes;
    }

    private List<FieldChange> cardChanges(CardView copy, CardView source) {
        List<FieldChange> changes = new ArrayList<>();
        CARD_FIELDS.forEach(field -> add(changes, field.getKey(),
                source.truong().get(field.getKey()), copy.truong().get(field.getKey())));
        return changes;
    }

    private void add(List<FieldChange> changes, String field, String before, String after) {
        if (!Objects.equals(clean(before), clean(after))) {
            changes.add(new FieldChange(field, clean(before), clean(after)));
        }
    }

    private String topicName(Long id) {
        return id == null ? null : topics.findById(id).map(ChuDe::getTen).orElse(null);
    }

    private static String examples(TheTuVung card) {
        return card.getViDuThem().stream()
                .map(item -> item.dichVi() == null ? item.viDuEn() : item.viDuEn() + " (" + item.dichVi() + ")")
                .collect(Collectors.joining("\n"));
    }

    private static String name(Enum<?> value) {
        return value == null ? null : value.name();
    }

    private static String text(Object value) {
        return value == null ? null : value.toString();
    }

    private static String clean(String value) {
        if (value == null) {
            return null;
        }
        String stripped = value.strip();
        return stripped.isEmpty() ? null : stripped;
    }

    private static String key(String value) {
        String cleaned = clean(value);
        return cleaned == null ? "" : cleaned.replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}
