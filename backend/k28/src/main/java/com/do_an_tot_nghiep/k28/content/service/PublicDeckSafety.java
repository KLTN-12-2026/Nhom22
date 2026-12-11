package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.common.safety.ContentSafetyService;
import com.do_an_tot_nghiep.k28.content.entity.BoThe;
import com.do_an_tot_nghiep.k28.content.entity.TheTuVung;
import com.do_an_tot_nghiep.k28.content.repository.TheTuVungRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
class PublicDeckSafety {

    private final ContentSafetyService safety;
    private final TheTuVungRepository cards;

    void requireDeck(BoThe deck) {
        requireDetails(deck);
        var pageable = PageRequest.of(0, 100);
        while (true) {
            var batch = cards.findByBoTheIdAndXoaAtIsNullOrderByIdAsc(deck.getId(), pageable);
            batch.stream().filter(card -> !card.isAnKiemDuyet()).forEach(this::requireCard);
            if (!batch.hasNext()) {
                return;
            }
            pageable = pageable.next();
        }
    }

    void requireDetails(BoThe deck) {
        safety.requireSuitable("ten", deck.getTen());
        safety.requireSuitable("moTa", deck.getMoTa());
    }

    void requireCard(TheTuVung card) {
        safety.requireSuitable("the", card.getTu(), card.getNghiaVi(), card.getViDuEn(), card.getDichVi(),
                card.getTuLoai(), card.getPhienAm(), card.getNguon());
        card.getViDuThem().forEach(example -> safety.requireSuitable("the", example.viDuEn(), example.dichVi()));
    }
}
