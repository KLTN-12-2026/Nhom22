package com.do_an_tot_nghiep.k28.content.service;

import com.do_an_tot_nghiep.k28.account.service.AccountService;
import com.do_an_tot_nghiep.k28.common.exception.ApiException;
import com.do_an_tot_nghiep.k28.common.exception.ErrorCode;
import com.do_an_tot_nghiep.k28.common.web.PageResponse;
import com.do_an_tot_nghiep.k28.content.dto.BanSaoResponse;
import com.do_an_tot_nghiep.k28.content.dto.CreateDeckRequest;
import com.do_an_tot_nghiep.k28.content.dto.DeckPublishStatusResponse;
import com.do_an_tot_nghiep.k28.content.dto.DeckResponse;
import com.do_an_tot_nghiep.k28.content.dto.UpdateDeckRequest;
import com.do_an_tot_nghiep.k28.content.entity.BoThe;
import com.do_an_tot_nghiep.k28.content.entity.enums.QuyenTruyCap;
import com.do_an_tot_nghiep.k28.content.entity.enums.TrangThaiKiemDuyet;
import com.do_an_tot_nghiep.k28.content.entity.enums.TrangThaiYeuCauCongKhai;
import com.do_an_tot_nghiep.k28.content.mapper.DeckMapper;
import com.do_an_tot_nghiep.k28.content.repository.BoTheRepository;
import com.do_an_tot_nghiep.k28.content.repository.ChuDeRepository;
import com.do_an_tot_nghiep.k28.content.repository.DeckFavoriteRepository;
import com.do_an_tot_nghiep.k28.content.repository.TheTuVungRepository;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DeckService {

    private final AccountService accounts;
    private final BoTheRepository decks;
    private final ChuDeRepository topics;
    private final DeckFavoriteRepository favorites;
    private final TheTuVungRepository cards;
    private final DeckMapper mapper;
    private final CopyInfoService copyInfo;
    private final Clock clock;
    private final PublicDeckSafety publicSafety;

    public PageResponse<DeckResponse> list(Long userId, boolean yeuThich, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ApiException(
                    ErrorCode.VALIDATION_FAILED,
                    "page phải không âm, size từ 1 đến 100"
            );
        }

        Page<BoThe> result = yeuThich
                ? decks.findFavorites(userId, PageRequest.of(page, size))
                : decks.findByChuSoHuuIdAndXoaAtIsNullOrderByCreatedAtDescIdDesc(
                        userId, PageRequest.of(page, size)
                );
        List<Long> deckIds = result.getContent().stream().map(BoThe::getId).toList();
        Set<Long> favoriteIds = yeuThich
                ? Set.copyOf(deckIds)
                : favorites.findFavoriteDeckIds(userId, deckIds);
        Map<Long, Long> cardCounts = cardCounts(deckIds);
        Map<Long, BanSaoResponse> origins = copyInfo.origins(result.getContent());
        Map<Long, DeckPublishStatusResponse> statuses = copyInfo.statuses(result.getContent());

        return PageResponse.of(result.map(deck -> mapper.toResponse(
                deck,
                favoriteIds.contains(deck.getId()),
                Math.toIntExact(cardCounts.getOrDefault(deck.getId(), 0L)),
                origins.get(deck.getId()),
                statuses.get(deck.getId())
        )));
    }

    public DeckResponse get(Long userId, Long id) {
        return response(userId, ownedDeck(userId, id));
    }

    private void requireDirectPublish(Long userId) {
        if (!accounts.adminIds(List.of(userId)).contains(userId)) {
            throw needsApproval("Bộ thẻ cần quản trị viên duyệt trước khi công khai, hãy lưu riêng tư rồi gửi yêu cầu");
        }
    }

    private static ApiException needsApproval(String message) {
        return new ApiException(ErrorCode.BUSINESS_RULE, message, Map.of("lyDo", "CAN_DUYET_CONG_KHAI"));
    }

    @Transactional
    public DeckResponse create(Long userId, CreateDeckRequest request) {
        if (request.quyenTruyCap() == QuyenTruyCap.CONG_KHAI) {
            requireDirectPublish(userId);
        }
        BoThe deck = BoThe.create(
                userId,
                validatedTopicId(request.chuDeId()),
                request.ten(),
                nullableDescription(request.moTa()),
                request.trinhDo(),
                request.quyenTruyCap()
        );
        if (deck.getQuyenTruyCap() == QuyenTruyCap.CONG_KHAI) {
            publicSafety.requireDetails(deck);
        }
        deck.updateGoal(request.mucTieu());
        return mapper.toResponse(decks.saveAndFlush(deck), false, 0);
    }

    @Transactional
    public DeckResponse update(
            Long userId,
            Long id,
            UpdateDeckRequest request
    ) {
        BoThe deck = request.quyenTruyCap() == QuyenTruyCap.CONG_KHAI
                ? decks.findOwnedForUpdate(id, userId).orElseThrow(this::notFound)
                : ownedDeck(userId, id);
        checkVersion(deck, request.version());
        boolean publishing = request.quyenTruyCap() == QuyenTruyCap.CONG_KHAI
                && deck.getQuyenTruyCap() != QuyenTruyCap.CONG_KHAI;
        if (publishing) {
            if (deck.getBoNguonId() != null) {
                throw needsApproval("Bản sao chỉ được công khai khi tác giả bộ gốc duyệt, hãy gửi yêu cầu công khai");
            }
            requireDirectPublish(userId);
            DeckPublishStatusResponse publishStatus = copyInfo.statuses(List.of(deck)).get(id);
            if (publishStatus != null && publishStatus.trangThai() == TrangThaiYeuCauCongKhai.CHO_DUYET) {
                throw new ApiException(ErrorCode.CONFLICT, "Bộ này đang có yêu cầu chờ duyệt");
            }
        }

        Long topicId = deck.getChuDeId();
        if (request.boChuDe()) {
            topicId = null;
        } else if (request.chuDeId() != null) {
            topicId = validatedTopicId(request.chuDeId());
        }

        deck.updateDetails(
                topicId,
                request.ten() == null ? deck.getTen() : request.ten(),
                request.moTa() == null
                        ? deck.getMoTa()
                        : nullableDescription(request.moTa()),
                request.trinhDo() == null
                        ? deck.getTrinhDo()
                        : request.trinhDo(),
                request.quyenTruyCap() == null
                        ? deck.getQuyenTruyCap()
                        : request.quyenTruyCap()
        );

        if (publishing) {
            publicSafety.requireDeck(deck);
        } else if (deck.getQuyenTruyCap() == QuyenTruyCap.CONG_KHAI) {
            publicSafety.requireDetails(deck);
        }

        if (request.boMucTieu()) {
            deck.updateGoal(null);
        } else if (request.mucTieu() != null) {
            deck.updateGoal(request.mucTieu());
        }

        decks.flush();
        return response(userId, deck);
    }

    @Transactional
    public void delete(Long userId, Long id, Long version) {
        BoThe deck = ownedDeck(userId, id);
        checkVersion(deck, version);
        deck.markDeleted(clock.instant());
        decks.flush();
    }

    @Transactional
    public void favorite(Long userId, Long id) {
        requireFavoritable(userId, id);
        favorites.add(userId, id, clock.instant());
    }

    private void requireFavoritable(Long userId, Long id) {
        BoThe deck = decks.findByIdAndXoaAtIsNull(id)
                .orElseThrow(this::notFound);

        boolean owner = Objects.equals(deck.getChuSoHuuId(), userId);
        boolean publiclyVisible =
                deck.getQuyenTruyCap() == QuyenTruyCap.CONG_KHAI
                        && deck.getTrangThaiKiemDuyet()
                        == TrangThaiKiemDuyet.BINH_THUONG;

        if (!owner && !publiclyVisible) {
            throw notFound();
        }
    }

    @Transactional
    public void unfavorite(Long userId, Long id) {
        if (favorites.remove(userId, id) == 0) {
            requireFavoritable(userId, id);
        }
    }

    public Map<Long, Long> countByOwners(List<Long> ownerIds) {
        if (ownerIds.isEmpty()) {
            return Map.of();
        }
        return decks.countByOwners(ownerIds).stream()
                .collect(Collectors.toMap(
                        BoTheRepository.DeckCount::getId,
                        BoTheRepository.DeckCount::getSoLuong
                ));
    }

    private BoThe ownedDeck(Long userId, Long id) {
        return decks.findByIdAndChuSoHuuIdAndXoaAtIsNull(id, userId)
                .orElseThrow(this::notFound);
    }

    private DeckResponse response(Long userId, BoThe deck) {
        return mapper.toResponse(
                deck,
                favorites.exists(userId, deck.getId()),
                Math.toIntExact(cardCounts(List.of(deck.getId())).getOrDefault(deck.getId(), 0L)),
                copyInfo.origins(List.of(deck)).get(deck.getId()),
                copyInfo.statuses(List.of(deck)).get(deck.getId())
        );
    }

    private Map<Long, Long> cardCounts(List<Long> deckIds) {
        if (deckIds.isEmpty()) {
            return Map.of();
        }
        return cards.countActiveByDeckId(deckIds).stream()
                .collect(Collectors.toMap(
                        TheTuVungRepository.DeckCardCount::getBoTheId,
                        TheTuVungRepository.DeckCardCount::getSoThe
                ));
    }

    private Long validatedTopicId(String value) {
        if (value == null) {
            return null;
        }
        Long id = Long.valueOf(value);
        if (!topics.existsById(id)) {
            throw new ApiException(
                    ErrorCode.BUSINESS_RULE,
                    "chuDeId",
                    "Chủ đề không còn tồn tại, vui lòng chọn lại"
            );
        }
        return id;
    }

    private void checkVersion(BoThe deck, Long version) {
        if (version == null || !Objects.equals(deck.getVersion(), version)) {
            throw new ApiException(
                    ErrorCode.VERSION_CONFLICT,
                    "Bộ thẻ đã thay đổi, vui lòng tải lại"
            );
        }
    }

    private String nullableDescription(String value) {
        return value == null || value.isBlank() ? null : value;
    }

    private ApiException notFound() {
        return new ApiException(
                ErrorCode.NOT_FOUND, "Không tìm thấy bộ thẻ"
        );
    }
}
