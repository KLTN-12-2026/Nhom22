INSERT INTO nhan (ten)
SELECT catalog.ten
FROM JSON_TABLE('["Giao tiếp", "TOEIC", "Đời sống thực tế", "Tần suất rất cao", "Tần suất cao", "Tần suất trung bình", "Từ chuyên dùng TOEIC", "Từ nâng cao", "Từ học thuật", "Cụm động từ", "Cụm từ", "Thành ngữ", "Câu giao tiếp"]',
    '$[*]' COLUMNS (ten VARCHAR(50) PATH '$')) catalog
WHERE NOT EXISTS (SELECT 1 FROM nhan existing WHERE existing.ten = catalog.ten);

INSERT INTO nhan (ten)
SELECT topic.ten
FROM chu_de topic
WHERE CHAR_LENGTH(topic.ten) <= 50
  AND NOT EXISTS (SELECT 1 FROM nhan existing WHERE existing.ten = topic.ten);

DELETE link
FROM the_nhan link
JOIN nhan tag ON tag.id = link.nhan_id
JOIN the_tu_vung card ON card.id = link.the_id
JOIN bo_the deck ON deck.id = card.bo_the_id AND deck.bo_mau = TRUE
WHERE tag.ten IN ('Tần suất rất cao', 'Tần suất cao', 'Tần suất trung bình', 'Từ chuyên dùng TOEIC', 'Từ nâng cao', 'Từ học thuật')
  AND tag.ten <> CASE card.do_kho
      WHEN 1 THEN 'Tần suất rất cao'
      WHEN 2 THEN 'Tần suất cao'
      WHEN 3 THEN 'Tần suất trung bình'
      WHEN 4 THEN IF(deck.muc_tieu = 'TOEIC', 'Từ chuyên dùng TOEIC', 'Từ nâng cao')
      ELSE 'Từ học thuật'
  END;

INSERT INTO the_nhan (the_id, nhan_id)
WITH library_card AS (
    SELECT card.id, card.do_kho, LOWER(TRIM(card.tu_loai)) AS tu_loai, deck.muc_tieu, deck.chu_de_id
    FROM the_tu_vung card
    JOIN bo_the deck ON deck.id = card.bo_the_id AND deck.bo_mau = TRUE AND deck.xoa_at IS NULL
    WHERE card.xoa_at IS NULL
),
expected AS (
    SELECT library_card.id AS the_id, topic.ten AS ten
    FROM library_card
    JOIN chu_de topic ON topic.id = library_card.chu_de_id
    UNION
    SELECT id, CASE muc_tieu WHEN 'GIAO_TIEP' THEN 'Giao tiếp' ELSE 'TOEIC' END
    FROM library_card
    WHERE muc_tieu IS NOT NULL
    UNION
    SELECT id, CASE do_kho
        WHEN 1 THEN 'Tần suất rất cao'
        WHEN 2 THEN 'Tần suất cao'
        WHEN 3 THEN 'Tần suất trung bình'
        WHEN 4 THEN IF(muc_tieu = 'TOEIC', 'Từ chuyên dùng TOEIC', 'Từ nâng cao')
        ELSE 'Từ học thuật'
    END
    FROM library_card
    UNION
    SELECT id, CASE tu_loai
        WHEN 'phrasal verb' THEN 'Cụm động từ'
        WHEN 'idiom' THEN 'Thành ngữ'
        ELSE 'Cụm từ'
    END
    FROM library_card
    WHERE tu_loai IN ('phrasal verb', 'phrase', 'collocation', 'idiom')
    UNION
    SELECT id, 'Câu giao tiếp'
    FROM library_card
    WHERE tu_loai = 'sentence' AND muc_tieu = 'GIAO_TIEP'
)
SELECT expected.the_id, tag.id
FROM expected
JOIN nhan tag ON tag.ten = expected.ten
WHERE NOT EXISTS (
    SELECT 1 FROM the_nhan existing
    WHERE existing.the_id = expected.the_id AND existing.nhan_id = tag.id
);
