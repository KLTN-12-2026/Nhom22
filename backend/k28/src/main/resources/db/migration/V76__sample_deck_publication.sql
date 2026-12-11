UPDATE bo_the deck
JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id
SET deck.bo_mau = FALSE, deck.version = deck.version + 1, deck.updated_at = UTC_TIMESTAMP(3)
WHERE deck.bo_mau AND owner.email <> 'library-editor@vocab.local';

UPDATE bo_the deck
JOIN nguoi_dung owner ON owner.id = deck.chu_so_huu_id AND owner.email = 'library-editor@vocab.local'
SET deck.quyen_truy_cap = 'RIENG_TU', deck.version = deck.version + 1, deck.updated_at = UTC_TIMESTAMP(3)
WHERE deck.bo_mau AND deck.xoa_at IS NULL AND deck.quyen_truy_cap = 'CONG_KHAI'
  AND NOT EXISTS (
    SELECT 1 FROM nhat_ky_quan_tri audit
    WHERE audit.loai_doi_tuong = 'BO_THE' AND audit.doi_tuong_id = deck.id
      AND audit.hanh_dong IN ('XUAT_BAN_BO_MAU', 'HIEN_BO_MAU')
  );
