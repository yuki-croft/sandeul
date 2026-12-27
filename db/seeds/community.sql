-- 게시판
INSERT INTO boards (id, key, kind, name, description, sort_order) VALUES (1, 'recipes', 'recipe', '레시피', '나만의 칵테일 레시피를 나눠요.', 1), (2, 'questions', 'general', '질문', '칵테일과 재료에 대해 물어보세요.', 2);

-- 회원
INSERT INTO users (id, email, password_hash, nickname, role, terms_agreed_at, terms_version, created_at) VALUES
  (1, 'master@sandeul.test', 'scrypt$sandeul-1$a12ffb78735fe77965fc703a704558c2f356667c7aa5b4b69525cfe3c5349a61', '산들마스터', 'master', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1440 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1440 hours')),
  (2, 'admin@sandeul.test', 'scrypt$sandeul-2$9977a79d0955cfa30e7cadf439dab875c2a06f2a982dd07caa1c9c716340d20d', '운영지기', 'admin', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1200 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1200 hours')),
  (3, 'me@sandeul.test', 'scrypt$sandeul-3$6054a8cbbd7fa5fc3ca2c7618e6b4ad65c84a2950451375da88d423b8b992d0b', '오늘의한잔', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1080 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1080 hours')),
  (4, 'member01@sandeul.test', 'scrypt$sandeul-4$742eecf90024aff37cbab34145292e9d8eede2425f07a4b7bb4c56cc4dff5a9e', '라임러버', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-960 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-960 hours')),
  (5, 'member02@sandeul.test', 'scrypt$sandeul-5$fe5c370fbd0ffb397e349c2792588634475a6f116b00bc0ce7c3eaa598df7240', '진토닉매니아', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-912 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-912 hours')),
  (6, 'member03@sandeul.test', 'scrypt$sandeul-6$605b524828cfd08f3cfef4ba23e91a831024df3cef6c950b9f73cdd110e48db9', '홈바초보', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-864 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-864 hours')),
  (7, 'member04@sandeul.test', 'scrypt$sandeul-7$157b4bad74e29a2abfb71157ddc9aad0ee2a0f3b726623d22509dc52f3af50f9', '모히토요정', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-816 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-816 hours')),
  (8, 'member05@sandeul.test', 'scrypt$sandeul-8$10f7de1e11a1c20c843c45f6021b1934968821ec2bf04cfd970b258740e75af2', '위스키한잔', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-768 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-768 hours')),
  (9, 'member06@sandeul.test', 'scrypt$sandeul-9$017332ff83720f2b15d87e5910b2e7e7c0070924a05f0b07783418face18ed37', '논알콜파', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-720 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-720 hours')),
  (10, 'member07@sandeul.test', 'scrypt$sandeul-10$dde1659039f33705c65a2d47beaebe9b736b013c1e51e4dd2a17a7e1e48ac7c6', '바텐더지망생', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-672 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-672 hours')),
  (11, 'member08@sandeul.test', 'scrypt$sandeul-11$e902916699eb6cac839d191f185c4c62d653455bfd40330231024c485f98e274', '주말칵테일', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-624 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-624 hours')),
  (12, 'member09@sandeul.test', 'scrypt$sandeul-12$25994dc95766065d1d7fac56e5d7b1bbfdca90a0da3e4095274be205f794aeba', '시트러스', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-576 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-576 hours')),
  (13, 'member10@sandeul.test', 'scrypt$sandeul-13$723830a875e3b999e5f34f9fe5bad725fa576066e9fe1c1b4220fd997cfd9a39', '네그로니단', 'member', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-528 hours'), '2026-12-04', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-528 hours'));

-- 글 (레시피 22 · 질문 28)
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (1, 1, 4, '진저 하이볼, 생강 좋아하면 강추', '진저에일로 만드는 하이볼인데 레몬즙 조금 넣으면 훨씬 깔끔해요. 고기 먹을 때 최고.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-712 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-712 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (1, '진저 하이볼', 2, 9, 0, '얼음 채운 잔에 위스키를 붓는다
진저에일로 채운다
레몬즙을 살짝 더하고 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 1, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'whiskey', 45, 'ml'), (1, 'ginger-ale', 120, 'ml'), (2, 'lemon-juice', 5, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (2, 1, 12, '데킬라 선라이즈, 층 예쁘게 내기', '그레나딘을 마지막에 숟가락 등으로 천천히 흘려 넣으면 노을처럼 층이 생겨요. 사진 찍기 좋아요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-706 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-706 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (2, '선셋 데킬라', 2, 13, 0, '얼음 채운 잔에 데킬라와 오렌지 주스를 붓는다
저어서 섞는다
그레나딘을 잔 가장자리로 천천히 흘려 넣는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 2, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'tequila', 45, 'ml'), (1, 'orange-juice', 120, 'ml'), (2, 'grenadine', 15, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (3, 1, 7, '다크 럼 앤 진저, 겨울에 잘 어울려요', '다크 럼의 카라멜 향이 진저에일이랑 정말 잘 맞아요. 라임 꼭 넣으세요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-689 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-689 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (3, '다크 앤 진저', 2, 10, 0, '얼음 채운 잔에 다크 럼을 붓는다
진저에일로 채운다
라임을 짜 넣고 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 3, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'dark-rum', 45, 'ml'), (1, 'ginger-ale', 120, 'ml'), (2, 'lime-juice', 10, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (4, 1, 13, '네그로니 1:1:1 대신 이렇게 해 보세요', '정석은 1:1:1인데 진을 조금 늘리면 쓴맛이 정리돼서 처음 마시는 분들도 좋아해요. 오렌지 필 꼭 짜 주세요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-666 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-666 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (4, '진 포워드 네그로니', 1, 26, 0, '믹싱 글라스에 얼음과 재료를 모두 넣는다
20초 정도 저어 차갑게 만든다
얼음 넣은 올드패션드 잔에 걸러 따른다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 4, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'gin', 40, 'ml'), (1, 'campari', 25, 'ml'), (2, 'sweet-vermouth', 25, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (5, 2, 9, '논알콜 칵테일 메뉴가 더 많아졌으면 좋겠어요', '도감에서 무알코올 필터로 보면 생각보다 적더라고요. 술 못 마시는 사람도 즐길 수 있게 레시피가 더 늘었으면 해요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-650 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-650 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (6, 2, 10, '댓글 알림이 바로바로 와서 좋아요', '질문 올리면 금방 답이 달리고 알림도 와서 대화하기 편해요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-620 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-620 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (7, 2, 8, '버번이랑 위스키 차이가 뭔가요?', '버번도 위스키라고 들었는데 레시피에서 둘을 구분하는 이유가 궁금해요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-617 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-617 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (8, 1, 7, '피나콜라다 코코넛밀크 버전', '크림 오브 코코넛 구하기 어려워서 코코넛밀크로 했는데 오히려 덜 달아서 좋네요. 블렌더 필수예요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-613 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-613 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (8, '코코넛밀크 피나콜라다', 4, 11, 0, '블렌더에 얼음 한 컵과 재료를 넣는다
부드러워질 때까지 간다
큰 잔에 담고 파인애플로 장식한다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 8, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'light-rum', 45, 'ml'), (1, 'pineapple-juice', 90, 'ml'), (2, 'coconut-milk', 45, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (9, 1, 8, '위스키 사워 (달걀흰자 없이)', '달걀흰자가 부담스러워서 빼고 만들었는데 충분히 맛있어요. 레몬은 꼭 생즙으로!', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-607 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-607 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (9, '위스키 사워', 1, 15, 0, '셰이커에 얼음과 재료를 모두 넣는다
10초 흔든다
얼음 넣은 잔에 걸러 따른다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 9, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'bourbon', 50, 'ml'), (1, 'lemon-juice', 25, 'ml'), (2, 'sugar-syrup', 15, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (10, 2, 10, '도감 사진이 너무 예뻐서 매일 구경해요', '칵테일 사진이랑 설명이 잘 정리돼 있어서 공부하기 좋아요. 즐겨찾기 기능도 잘 쓰고 있습니다.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-544 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-544 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (11, 2, 12, '칵테일 잔 꼭 종류별로 있어야 하나요?', '마티니 잔, 쿠페, 하이볼 잔 다 사야 할까요? 공간이 부족해서요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-543 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-543 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (12, 2, 5, '토닉워터 브랜드 추천해 주세요', '마트 토닉은 너무 달아서요. 진토닉용으로 깔끔한 토닉 있을까요?', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-519 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-519 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (13, 1, 10, '크랜베리 보드카 소다, 가볍게 한 잔', '칼로리 신경 쓰이는 날 만드는 레시피. 단맛이 거의 없고 상큼해요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-518 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-518 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (13, '크랜베리 소다', 2, 7, 0, '얼음 채운 잔에 보드카를 붓는다
크랜베리 주스와 소다수를 반반 채운다
라임을 짜 넣는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 13, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'vodka', 40, 'ml'), (1, 'cranberry-juice', 60, 'ml'), (2, 'soda-water', 60, 'ml'), (3, 'lime', 1, '개')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (14, 2, 5, '진 종류별 차이가 궁금해요 (런던 드라이 vs 올드 톰)', '라벨에 써 있는 진 종류가 맛에서 어떻게 다른지 알려 주실 분!', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-498 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-498 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (15, 1, 9, '논알콜 신데렐라 목테일', '파티에서 반응 제일 좋았던 목테일이에요. 과일 주스 세 가지만 있으면 돼요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-445 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-445 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (15, '신데렐라', 9, 0, 0, '셰이커에 얼음과 주스를 모두 넣는다
가볍게 흔든다
잔에 따르고 소다수를 조금 올린다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 15, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'orange-juice', 60, 'ml'), (1, 'pineapple-juice', 60, 'ml'), (2, 'lemon-juice', 20, 'ml'), (3, 'soda-water', 30, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (16, 1, 6, '초보도 실패 없는 위스키 하이볼', '하이볼은 얼음이 반이에요. 잔도 미리 차갑게! 탄산 빠지지 않게 위아래로 한 번만 저어요.', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-411 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-411 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (16, '기본 하이볼', 2, 8, 0, '잔에 얼음을 가득 채워 차갑게 만든다
위스키를 붓고 소다수로 채운다
바 스푼으로 한 번만 위아래로 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 16, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'whiskey', 45, 'ml'), (1, 'soda-water', 150, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (17, 2, 7, '모히토 민트가 자꾸 써지는데 이유가 뭘까요?', '민트를 열심히 빻았더니 쓴맛이 나요. 다들 어떻게 하시나요?', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-396 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-396 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (18, 1, 10, '코스모폴리탄 집에서 바처럼', '크랜베리 주스는 무가당으로! 단 주스 쓰면 너무 달아져요. 셰이커 없으면 텀블러로도 충분합니다.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-363 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-363 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (18, '홈 코스모폴리탄', 2, 18, 0, '셰이커에 얼음과 모든 재료를 넣는다
10초 세게 흔든다
차갑게 둔 마티니 잔에 걸러 따른다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 18, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'vodka', 40, 'ml'), (1, 'triple-sec', 15, 'ml'), (2, 'cranberry-juice', 30, 'ml'), (3, 'lime-juice', 10, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (19, 2, 8, '홈바 술 보관 어떻게 하세요?', '베르무트는 냉장 보관해야 한다던데 다른 리큐어들도 그런가요?', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-356 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-356 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (20, 2, 11, '바텐더 자격증 준비하시는 분 계신가요?', '조주기능사 실기 연습하고 있는데 같이 정보 나눌 분 찾아요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-349 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-349 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (21, 2, 9, '임산부도 마실 수 있는 목테일 추천 부탁드려요', '아내가 임신 중이라 같이 마실 무알코올 음료를 찾고 있어요. 달지 않은 걸로요.', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-343 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-343 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (22, 1, 11, '에스프레소 마티니 거품 내는 법', '포인트는 진짜 세게 흔드는 것! 에스프레소는 뜨거울 때 바로 넣어야 거품이 잘 올라와요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-337 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-337 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (22, '에스프레소 마티니', 2, 16, 0, '에스프레소를 내린다
셰이커에 얼음과 모든 재료를 넣고 15초 세게 흔든다
마티니 잔에 걸러 따르고 원두 3알을 올린다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 22, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'vodka', 40, 'ml'), (1, 'coffee-liqueur', 20, 'ml'), (2, 'espresso', 30, 'ml'), (3, 'sugar-syrup', 5, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (23, 2, 8, '위스키 하이볼 비율 다들 몇 대 몇으로 하세요?', '저는 1:3인데 좀 진한 것 같기도 하고요. 여러분 비율이 궁금해요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-336 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-336 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (24, 2, 7, '커뮤니티 덕분에 칵테일 취미 생겼어요', '처음엔 진토닉밖에 몰랐는데 여기서 레시피 보고 따라 하다 보니 벌써 열 가지는 만들 수 있게 됐어요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-330 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-330 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (25, 2, 12, '검색할 때 재료로도 찾을 수 있으면 좋겠어요', '집에 있는 재료로 만들 수 있는 칵테일을 찾고 싶은데 이름으로만 검색돼서 불편해요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-312 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-312 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (26, 1, 9, '논알콜 버진 모히토 (운전하는 날 필수)', '술 못 마시는 친구들 오면 이거 만들어 줘요. 럼만 빼면 끝이 아니라 라임을 조금 더 넣어야 밍밍하지 않아요.', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-308 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-308 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (26, '버진 모히토', 9, 0, 0, '민트, 라임즙, 설탕 시럽을 잔에서 살짝 누른다
얼음을 채운다
소다수로 가득 채우고 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 26, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'mint', 10, '개'), (1, 'lime-juice', 30, 'ml'), (2, 'sugar-syrup', 20, 'ml'), (3, 'soda-water', 150, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (27, 2, 12, '주말에 만든 에스프레소 마티니 대성공!', '레시피 게시판에 올라온 비율대로 했더니 거품까지 완벽했어요. 다들 감사합니다!', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-306 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-306 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (28, 2, 4, '라임 대신 레몬 써도 되나요?', '라임이 비싸서 레몬으로 대체하고 싶은데 맛이 많이 달라질까요?', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-305 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-305 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (29, 2, 7, '모바일에서 레시피 보기 편해졌네요', '하단 바 바뀌고 나서 한 손으로 넘겨 보기 훨씬 편해요. 업데이트 감사합니다!', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-298 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-298 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (30, 1, 13, '아메리카노 칵테일 (커피 아님 주의)', '캄파리 입문용으로 좋아요. 네그로니가 너무 세다면 이걸로 시작해 보세요. 쌉싸름하고 가벼워요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-290 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-290 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (30, '아메리카노', 1, 9, 0, '얼음 채운 잔에 캄파리와 스위트 베르무트를 붓는다
소다수로 채운다
오렌지 조각을 올린다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 30, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'campari', 30, 'ml'), (1, 'sweet-vermouth', 30, 'ml'), (2, 'soda-water', 90, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (31, 1, 4, '트로피컬 펀치 (파티용 대량)', '10인분 기준으로 만들어요. 럼 양은 취향껏 줄여도 돼요. 과일 썰어 넣으면 비주얼 최고.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-270 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-270 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (31, '트로피컬 펀치', 4, 8, 0, '큰 볼에 주스와 럼을 붓는다
그레나딘으로 색을 낸다
얼음과 과일을 넣고 소다수로 마무리한다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 31, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'light-rum', 300, 'ml'), (1, 'pineapple-juice', 600, 'ml'), (2, 'orange-juice', 600, 'ml'), (3, 'grenadine', 60, 'ml'), (4, 'soda-water', 500, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (32, 2, 4, '여름 파티 칵테일 메뉴 짜는 중이에요', '10명 정도 오는데 펀치 하나랑 하이볼 정도 생각 중이에요. 더 추천해 주실 메뉴 있나요?', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-261 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-261 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (33, 2, 6, '얼음 어디서 사세요? 집 얼음은 금방 녹아요', '집 냉동실 얼음은 칵테일이 금방 밍밍해져요. 큰 얼음 만드는 팁 있을까요?', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-254 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-254 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (34, 2, 11, '셰이킹이랑 스터링 차이가 맛에서 크게 나나요?', '책에는 투명한 술은 젓고 주스 들어가면 흔들라는데, 실제로 맛 차이가 체감되시나요?', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-216 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-216 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (35, 1, 12, '화이트 러시안, 디저트 대신', '커피 리큐어랑 크림만 있으면 되는 간단 레시피. 크림을 마지막에 띄우면 예뻐요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-214 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-214 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (35, '화이트 러시안', 2, 18, 0, '얼음 채운 잔에 보드카와 커피 리큐어를 붓는다
크림을 숟가락으로 천천히 띄운다
마시기 전에 저어 섞는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 35, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'vodka', 40, 'ml'), (1, 'coffee-liqueur', 20, 'ml'), (2, 'cream', 30, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (36, 2, 13, '캄파리 너무 써요… 입문용 비터 추천', '네그로니 도전했다가 실패했어요. 덜 쓴 비터 리큐어 있을까요?', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-204 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-204 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (37, 1, 13, '불바디에 (버번 네그로니)', '진 대신 버번을 쓰면 훨씬 부드럽고 달큰해져요. 겨울 밤에 딱이에요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-183 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-183 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (37, '불바디에', 1, 27, 0, '믹싱 글라스에 얼음과 재료를 넣는다
충분히 젓는다
큰 얼음 넣은 잔에 따르고 오렌지 필을 올린다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 37, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'bourbon', 40, 'ml'), (1, 'campari', 25, 'ml'), (2, 'sweet-vermouth', 25, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (38, 1, 11, '마가리타 소금 테두리 쉽게 하는 법', '라임 조각으로 잔 테두리를 문지르고 접시에 소금 깔아서 돌리면 끝! 반만 묻히면 취향대로 마실 수 있어요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-183 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-183 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (38, '클래식 마가리타', 1, 20, 0, '잔 테두리에 라임을 바르고 소금을 묻힌다
셰이커에 얼음과 재료를 넣고 흔든다
잔에 걸러 따른다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 38, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'tequila', 45, 'ml'), (1, 'triple-sec', 20, 'ml'), (2, 'lime-juice', 20, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (39, 1, 5, '집에서 만드는 깔끔한 진토닉', '진토닉은 결국 토닉 맛이더라고요. 탄산 강한 토닉으로 바꾸니 완전 달라졌어요. 라임 대신 레몬 껍질도 추천합니다.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-180 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-180 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (39, '클린 진토닉', 1, 10, 0, '하이볼 잔에 얼음을 가득 채운다
진을 붓고 차가운 토닉워터로 채운다
라임 조각을 짜 넣고 한 번만 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 39, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'gin', 45, 'ml'), (1, 'tonic-water', 120, 'ml'), (2, 'lime', 1, '개')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (40, 2, 5, '진토닉에 오이 넣어 보셨어요?', '핸드릭스 광고 보고 오이 넣어 봤는데 생각보다 잘 어울려서 놀랐어요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-162 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-162 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (41, 1, 4, '상큼한 라임 모히토 황금 비율 공유해요', '몇 번 실패하고 찾은 비율이에요. 민트는 세게 짓이기지 말고 살짝 눌러야 쓴맛이 안 나요. 여름에 손님 오면 이거 하나로 끝!', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-148 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-148 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (41, '라임 모히토', 2, 12.5, 0, '민트와 라임, 설탕 시럽을 잔에 넣고 살짝 눌러 향을 낸다
얼음을 가득 채우고 화이트 럼을 붓는다
소다수로 채우고 가볍게 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 41, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'light-rum', 45, 'ml'), (1, 'lime-juice', 20, 'ml'), (2, 'sugar-syrup', 15, 'ml'), (3, 'mint', 8, '개'), (4, 'soda-water', 90, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (42, 2, 6, '셰이커 뚜껑이 안 열려요 ㅠㅠ', '흔들고 나니까 뚜껑이 꽉 끼어서 안 열려요. 다들 이럴 때 어떻게 하세요?', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-142 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-142 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (43, 2, 13, '도수 표시가 레시피마다 달라서 헷갈려요', '같은 칵테일인데 글마다 도수가 달라요. 계산 기준이 통일됐으면 좋겠어요.', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-65 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-65 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (44, 2, 11, '레시피에 사진 올리는 게 자꾸 실패해요', '사진 고르고 저장하면 가끔 오류가 나요. 다른 분들도 그러신가요?', 'negative', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-59 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-59 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (45, 1, 8, '버번 올드패션드, 각설탕 없이 시럽으로', '각설탕 녹이는 게 귀찮아서 시럽으로 바꿨는데 맛 차이가 거의 없어요. 비터스 2대시가 핵심입니다.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-47 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-47 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (45, '시럽 올드패션드', 1, 32, 0, '잔에 설탕 시럽과 비터스를 넣는다
큰 얼음 하나를 넣고 버번을 붓는다
30초 저은 뒤 오렌지 필로 향을 입힌다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 45, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'bourbon', 60, 'ml'), (1, 'sugar-syrup', 7, 'ml'), (2, 'angostura-bitters', 2, 'dash')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (46, 2, 9, '무알코올 진 써 보신 분?', '요즘 무알코올 진이 나오던데 진토닉 맛이 나는지 궁금해요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-31 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-31 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (47, 2, 6, '홈바 처음 시작하는데 뭐부터 사야 할까요?', '셰이커, 지거, 바 스푼 정도만 사면 될까요? 술은 진이랑 럼부터 살까 하는데 추천 부탁드려요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-28 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-28 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (48, 2, 10, 'AI 상담으로 레시피 물어봤는데 꽤 정확하네요', '냉장고 재료 말했더니 만들 수 있는 칵테일을 알려 줘서 신기했어요.', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-26 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-26 hours'));
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (49, 1, 6, '레몬 사워 하이볼 (편의점 재료로)', '편의점에서 산 레몬즙이랑 소다수로도 이 정도 맛이 나요. 자취생 추천!', 'positive', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-18 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-18 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (49, '레몬 사워 하이볼', 2, 7.5, 0, '얼음 채운 잔에 보드카와 레몬즙, 시럽을 넣는다
소다수로 채운다
가볍게 젓는다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 49, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'vodka', 40, 'ml'), (1, 'lemon-juice', 20, 'ml'), (2, 'sugar-syrup', 10, 'ml'), (3, 'soda-water', 120, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;
INSERT INTO posts (id, board_id, author_id, title, body, sentiment, created_at, updated_at) VALUES (50, 1, 5, '드라이 마티니, 베르무트 얼마나 넣으세요?', '저는 진 6 : 베르무트 1이 제일 좋더라고요. 올리브 대신 레몬 트위스트 쓰면 향이 확 살아요.', 'neutral', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 hours'));
INSERT INTO post_recipes (post_id, name, category_id, abv, abv_estimated, instructions) VALUES (50, '드라이 마티니 6:1', 1, 30, 0, '믹싱 글라스에 얼음, 진, 드라이 베르무트를 넣는다
30초 저어 충분히 차갑게 한다
마티니 잔에 걸러 레몬 껍질로 향을 낸다');
INSERT INTO post_recipe_ingredients (post_id, sort_order, ingredient_id, amount, unit) SELECT 50, v.column1, i.id, v.column3, v.column4 FROM (VALUES (0, 'gin', 60, 'ml'), (1, 'dry-vermouth', 10, 'ml')) AS v JOIN ingredients i ON i.slug = v.column2;

-- 레시피 글 사진: 첫 재료가 같은 공식 칵테일 사진
UPDATE posts SET image_url = (
  SELECT c.image_url FROM post_recipe_ingredients l
  JOIN cocktail_ingredients ci ON ci.ingredient_id = l.ingredient_id
  JOIN cocktails c ON c.id = ci.cocktail_id AND c.source = 'official'
  WHERE l.post_id = posts.id AND l.sort_order = 0
  ORDER BY (c.id * 7 + posts.id * 13) % 97 LIMIT 1)
WHERE board_id = 1;

-- 댓글
INSERT INTO comments (post_id, author_id, body, created_at, updated_at) VALUES
  (1, 5, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-160 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-160 hours')),
  (3, 11, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-267 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-267 hours')),
  (3, 8, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-102 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-102 hours')),
  (3, 13, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-148 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-148 hours')),
  (3, 6, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-464 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-464 hours')),
  (4, 8, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-539 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-539 hours')),
  (5, 5, '저도 같은 문제 겪었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-258 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-258 hours')),
  (7, 12, '취향 차이라 몇 번 시도해 보시는 게 좋아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-375 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-375 hours')),
  (7, 13, '레시피 게시판에 비슷한 글 있었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-355 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-355 hours')),
  (7, 5, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-557 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-557 hours')),
  (7, 7, '레시피 게시판에 비슷한 글 있었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-115 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-115 hours')),
  (9, 5, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-523 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-523 hours')),
  (9, 5, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-512 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-512 hours')),
  (10, 13, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-442 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-442 hours')),
  (10, 7, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-430 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-430 hours')),
  (10, 7, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-189 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-189 hours')),
  (10, 8, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-515 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-515 hours')),
  (11, 10, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-46 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-46 hours')),
  (11, 7, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-52 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-52 hours')),
  (11, 10, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-454 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-454 hours')),
  (11, 11, '취향 차이라 몇 번 시도해 보시는 게 좋아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-501 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-501 hours')),
  (12, 7, '레시피 게시판에 비슷한 글 있었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-110 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-110 hours')),
  (12, 11, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-172 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-172 hours')),
  (12, 13, '취향 차이라 몇 번 시도해 보시는 게 좋아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-36 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-36 hours')),
  (13, 13, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-512 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-512 hours')),
  (13, 12, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-400 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-400 hours')),
  (13, 4, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-421 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-421 hours')),
  (14, 12, '좋은 질문이네요, 저도 궁금했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-66 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-66 hours')),
  (16, 7, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-203 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-203 hours')),
  (16, 10, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-141 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-141 hours')),
  (16, 5, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-178 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-178 hours')),
  (16, 13, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-362 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-362 hours')),
  (17, 9, '취향 차이라 몇 번 시도해 보시는 게 좋아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-144 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-144 hours')),
  (17, 9, '레시피 게시판에 비슷한 글 있었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-345 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-345 hours')),
  (18, 4, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-42 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-42 hours')),
  (18, 7, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-56 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-56 hours')),
  (18, 12, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-141 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-141 hours')),
  (19, 6, '좋은 질문이네요, 저도 궁금했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-237 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-237 hours')),
  (19, 9, '마트보다 주류 전문점이 종류가 많아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-20 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-20 hours')),
  (19, 7, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-177 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-177 hours')),
  (19, 11, '좋은 질문이네요, 저도 궁금했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-99 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-99 hours')),
  (21, 11, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-67 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-67 hours')),
  (21, 11, '취향 차이라 몇 번 시도해 보시는 게 좋아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-61 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-61 hours')),
  (22, 9, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-193 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-193 hours')),
  (22, 5, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-63 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-63 hours')),
  (22, 6, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-267 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-267 hours')),
  (23, 9, '마트보다 주류 전문점이 종류가 많아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-173 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-173 hours')),
  (23, 6, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-94 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-94 hours')),
  (24, 11, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-82 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-82 hours')),
  (24, 4, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-81 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-81 hours')),
  (24, 9, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-123 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-123 hours')),
  (25, 8, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-240 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-240 hours')),
  (25, 11, '의견 남겨 주셔서 공감합니다', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')),
  (25, 6, '이건 개선되면 좋겠네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-123 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-123 hours')),
  (26, 11, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-184 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-184 hours')),
  (26, 5, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-8 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-8 hours')),
  (26, 8, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-236 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-236 hours')),
  (26, 12, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-193 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-193 hours')),
  (27, 6, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-58 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-58 hours')),
  (27, 6, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-99 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-99 hours')),
  (27, 11, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-290 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-290 hours')),
  (27, 8, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-132 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-132 hours')),
  (28, 9, '마트보다 주류 전문점이 종류가 많아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-144 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-144 hours')),
  (28, 9, '좋은 질문이네요, 저도 궁금했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-184 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-184 hours')),
  (28, 10, '마트보다 주류 전문점이 종류가 많아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-234 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-234 hours')),
  (29, 13, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-168 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-168 hours')),
  (29, 4, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-270 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-270 hours')),
  (29, 5, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-201 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-201 hours')),
  (29, 12, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-135 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-135 hours')),
  (31, 13, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-142 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-142 hours')),
  (31, 8, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-187 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-187 hours')),
  (31, 9, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-246 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-246 hours')),
  (32, 12, '좋은 질문이네요, 저도 궁금했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-73 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-73 hours')),
  (32, 9, '레시피 게시판에 비슷한 글 있었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-190 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-190 hours')),
  (32, 6, '저는 이렇게 해요: 조금 줄여서 넣어 보세요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-206 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-206 hours')),
  (32, 12, '취향 차이라 몇 번 시도해 보시는 게 좋아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-185 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-185 hours')),
  (33, 11, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-53 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-53 hours')),
  (33, 4, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-184 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-184 hours')),
  (33, 8, '저도 같은 문제 겪었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-55 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-55 hours')),
  (34, 12, '레시피 게시판에 비슷한 글 있었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-141 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-141 hours')),
  (36, 9, '이건 개선되면 좋겠네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-42 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-42 hours')),
  (36, 7, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-160 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-160 hours')),
  (36, 9, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-94 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-94 hours')),
  (36, 11, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-196 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-196 hours')),
  (37, 11, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-154 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-154 hours')),
  (37, 7, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-158 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-158 hours')),
  (37, 8, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')),
  (38, 9, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-96 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-96 hours')),
  (38, 12, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-126 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-126 hours')),
  (38, 12, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-29 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-29 hours')),
  (38, 6, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-98 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-98 hours')),
  (41, 5, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-51 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-51 hours')),
  (41, 7, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-133 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-133 hours')),
  (41, 10, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-132 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-132 hours')),
  (41, 11, '비율 공유 감사합니다 👍', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-108 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-108 hours')),
  (42, 9, '마트보다 주류 전문점이 종류가 많아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-74 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-74 hours')),
  (43, 8, '이건 개선되면 좋겠네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-50 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-50 hours')),
  (43, 12, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-12 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-12 hours')),
  (43, 7, '저도 같은 문제 겪었어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-44 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-44 hours')),
  (44, 5, '맞아요, 저도 그 부분이 아쉬웠어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hours')),
  (45, 11, '저도 해 봤는데 정말 맛있어요!', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')),
  (45, 4, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-8 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-8 hours')),
  (46, 12, '마트보다 주류 전문점이 종류가 많아요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-16 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-16 hours')),
  (47, 13, '좋은 질문이네요, 저도 궁금했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 hours')),
  (48, 13, '이 레시피 즐겨찾기 했어요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-17 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-17 hours')),
  (49, 7, '주말에 바로 따라 해 볼게요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-7 hours')),
  (49, 11, '사진 보니까 마시고 싶네요', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-15 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-15 hours'));

-- 좋아요
INSERT INTO post_likes (user_id, post_id) VALUES (5,1), (6,1), (10,1), (11,1), (7,1), (9,2), (5,3), (6,4), (12,5), (11,5), (13,6), (8,6), (4,6), (13,7), (6,7), (11,9), (10,9), (5,9), (4,13), (9,13), (5,15), (4,15), (10,15), (7,15), (6,15), (12,15), (11,16), (10,16), (13,16), (5,16), (8,16), (6,17), (13,17), (7,18), (10,19), (9,19), (5,19), (5,20), (7,20), (10,20), (5,21), (11,21), (8,21), (4,23), (10,25), (6,25), (5,26), (13,26), (5,27), (7,27), (12,28), (8,28), (8,29), (11,29), (6,29), (11,30), (10,30), (5,30), (6,30), (9,30), (12,30), (9,31), (5,31), (12,31), (8,32), (10,32), (12,32), (9,33), (5,33), (13,33), (7,34), (13,34), (9,34), (6,35), (11,36), (11,37), (12,37), (13,38), (12,38), (10,38), (5,38), (7,39), (4,40), (10,41), (5,41), (12,41), (9,42), (10,43), (5,44), (10,44), (7,45), (13,45), (10,45), (12,45), (5,45), (4,46), (8,46), (13,47), (7,47), (11,49), (10,49), (7,49), (11,50), (8,50), (10,50);

-- 레시피 게시판 글은 유저 레시피 도감에 오른다
INSERT INTO cocktails (slug, source, recipe_post_id, name_ko, category_id, is_alcoholic, abv, abv_estimated, image_url, created_at)
SELECT 'recipe-' || p.id, 'community', p.id, r.name, r.category_id, (r.abv IS NULL OR r.abv > 0), r.abv, r.abv_estimated, p.image_url, p.created_at
FROM post_recipes r JOIN posts p ON p.id = r.post_id;
UPDATE posts SET
  comment_count = (SELECT count(*) FROM comments c WHERE c.post_id = posts.id AND c.deleted_at IS NULL),
  like_count = (SELECT count(*) FROM post_likes l WHERE l.post_id = posts.id);

-- 게시판 여론 주제
INSERT INTO board_topics (id, title, summary, keywords) VALUES (1, '도수 표시 기준', '레시피마다 도수 계산이 달라 혼란스럽다는 의견', '도수'), (2, '사진 업로드 오류', '레시피에 사진을 올릴 때 가끔 실패한다는 의견', '사진,업로드'), (3, '홈바 입문', '처음 시작할 때 살 도구와 술을 묻는 글', '홈바,처음,입문,초보,뭐부터,셰이커,도구'), (4, '진토닉 변주', '토닉·가니쉬를 바꿔 진토닉을 즐기는 방법', '진토닉,토닉,오이'), (5, '무알코올 칵테일', '술 없이 즐기는 칵테일과 재료에 대한 관심', '무알코올,논알콜,버진');
INSERT INTO post_topic_links (post_id, topic_id) VALUES (2, 2), (4, 3), (5, 5), (10, 2), (12, 4), (15, 5), (16, 3), (18, 3), (19, 3), (21, 5), (24, 3), (24, 4), (26, 5), (30, 3), (36, 3), (39, 4), (40, 4), (42, 3), (43, 1), (44, 2), (46, 4), (46, 5), (47, 3);

-- 문의
INSERT INTO support_tickets (id, author_id, title, body, created_at, updated_at) VALUES
  (1, 6, '앱이 가끔 느려요', '도감 목록을 넘길 때 가끔 버벅여요. 사진이 많아서 그런 걸까요?', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-212 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-212 hours')),
  (2, 9, '무알코올 레시피를 더 늘려 주세요', '술을 못 마셔서 무알코올 칵테일을 주로 보는데 종류가 적어요.', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-198 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-198 hours')),
  (3, 11, '사진 업로드 오류', '레시피에 사진을 올리면 가끔 실패했다는 메시지가 떠요.', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-189 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-189 hours')),
  (4, 12, '재료로 검색하고 싶어요', '집에 있는 재료로 만들 수 있는 칵테일을 찾는 기능이 있으면 좋겠어요.', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-383 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-383 hours')),
  (5, 13, '도수 표시 기준 문의', '같은 칵테일인데 글마다 도수가 달라서 어떤 걸 믿어야 할지 모르겠어요.', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-13 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-13 hours')),
  (6, 7, '다크 모드 너무 좋아요', '밤에 보기 편해요. 혹시 글자 크기 조절 기능도 생길까요?', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-29 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-29 hours')),
  (7, 4, '비밀번호를 바꾸고 싶어요', '설정에서 비밀번호 변경은 어디서 하나요?', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-425 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-425 hours')),
  (8, 10, '앱 버벅임', '관리자분들 확인 부탁드려요. 커뮤니티 목록 스크롤이 가끔 끊겨요.', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-83 hours'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-83 hours'));
INSERT INTO opinion_groups (id, title, summary, keywords) VALUES (1, '앱 속도 · 버벅임', '목록을 넘기거나 스크롤할 때 느리거나 끊긴다는 문의', '느려,버벅,끊겨,느림'), (2, '사진 업로드 실패', '레시피 사진 업로드가 가끔 실패한다는 문의', '사진,업로드'), (3, '검색 · 추천 기능 요청', '재료로 찾기, 무알코올 확대 등 기능 요청', '재료로,검색,무알코올,늘려'), (4, '도수 표시 기준', '같은 칵테일의 도수가 글마다 다르다는 문의', '도수'), (5, '계정 · 설정', '비밀번호 변경, 글자 크기 등 설정 관련 문의', '비밀번호,설정,글자 크기,다크 모드');
INSERT INTO ticket_opinion_links (ticket_id, group_id) VALUES (1, 1), (1, 2), (2, 3), (3, 2), (4, 3), (5, 4), (6, 5), (7, 5), (8, 1);

-- 가상 계정(오늘의한잔)의 즐겨찾기 · 홈바 · 알림
INSERT INTO favorite_cocktails (user_id, cocktail_id) SELECT 3, id FROM cocktails WHERE source = 'official' AND name_en IN ('Mojito', 'Negroni', 'Margarita', 'Old Fashioned');
INSERT INTO user_bar_ingredients (user_id, ingredient_id) SELECT 3, id FROM ingredients WHERE slug IN ('gin', 'light-rum', 'lime', 'lime-juice', 'mint', 'soda-water', 'tonic-water', 'sugar-syrup', 'campari', 'sweet-vermouth');
INSERT INTO notifications (user_id, type, title, description, target_path, created_at) VALUES (3, 'comment', '내 글에 새 댓글', '“환영합니다! 궁금한 건 질문 게시판에 남겨 주세요.”', '/community', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 hours'));

-- 재료 → 맛 성격 (안주 페어링 규칙)
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (236, 'citrus'), (344, 'citrus'), (68, 'citrus'), (110, 'citrus'), (58, 'citrus'), (96, 'citrus'), (12, 'citrus'), (29, 'citrus'), (35, 'citrus'), (40, 'citrus'), (102, 'citrus'), (69, 'citrus'), (2, 'citrus'), (22, 'citrus'), (282, 'citrus'), (106, 'citrus'), (101, 'citrus'), (53, 'citrus'), (271, 'citrus'), (33, 'citrus'), (72, 'citrus'), (26, 'citrus'), (86, 'citrus'), (217, 'citrus'), (21, 'citrus');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (288, 'sweet'), (31, 'sweet'), (221, 'sweet'), (284, 'sweet'), (178, 'sweet'), (228, 'sweet'), (172, 'sweet'), (232, 'sweet'), (18, 'sweet'), (287, 'sweet'), (237, 'sweet'), (327, 'sweet'), (79, 'sweet'), (192, 'sweet'), (140, 'sweet'), (81, 'sweet'), (209, 'sweet'), (264, 'sweet'), (122, 'sweet'), (175, 'sweet'), (280, 'sweet'), (239, 'sweet'), (36, 'sweet'), (114, 'sweet'), (298, 'sweet'), (241, 'sweet'), (319, 'sweet'), (57, 'sweet'), (74, 'sweet'), (121, 'sweet'), (318, 'sweet'), (238, 'sweet'), (113, 'sweet'), (25, 'sweet'), (126, 'sweet'), (95, 'sweet'), (213, 'sweet'), (295, 'sweet'), (149, 'sweet'), (91, 'sweet'), (188, 'sweet'), (247, 'sweet'), (249, 'sweet'), (222, 'sweet'), (291, 'sweet'), (17, 'sweet'), (300, 'sweet'), (98, 'sweet'), (286, 'sweet'), (337, 'sweet'), (87, 'sweet'), (266, 'sweet'), (323, 'sweet'), (3, 'sweet'), (83, 'sweet'), (142, 'sweet'), (144, 'sweet'), (214, 'sweet'), (324, 'sweet'), (242, 'sweet'), (48, 'sweet'), (302, 'sweet'), (303, 'sweet'), (289, 'sweet');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (342, 'bitter'), (7, 'bitter'), (132, 'bitter'), (59, 'bitter'), (14, 'bitter'), (19, 'bitter'), (301, 'bitter'), (33, 'bitter'), (295, 'bitter'), (108, 'bitter'), (316, 'bitter'), (15, 'bitter'), (85, 'bitter'), (231, 'bitter');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (317, 'smoky'), (320, 'smoky'), (311, 'smoky'), (60, 'smoky');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (212, 'creamy'), (189, 'creamy'), (81, 'creamy'), (264, 'creamy'), (296, 'creamy'), (160, 'creamy'), (116, 'creamy'), (272, 'creamy'), (75, 'creamy'), (46, 'creamy'), (77, 'creamy'), (211, 'creamy'), (88, 'creamy'), (205, 'creamy'), (37, 'creamy'), (104, 'creamy'), (214, 'creamy'), (50, 'creamy'), (120, 'creamy');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (273, 'herbal'), (112, 'herbal'), (329, 'herbal'), (55, 'herbal'), (330, 'herbal'), (315, 'herbal'), (89, 'herbal'), (10, 'herbal'), (93, 'herbal'), (4, 'herbal'), (126, 'herbal'), (310, 'herbal'), (337, 'herbal'), (32, 'herbal'), (341, 'herbal'), (34, 'herbal');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (105, 'tropical'), (70, 'tropical'), (61, 'tropical'), (246, 'tropical'), (229, 'tropical'), (296, 'tropical'), (259, 'tropical'), (175, 'tropical'), (272, 'tropical'), (44, 'tropical'), (308, 'tropical'), (179, 'tropical'), (136, 'tropical'), (248, 'tropical'), (1, 'tropical'), (240, 'tropical'), (129, 'tropical'), (278, 'tropical'), (200, 'tropical'), (137, 'tropical'), (119, 'tropical'), (213, 'tropical'), (84, 'tropical'), (291, 'tropical'), (41, 'tropical'), (103, 'tropical'), (154, 'tropical'), (322, 'tropical');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (152, 'coffee'), (100, 'coffee'), (63, 'coffee'), (147, 'coffee'), (45, 'coffee'), (71, 'coffee');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (157, 'spicy'), (131, 'spicy'), (141, 'spicy'), (156, 'spicy'), (202, 'spicy'), (130, 'spicy'), (299, 'spicy'), (319, 'spicy'), (27, 'spicy'), (38, 'spicy'), (174, 'spicy'), (222, 'spicy'), (328, 'spicy'), (65, 'spicy');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (220, 'sparkling'), (180, 'sparkling'), (201, 'sparkling'), (185, 'sparkling'), (56, 'sparkling'), (194, 'sparkling'), (13, 'sparkling'), (299, 'sparkling'), (27, 'sparkling'), (244, 'sparkling'), (102, 'sparkling'), (69, 'sparkling'), (270, 'sparkling'), (217, 'sparkling'), (297, 'sparkling'), (262, 'sparkling'), (5, 'sparkling'), (216, 'sparkling'), (85, 'sparkling');
INSERT INTO ingredient_flavors (ingredient_id, flavor) VALUES (105, 'strong'), (51, 'strong'), (28, 'strong'), (42, 'strong'), (317, 'strong'), (16, 'strong'), (6, 'strong'), (39, 'strong'), (79, 'strong'), (100, 'strong'), (78, 'strong'), (182, 'strong'), (90, 'strong'), (320, 'strong'), (91, 'strong'), (181, 'strong'), (60, 'strong'), (275, 'strong'), (198, 'strong');

-- 사진 분위기 추천: 분위기 6종과 어울리는 재료
INSERT INTO moods (id, slug, name, keywords, description, taste, warmth, brightness, vividness) VALUES (1, 'romantic', '로맨틱', '로맨틱,따뜻함,은은함', '따뜻한 조명 아래 둘이 나누는 저녁 같은 분위기예요.', '달콤하고 부드러운 칵테일', 0.6, 0.45, 0.55);
INSERT INTO mood_ingredients (mood_id, ingredient_id, weight) VALUES (1, 56, 1.00), (1, 87, 0.92), (1, 266, 0.92), (1, 323, 0.92), (1, 232, 0.84), (1, 300, 0.84), (1, 98, 0.84), (1, 286, 0.84), (1, 18, 0.76), (1, 287, 0.76), (1, 237, 0.76), (1, 327, 0.76), (1, 79, 0.76), (1, 192, 0.76), (1, 25, 0.76), (1, 295, 0.68), (1, 149, 0.68), (1, 91, 0.68), (1, 188, 0.68), (1, 247, 0.68), (1, 249, 0.68), (1, 227, 0.60), (1, 253, 0.60), (1, 40, 0.60), (1, 101, 0.60), (1, 242, 0.60), (1, 9, 0.60), (1, 114, 0.52);
INSERT INTO moods (id, slug, name, keywords, description, taste, warmth, brightness, vividness) VALUES (2, 'energetic', '활기찬', '활기,선명함,즐거움', '밝고 쨍한 색이 가득한, 에너지 넘치는 분위기예요.', '과일 향 가득한 트로피컬 칵테일', 0.5, 0.75, 0.9);
INSERT INTO mood_ingredients (mood_id, ingredient_id, weight) VALUES (2, 105, 1.00), (2, 70, 1.00), (2, 259, 1.00), (2, 44, 1.00), (2, 308, 1.00), (2, 1, 1.00), (2, 240, 1.00), (2, 103, 1.00), (2, 154, 1.00), (2, 322, 1.00), (2, 84, 0.92), (2, 291, 0.92), (2, 41, 0.92), (2, 229, 0.84), (2, 296, 0.84), (2, 175, 0.84), (2, 272, 0.84), (2, 119, 0.76), (2, 213, 0.76), (2, 129, 0.68), (2, 61, 0.60), (2, 246, 0.60), (2, 287, 0.52), (2, 74, 0.52);
INSERT INTO moods (id, slug, name, keywords, description, taste, warmth, brightness, vividness) VALUES (3, 'calm', '차분한', '평온함,맑음,여유', '맑고 시원한 색감의, 쉬어 가기 좋은 분위기예요.', '깔끔하고 상쾌한 칵테일', -0.4, 0.7, 0.3);
INSERT INTO mood_ingredients (mood_id, ingredient_id, weight) VALUES (3, 10, 1.00), (3, 32, 1.00), (3, 85, 0.92), (3, 102, 0.84), (3, 2, 0.84), (3, 22, 0.84), (3, 282, 0.84), (3, 106, 0.84), (3, 101, 0.84), (3, 330, 0.76), (3, 4, 0.68), (3, 126, 0.68), (3, 244, 0.60), (3, 5, 0.60), (3, 315, 0.52);
INSERT INTO moods (id, slug, name, keywords, description, taste, warmth, brightness, vividness) VALUES (4, 'classic', '클래식', '세련됨,묵직함,고전', '어둡고 차분한 톤의, 오래된 바 같은 분위기예요.', '진하고 묵직한 클래식 칵테일', 0.3, 0.25, 0.3);
INSERT INTO mood_ingredients (mood_id, ingredient_id, weight) VALUES (4, 16, 1.00), (4, 90, 1.00), (4, 181, 1.00), (4, 275, 1.00), (4, 198, 1.00), (4, 6, 0.92), (4, 19, 0.84), (4, 316, 0.84), (4, 15, 0.84), (4, 231, 0.84), (4, 7, 0.76), (4, 59, 0.76), (4, 33, 0.76), (4, 295, 0.76), (4, 108, 0.76), (4, 78, 0.68), (4, 51, 0.60), (4, 28, 0.60), (4, 42, 0.60), (4, 39, 0.60), (4, 79, 0.60), (4, 100, 0.60), (4, 91, 0.60), (4, 317, 0.52), (4, 320, 0.52), (4, 60, 0.52);
INSERT INTO moods (id, slug, name, keywords, description, taste, warmth, brightness, vividness) VALUES (5, 'mysterious', '이국적', '모험,신비로움,강렬함', '짙고 강렬한 색이 섞인, 호기심을 부르는 분위기예요.', '개성 강한 칵테일', -0.3, 0.3, 0.7);
INSERT INTO mood_ingredients (mood_id, ingredient_id, weight) VALUES (5, 283, 1.00), (5, 11, 1.00), (5, 311, 0.92), (5, 68, 0.84), (5, 273, 0.76), (5, 93, 0.68), (5, 34, 0.68), (5, 328, 0.60);
INSERT INTO moods (id, slug, name, keywords, description, taste, warmth, brightness, vividness) VALUES (6, 'cozy', '포근한', '포근함,달콤함,휴식', '부드러운 갈색 톤의, 담요 같은 분위기예요.', '크리미하고 달콤한 칵테일', 0.8, 0.4, 0.35);
INSERT INTO mood_ingredients (mood_id, ingredient_id, weight) VALUES (6, 152, 1.00), (6, 100, 1.00), (6, 63, 1.00), (6, 189, 0.92), (6, 81, 0.92), (6, 116, 0.92), (6, 272, 0.92), (6, 211, 0.92), (6, 88, 0.92), (6, 205, 0.92), (6, 37, 0.92), (6, 214, 0.92), (6, 50, 0.92), (6, 45, 0.76), (6, 140, 0.68), (6, 209, 0.68), (6, 264, 0.68), (6, 122, 0.68), (6, 238, 0.68), (6, 303, 0.68), (6, 141, 0.60), (6, 31, 0.52);
