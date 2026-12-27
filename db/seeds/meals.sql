INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (1, '52764', 'garides-saganaki', '새우 사가나키', 'Garides Saganaki', '해산물', '그리스', '토마토·화이트 와인 소스에 새우를 졸이고 페타 치즈를 얹은 그리스식 새우 요리.', '새우를 5분 삶아 건지고 껍질을 벗긴다(머리·꼬리는 남긴다).
팬에 올리브유를 두르고 양파를 부드럽게 볶는다.
파슬리·와인·토마토·마늘을 넣고 소스가 걸쭉해질 때까지 30분 끓인다.
새우를 넣어 5분 더 끓이고 페타를 얹어 녹인다.', 'https://www.themealdb.com/images/media/meals/wuvryu1468232995.jpg', 'https://www.youtube.com/watch?v=uO0ejc85zSE');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (1, 0, '킹 프론(생)', 'Raw king prawns', '500g'), (1, 1, '올리브유', 'Olive oil', '3큰술'), (1, 2, '양파(다진 것)', 'Onion', '1개'), (1, 3, '파슬리', 'Parsley', '약간'), (1, 4, '화이트 와인', 'White wine', '250ml'), (1, 5, '토마토 통조림', 'Chopped tomatoes', '1캔(400g)'), (1, 6, '다진 마늘', 'Garlic', '1/2작은술'), (1, 7, '페타 치즈', 'Feta cheese', '200g');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 1, '토마토의 산미와 페타의 짭짤함이 라임·레몬 칵테일의 상큼함을 받쳐 줍니다.'), ('sparkling', 1, '기름진 소스를 탄산이 깔끔하게 씻어 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (2, '53144', 'gambas-al-ajillo', '감바스 알 아히요', 'Gambas al ajillo', '해산물', '스페인', '마늘과 고추를 넣은 올리브유에 새우를 익힌 스페인 타파스.', '새우 껍질을 벗기고 내장을 뺀 뒤 소금을 살짝 뿌린다.
팬에 마늘·올리브유·고추를 넣고 센 불에 올린다.
마늘이 노릇해지면 새우를 넣어 앞뒤로 1~2분씩 익힌다.
파슬리와 후추를 뿌려 뜨거울 때 낸다.', 'https://www.themealdb.com/images/media/meals/ze8uwg1763196123.jpg', 'https://www.youtube.com/watch?v=2tZlO8vNMtk');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (2, 0, '킹 프론(생)', 'Raw king prawns', '12마리'), (2, 1, '마늘', 'Garlic', '3쪽'), (2, 2, '올리브유', 'Olive oil', '100ml'), (2, 3, '카옌 고추', 'Cayenne pepper', '3개'), (2, 4, '파슬리(다진 것)', 'Parsley', '1큰술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 2, '마늘 기름의 풍미를 시트러스가 산뜻하게 정리해 줍니다.'), ('herbal', 2, '허브 향 칵테일과 마늘·파슬리 향이 잘 겹칩니다.'), ('sparkling', 2, '올리브유의 기름기를 탄산이 씻어 내 다음 한 입이 가볍습니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (3, '53178', 'fried-calamari', '오징어 튀김', 'Fried calamari', '해산물', '스페인', '케이퍼를 섞은 밀가루를 입혀 튀긴 오징어링과 마늘 마요네즈.', '오징어를 0.5cm 두께 링으로 썬다.
밀가루에 소금·케이퍼를 섞고 오징어에 고루 묻힌다.
마늘과 마요네즈를 섞어 소스를 만든다.
180℃ 기름에 오징어를 나눠 노릇하게 튀기고 레몬을 곁들인다.', 'https://www.themealdb.com/images/media/meals/yhi46r1763330279.jpg', 'https://www.youtube.com/watch?v=VcxMq33G-Do');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (3, 0, '오징어', 'Squid', '300g'), (3, 1, '밀가루', 'Plain flour', '200g'), (3, 2, '케이퍼', 'Capers', '2큰술'), (3, 3, '마늘', 'Garlic', '1쪽'), (3, 4, '마요네즈', 'Mayonnaise', '5큰술'), (3, 5, '식용유', 'Vegetable oil', '튀김용'), (3, 6, '레몬', 'Lemon', '곁들임');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 3, '튀김에 레몬을 짜듯, 시트러스 칵테일이 고소함을 살려 줍니다.'), ('sparkling', 3, '바삭한 튀김과 탄산의 청량감이 잘 맞습니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (4, '53233', 'salt-pepper-squid', '소금 후추 오징어', 'Salt & pepper squid', '해산물', '베트남', '쓰촨 후추를 넣은 튀김옷으로 바삭하게 튀긴 오징어와 새콤한 디핑 소스.', '식초·설탕·피시 소스·채소를 섞어 디핑 소스를 만든다.
전분·밀가루에 후추 두 가지와 소금을 섞는다.
오징어에 가루를 입혀 180℃ 기름에 2분씩 튀긴다.
소금을 조금 더 뿌리고 소스와 낸다.', 'https://www.themealdb.com/images/media/meals/yxiilf1763759428.jpg', 'https://www.youtube.com/watch?v=l1Ik6k22s1I');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (4, 0, '오징어', 'Squid', '400g'), (4, 1, '옥수수 전분', 'Corn flour', '85g'), (4, 2, '밀가루', 'Plain flour', '85g'), (4, 3, '후추', 'Black pepper', '2작은술'), (4, 4, '쓰촨 후추', 'Szechuan peppercorns', '2작은술'), (4, 5, '해바라기유', 'Sunflower oil', '튀김용'), (4, 6, '쪽파', 'Spring onions', '약간'), (4, 7, '청·홍고추', 'Chilli', '1개씩'), (4, 8, '오이', 'Cucumber', '1/2개'), (4, 9, '적양파', 'Red onion', '1개'), (4, 10, '쌀식초', 'Rice vinegar', '100ml'), (4, 11, '설탕', 'Caster sugar', '1큰술'), (4, 12, '피시 소스', 'Fish sauce', '2작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('spicy', 4, '얼얼한 쓰촨 후추가 생강·고추 칵테일과 어울립니다.'), ('citrus', 4, '새콤한 소스와 라임 칵테일의 산미가 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (5, '53041', 'grilled-portuguese-sardines', '포르투갈식 정어리 구이', 'Grilled Portuguese sardines', '해산물', '포르투갈', '파프리카·마늘·로즈메리에 재운 정어리를 숯불에 구운 요리.', '정어리를 뺀 재료를 섞어 양념을 만든다.
정어리를 양념에 버무려 몇 시간 재운다.
달군 그릴에 한 면당 4~5분씩 그을리도록 굽는다.
올리브유·파프리카를 뿌리고 레몬을 짜 낸다.', 'https://www.themealdb.com/images/media/meals/lpd4wy1614347943.jpg', 'https://www.youtube.com/watch?v=JYtMjKa6cdY');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (5, 0, '정어리', 'Sardines', '8마리'), (5, 1, '올리브유', 'Olive oil', '2큰술'), (5, 2, '마늘', 'Garlic', '3쪽'), (5, 3, '파프리카 가루', 'Paprika', '1큰술'), (5, 4, '레몬', 'Lemon', '1/2개'), (5, 5, '로즈메리', 'Rosemary', '4줄기'), (5, 6, '홍고추', 'Red chilli', '1개');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 5, '생선의 기름진 맛을 시트러스가 깔끔하게 잡아 줍니다.'), ('smoky', 5, '숯불 향이 스모키한 칵테일과 잘 겹칩니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (6, '53065', 'sushi', '스시 롤', 'Sushi', '해산물', '일본', '초밥에 마요네즈와 참치·오이를 넣어 만 김초밥.', '밥에 식초·설탕을 섞어 초밥을 만든다.
김 위에 밥을 1cm 두께로 펴고 끝부분은 비워 둔다.
가운데에 마요네즈를 바르고 참치·오이를 올린다.
김발로 단단히 말아 한입 크기로 썬다.', 'https://www.themealdb.com/images/media/meals/g046bb1663960946.jpg', 'https://www.youtube.com/watch?v=ub68OxEypaY');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (6, 0, '초밥용 쌀', 'Sushi rice', '300ml'), (6, 1, '쌀 식초', 'Rice vinegar', '100ml'), (6, 2, '설탕', 'Caster sugar', '2큰술'), (6, 3, '마요네즈', 'Mayonnaise', '3큰술'), (6, 4, '간장', 'Soy sauce', '1큰술'), (6, 5, '오이', 'Cucumber', '1개'), (6, 6, '김', 'Nori', '적당량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 6, '담백한 생선과 산뜻한 시트러스가 서로를 가리지 않습니다.'), ('sparkling', 6, '깔끔한 탄산이 초밥의 단맛을 정리해 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (7, '52773', 'honey-teriyaki-salmon', '허니 데리야키 연어', 'Honey Teriyaki Salmon', '해산물', '일본', '꿀 데리야키 소스로 윤기 나게 구운 연어.', '간장·사케·꿀을 섞어 데리야키 소스를 만든다.
연어에 소스를 버무린다.
약불로 달군 팬에 기름을 두르고 연어 양면을 익히며 소스를 졸인다.
참깨를 뿌려 바로 낸다.', 'https://www.themealdb.com/images/media/meals/xxyupu1468262513.jpg', 'https://www.youtube.com/watch?v=4MpYuaJsvRw');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (7, 0, '연어', 'Salmon', '450g'), (7, 1, '올리브유', 'Olive oil', '1큰술'), (7, 2, '간장', 'Soy sauce', '2큰술'), (7, 3, '사케', 'Sake', '2큰술'), (7, 4, '꿀', 'Honey', '2큰술'), (7, 5, '참깨', 'Sesame seed', '4큰술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sweet', 7, '달콤짭짤한 소스가 과일 향 칵테일과 조화를 이룹니다.'), ('citrus', 7, '연어의 기름기를 산미가 가볍게 해 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (8, '52819', 'cajun-fish-tacos', '케이준 생선 타코', 'Cajun spiced fish tacos', '해산물', '멕시코', '케이준 양념으로 구운 흰살생선을 아보카도·살사와 함께 토르티야에 싼 타코.', '케이준 양념·카옌 페퍼·소금으로 생선을 고루 버무린다.
팬에서 노릇하게 10분 정도 익힌다.
사워크림·레몬·마늘로 드레싱을 만든다.
데운 토르티야에 생선·채소·살사·드레싱을 올린다.', 'https://www.themealdb.com/images/media/meals/uvuyxu1503067369.jpg', 'https://www.youtube.com/watch?v=N4EdUt0Ou48');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (8, 0, '케이준 양념', 'Cajun seasoning', '2큰술'), (8, 1, '카옌 페퍼', 'Cayenne pepper', '1작은술'), (8, 2, '흰살생선', 'White fish', '4토막'), (8, 3, '식용유', 'Vegetable oil', '1작은술'), (8, 4, '밀 토르티야', 'Flour tortilla', '8장'), (8, 5, '아보카도', 'Avocado', '1개'), (8, 6, '양상추', 'Little gem lettuce', '2포기'), (8, 7, '쪽파', 'Spring onions', '4대'), (8, 8, '살사', 'Salsa', '300ml'), (8, 9, '사워크림', 'Sour cream', '1통'), (8, 10, '레몬', 'Lemon', '1개'), (8, 11, '마늘', 'Garlic', '1쪽');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 8, '라임·데킬라 칵테일과 멕시코 요리의 정석 조합입니다.'), ('spicy', 8, '매콤한 양념을 매운 칵테일이 한층 살려 줍니다.'), ('tropical', 8, '아보카도와 살사가 열대 과일 향과 잘 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (9, '53151', 'paella', '파에야', 'Paella', '해산물', '스페인', '사프란 육수에 새우·홍합·오징어·초리소를 넣어 지은 스페인 쌀 요리.', '새우 머리·파슬리 줄기·셰리·물로 육수를 낸다.
홍합을 쪄서 입이 벌어지면 건지고 국물에 사프란을 우린다.
초리소·양파·마늘·오징어·토마토를 볶고 쌀을 넣어 코팅한다.
육수를 붓고 젓지 않고 익히다가 새우·홍합·콩을 올려 마무리한다.', 'https://www.themealdb.com/images/media/meals/9bl20p1763248192.jpg', 'https://www.youtube.com/watch?v=vNBuXsTY15E');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (9, 0, '올리브유', 'Olive oil', '3큰술'), (9, 1, '타이거 새우', 'Tiger prawns', '10마리'), (9, 2, '파슬리', 'Parsley', '1단'), (9, 3, '드라이 셰리', 'Dry sherry', '100ml'), (9, 4, '홍합', 'Mussels', '500g'), (9, 5, '사프란', 'Saffron', '한 꼬집'), (9, 6, '초리소', 'Chorizo', '150g'), (9, 7, '양파', 'Onion', '1개'), (9, 8, '마늘', 'Garlic', '3쪽'), (9, 9, '오징어', 'Squid', '1마리'), (9, 10, '토마토', 'Tomato', '2개'), (9, 11, '파에야용 쌀', 'Paella rice', '250g'), (9, 12, '잠두콩', 'Broad beans', '100g'), (9, 13, '레몬 껍질', 'Lemon zest', '1개 분량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 9, '해산물 쌀 요리에 시트러스 칵테일이 레몬 역할을 합니다.'), ('bitter', 9, '사프란과 초리소의 깊은 맛을 쌉쌀한 아페리티보가 받쳐 줍니다.'), ('sparkling', 9, '푸짐한 한 접시를 탄산이 가볍게 해 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (10, '53191', 'pad-thai', '팟타이', 'Pad Thai', '해산물', '태국', '쌀국수를 새우·숙주와 라임·피시 소스로 볶은 태국 국수.', '쌀국수를 끓는 물에 4분 불리고 찬물에 헹군다.
라임즙·카옌·설탕·피시 소스를 섞는다.
새우를 볶다가 쪽파·국수를 넣고 소스를 부어 버무린다.
숙주·땅콩·고수를 넣어 1분 더 볶고 라임을 곁들인다.', 'https://www.themealdb.com/images/media/meals/rg9ze01763479093.jpg', 'https://www.youtube.com/watch?v=F86GfZIph8o');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (10, 0, '쌀국수', 'Rice noodles', '125g'), (10, 1, '라임즙', 'Lime juice', '라임 3개 분량'), (10, 2, '카옌 페퍼', 'Cayenne pepper', '1/2작은술'), (10, 3, '흑설탕', 'Muscovado sugar', '2작은술'), (10, 4, '피시 소스', 'Fish sauce', '2큰술'), (10, 5, '식용유', 'Vegetable oil', '2큰술'), (10, 6, '타이거 새우', 'Tiger prawns', '200g'), (10, 7, '쪽파', 'Spring onions', '4대'), (10, 8, '숙주', 'Bean sprouts', '140g'), (10, 9, '땅콩', 'Peanuts', '25g'), (10, 10, '고수', 'Coriander', '한 줌'), (10, 11, '스위트 칠리 소스', 'Sweet chilli sauce', '곁들임');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('tropical', 10, '라임과 땅콩의 풍미가 열대 과일 칵테일과 잘 맞습니다.'), ('spicy', 10, '달고 매콤한 맛이 생강·고추 칵테일과 어울립니다.'), ('citrus', 10, '라임을 짜 먹는 요리라 시트러스 칵테일과 자연스럽게 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (11, '53194', 'tom-yum', '똠얌꿍', 'Tom yum soup with prawns', '해산물', '태국', '레몬그라스·갈랑갈·라임잎으로 맛을 낸 새콤매콤한 태국 새우 수프.', '물 1.3L에 채소·향신료·새우 머리·스톡을 넣고 20분 끓인다.
국물을 걸러 새우 머리를 버리고 다시 냄비에 붓는다.
버섯·라임잎을 넣어 3분 끓인다.
피시 소스·라임즙·코코넛 밀크·칠리 잼·새우를 넣고 익힌 뒤 고수를 올린다.', 'https://www.themealdb.com/images/media/meals/l50vz41763422681.jpg', 'https://www.youtube.com/watch?v=fvLcZg9gNnE');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (11, 0, '양파', 'Onion', '200g'), (11, 1, '토마토', 'Tomato', '150g'), (11, 2, '홍고추', 'Red chilli', '20g'), (11, 3, '갈랑갈', 'Galangal', '15g'), (11, 4, '레몬그라스', 'Lemongrass', '2줄기'), (11, 5, '킹 프론', 'King prawns', '250g'), (11, 6, '치킨 스톡', 'Chicken stock cube', '1개'), (11, 7, '느타리버섯', 'Oyster mushrooms', '120g'), (11, 8, '카피르 라임잎', 'Makrut lime leaves', '8장'), (11, 9, '피시 소스', 'Fish sauce', '25ml'), (11, 10, '라임즙', 'Lime juice', '25ml'), (11, 11, '코코넛 밀크', 'Coconut milk', '70ml'), (11, 12, '타이 칠리 잼', 'Thai chilli jam', '1큰술'), (11, 13, '고수', 'Coriander', '한 줌');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('spicy', 11, '맵고 신 국물에 매운 칵테일을 곁들이면 열기가 살아납니다.'), ('herbal', 11, '레몬그라스 향이 허브 칵테일과 잘 겹칩니다.'), ('citrus', 11, '라임 산미가 시트러스 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (12, '53133', 'asado', '아사도', 'Asado', '소고기', '아르헨티나', '여러 부위의 소고기와 소시지를 장작불에 천천히 굽는 아르헨티나식 바비큐.', '장작을 태워 숯불을 만든다.
소고기에 소금을 넉넉히 뿌린다.
두꺼운 부위부터 불에서 먼 쪽에 올리고, 나중에 소시지를 더한다.
원하는 굽기로 익힌 뒤 10분 쉬게 하고 치미추리와 낸다.', 'https://www.themealdb.com/images/media/meals/kgfh3q1763075438.jpg', 'https://www.youtube.com/watch?v=q5f6Z6i1hQ8');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (12, 0, '소고기(여러 부위)', 'Mixed beef cuts', '2kg'), (12, 1, '초리소', 'Chorizo', '4개'), (12, 2, '모르시야(블러드 소시지)', 'Morcilla', '2개'), (12, 3, '소금', 'Salt', '적당량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('smoky', 12, '장작 향이 스모키한 위스키 칵테일과 잘 어울립니다.'), ('strong', 12, '진한 고기 맛은 도수 높은 칵테일이 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (13, '53136', 'choripan', '초리판', 'Choripán', '돼지고기', '아르헨티나', '구운 초리소를 빵에 끼우고 치미추리를 듬뿍 얹은 아르헨티나 길거리 음식.', '초리소를 중불에서 10~15분 굽는다.
빵을 갈라 그릴에 살짝 굽는다.
초리소를 길게 갈라 빵에 넣는다.
치미추리를 듬뿍 올려 뜨거울 때 먹는다.', 'https://www.themealdb.com/images/media/meals/5i25sg1763075353.jpg', 'https://www.youtube.com/watch?v=FNrU5mQKFOE');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (13, 0, '초리소', 'Chorizo', '4개'), (13, 1, '바게트', 'Crusty bread', '4개'), (13, 2, '치미추리 소스', 'Chimichurri sauce', '적당량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('smoky', 13, '구운 소시지 향이 스모키한 칵테일과 어울립니다.'), ('herbal', 13, '치미추리의 허브 향이 허브 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (14, '53264', 'smoky-chicken-skewers', '스모키 닭꼬치', 'Smoky chicken skewers', '닭고기', '튀르키예', '훈제 파프리카·커민·펜넬로 양념해 구운 닭다리살 꼬치.', '닭고기를 3cm 크기로 썬다.
올리브유·향신료·마늘·식초에 버무려 재운다.
꼬치에 2~3조각씩 꿴다.
달군 팬에 한 면당 3~4분씩 굽는다.', 'https://www.themealdb.com/images/media/meals/3um6il1763794322.jpg', 'https://www.youtube.com/watch?v=vNDTGF4ppu8');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (14, 0, '닭다리살', 'Chicken thighs', '6조각'), (14, 1, '올리브유', 'Olive oil', '2큰술'), (14, 2, '펜넬 씨', 'Fennel seeds', '1작은술'), (14, 3, '커민 가루', 'Ground cumin', '1작은술'), (14, 4, '훈제 파프리카', 'Smoked paprika', '1작은술'), (14, 5, '마늘', 'Garlic', '1쪽'), (14, 6, '레드 와인 식초', 'Red wine vinegar', '1작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('smoky', 14, '훈제 파프리카 향이 스모키한 칵테일과 겹칩니다.'), ('citrus', 14, '짭짤한 꼬치에 상큼한 칵테일이 잘 맞습니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (15, '53105', 'smoky-bbq-chicken', '스모키 바비큐 치킨', 'Spiced smoky barbecued chicken', '닭고기', '호주', '커리 양념에 재운 닭을 허브 위에 올려 훈연하듯 구운 바비큐.', '마늘·레몬·커리 가루·고춧가루·올리브유로 양념을 만든다.
닭을 양념에 버무린다.
달군 바비큐 그릴에 허브를 깔고 닭을 올려 뚜껑을 덮고 10분 굽는다.
뒤집어 20~30분 더 그을리며 익힌다.', 'https://www.themealdb.com/images/media/meals/a08uqk1761848682.jpg', NULL);
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (15, 0, '마늘', 'Garlic', '2쪽'), (15, 1, '레몬(즙·껍질)', 'Lemon', '1개'), (15, 2, '커리 가루', 'Curry powder', '2큰술'), (15, 3, '고춧가루', 'Chilli flakes', '한 꼬집'), (15, 4, '올리브유', 'Olive oil', '3큰술'), (15, 5, '닭다리살', 'Chicken thighs', '12조각'), (15, 6, '로즈메리', 'Rosemary', '2단'), (15, 7, '타임', 'Thyme', '2단'), (15, 8, '월계수 잎', 'Bay leaves', '2장');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('smoky', 15, '허브 훈연 향이 스모키 칵테일과 어울립니다.'), ('spicy', 15, '커리 향신료가 매콤한 칵테일과 잘 맞습니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (16, '53013', 'big-mac', '빅맥 스타일 버거', 'Big Mac', '소고기', '미국', '얇은 패티 두 장과 특제 소스를 넣은 3단 버거.', '소스 재료를 섞어 차갑게 둔다.
소고기를 4등분해 지름 15cm로 얇게 편다.
센 불에 패티를 한 면당 1~2분씩 굽는다.
빵을 3단으로 썰어 굽고 소스·채소·치즈·패티를 쌓는다.', 'https://www.themealdb.com/images/media/meals/urzj1d1587670726.jpg', 'https://www.youtube.com/watch?v=C5J39YnnPsg');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (16, 0, '다진 소고기', 'Minced beef', '400g'), (16, 1, '올리브유', 'Olive oil', '2큰술'), (16, 2, '참깨 버거빵', 'Sesame burger buns', '2개'), (16, 3, '양파', 'Onion', '약간'), (16, 4, '양상추', 'Iceberg lettuce', '1/4통'), (16, 5, '치즈', 'Cheese', '2장'), (16, 6, '딜 피클', 'Dill pickles', '2개'), (16, 7, '마요네즈', 'Mayonnaise', '1컵'), (16, 8, '화이트 와인 식초', 'White wine vinegar', '2작은술'), (16, 9, '머스터드', 'Mustard', '2작은술'), (16, 10, '어니언 솔트', 'Onion salt', '1½작은술'), (16, 11, '마늘 가루', 'Garlic powder', '1½작은술'), (16, 12, '파프리카 가루', 'Paprika', '1/2작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sparkling', 16, '기름진 버거에 하이볼의 탄산이 잘 어울립니다.'), ('strong', 16, '진한 맛을 버번 칵테일이 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (17, '52904', 'beef-bourguignon', '뵈프 부르기뇽', 'Beef Bourguignon', '소고기', '프랑스', '소고기를 레드 와인에 오래 끓인 프랑스 부르고뉴 지방의 스튜.', '소고기를 나눠 겉면을 노릇하게 지진다.
같은 냄비에 베이컨·샬롯·버섯·마늘을 볶고 토마토 퓌레를 넣는다.
고기를 다시 넣고 레드 와인과 물을 부어 오래 뭉근히 끓인다.
셀러리악 퓌레와 함께 낸다.', 'https://www.themealdb.com/images/media/meals/vtqxtu1511784197.jpg', 'https://www.youtube.com/watch?v=SQnr4Z-7rok');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (17, 0, '거위 기름', 'Goose fat', '3작은술'), (17, 1, '소 사태', 'Beef shin', '600g'), (17, 2, '베이컨', 'Bacon', '100g'), (17, 3, '샬롯', 'Shallots', '350g'), (17, 4, '양송이', 'Chestnut mushroom', '250g'), (17, 5, '마늘', 'Garlic', '2쪽'), (17, 6, '부케 가르니', 'Bouquet garni', '1개'), (17, 7, '토마토 퓌레', 'Tomato puree', '1큰술'), (17, 8, '레드 와인', 'Red wine', '750ml'), (17, 9, '셀러리악', 'Celeriac', '600g'), (17, 10, '올리브유', 'Olive oil', '2큰술'), (17, 11, '타임·로즈메리', 'Thyme & rosemary', '몇 줄기'), (17, 12, '월계수 잎', 'Bay leaf', '2장'), (17, 13, '카다멈', 'Cardamom', '4개');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('strong', 17, '묵직한 스튜는 맨해튼 같은 진한 칵테일과 어울립니다.'), ('bitter', 17, '와인 소스의 깊은 맛을 쌉쌀한 베르무트가 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (18, '53032', 'tonkatsu', '돈가스', 'Tonkatsu pork', '돼지고기', '일본', '빵가루를 입혀 튀긴 돼지 등심과 새콤달콤한 돈가스 소스.', '등심의 지방을 떼고 1cm 두께로 두드려 편다.
밀가루→달걀→빵가루 순서로 입힌다.
180℃ 기름에 노릇하게 튀긴다.
케첩·우스터·굴 소스·설탕을 섞은 소스와 낸다.', 'https://www.themealdb.com/images/media/meals/lwsnkl1604181187.jpg', 'https://www.youtube.com/watch?v=aASr5x0d3Ys');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (18, 0, '돼지 등심', 'Pork chops', '4장'), (18, 1, '밀가루', 'Flour', '100g'), (18, 2, '달걀', 'Eggs', '2개'), (18, 3, '빵가루', 'Breadcrumbs', '100g'), (18, 4, '식용유', 'Vegetable oil', '튀김용'), (18, 5, '케첩', 'Tomato ketchup', '2큰술'), (18, 6, '우스터 소스', 'Worcestershire sauce', '2큰술'), (18, 7, '굴 소스', 'Oyster sauce', '1큰술'), (18, 8, '설탕', 'Caster sugar', '2큰술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sparkling', 18, '바삭한 튀김엔 탄산 하이볼이 제격입니다.'), ('citrus', 18, '기름진 맛을 레몬 칵테일이 산뜻하게 정리해 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (19, '52831', 'chicken-karaage', '치킨 가라아게', 'Chicken Karaage', '닭고기', '일본', '생강·간장에 재운 닭고기를 감자 전분으로 튀긴 일본식 닭튀김.', '생강·마늘·간장·사케·설탕에 닭을 1시간 이상 재운다.
감자 전분을 고루 묻힌다.
180℃ 기름에 겉이 갈색이 될 때까지 튀긴다.
한 번 더 튀기면 오래 바삭하다. 레몬을 곁들인다.', 'https://www.themealdb.com/images/media/meals/tyywsw1505930373.jpg', 'https://www.youtube.com/watch?v=XivddFddthc');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (19, 0, '닭다리살(뼈 없는 것)', 'Boneless chicken', '450g'), (19, 1, '생강', 'Ginger', '1큰술'), (19, 2, '마늘', 'Garlic', '1쪽'), (19, 3, '간장', 'Soy sauce', '2큰술'), (19, 4, '사케', 'Sake', '1큰술'), (19, 5, '설탕', 'Sugar', '2작은술'), (19, 6, '감자 전분', 'Potato starch', '1/3컵'), (19, 7, '식용유', 'Vegetable oil', '튀김용'), (19, 8, '레몬', 'Lemon', '곁들임');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sparkling', 19, '가라아게와 하이볼은 일본 이자카야의 기본 조합입니다.'), ('citrus', 19, '레몬을 짜 먹는 요리라 시트러스 칵테일이 잘 맞습니다.'), ('spicy', 19, '생강 향이 진저 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (20, '52813', 'kentucky-fried-chicken', '켄터키 프라이드치킨', 'Kentucky Fried Chicken', '닭고기', '미국', '열한 가지 향신료를 섞은 튀김옷으로 튀긴 미국식 프라이드치킨.', '향신료를 모두 섞어 밀가루·설탕·소금과 합친다.
닭을 달걀 흰자에 담갔다가 가루를 꾹꾹 눌러 묻힌다.
5분 두어 튀김옷을 말린다.
175℃ 기름에 12~15분 튀기고 기름을 뺀다.', 'https://www.themealdb.com/images/media/meals/40r49m1763197022.jpg', 'https://www.youtube.com/watch?v=PTUxCvCz8Bc');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (20, 0, '닭', 'Chicken', '1마리'), (20, 1, '식용유', 'Oil', '튀김용'), (20, 2, '달걀 흰자', 'Egg white', '1개'), (20, 3, '밀가루', 'Flour', '1½컵'), (20, 4, '흑설탕', 'Brown sugar', '1큰술'), (20, 5, '소금', 'Salt', '1큰술'), (20, 6, '파프리카 가루', 'Paprika', '1큰술'), (20, 7, '향신료 믹스(어니언 솔트·칠리·후추·셀러리 솔트·세이지·마늘·올스파이스·오레가노·바질·마조람)', 'Spice mix', '각 1/2~2작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sparkling', 20, '치킨엔 역시 시원한 탄산입니다.'), ('strong', 20, '짭짤한 치킨을 버번 칵테일이 묵직하게 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (21, '52935', 'steak-diane', '스테이크 다이앤', 'Steak Diane', '소고기', '프랑스', '구운 안심에 브랜디로 플람베한 버섯 크림소스를 곁들인 요리.', '안심에 소금·후추를 뿌려 원하는 굽기로 구워 둔다.
육수를 1/2컵이 될 때까지 졸인다.
버터에 마늘·샬롯·버섯을 볶고 브랜디로 플람베한다.
졸인 육수·크림·머스터드·우스터 소스를 넣어 소스를 만들고 스테이크에 붓는다.', 'https://www.themealdb.com/images/media/meals/vussxq1511882648.jpg', 'https://www.youtube.com/watch?v=9rWZNHkrsNg');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (21, 0, '카놀라유', 'Canola oil', '2큰술'), (21, 1, '소 안심', 'Beef fillet', '4조각'), (21, 2, '소고기 육수', 'Beef stock', '1½컵'), (21, 3, '버터', 'Butter', '2큰술'), (21, 4, '마늘', 'Garlic', '2쪽'), (21, 5, '샬롯', 'Shallot', '1개'), (21, 6, '버섯', 'Mushrooms', '110g'), (21, 7, '브랜디', 'Brandy', '1/4컵'), (21, 8, '생크림', 'Heavy cream', '1/4컵'), (21, 9, '디종 머스터드', 'Dijon mustard', '1큰술'), (21, 10, '우스터 소스', 'Worcestershire sauce', '1큰술'), (21, 11, '파슬리·차이브', 'Parsley & chives', '1큰술씩');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('strong', 21, '브랜디 소스는 도수 높은 클래식 칵테일과 잘 맞습니다.'), ('creamy', 21, '크림소스가 부드러운 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (22, '52858', 'new-york-cheesecake', '뉴욕 치즈케이크', 'New York cheesecake', '디저트', '미국', '크림치즈를 듬뿍 넣고 사워크림을 얹어 구운 진한 치즈케이크.', '버터와 비스킷 가루로 바닥을 만들어 10분 굽는다.
크림치즈에 설탕·밀가루·레몬즙·달걀·사워크림을 차례로 섞는다.
높은 온도에서 10분, 낮춰서 천천히 구운 뒤 식힌다.
사워크림 토핑을 얹어 하룻밤 차갑게 굳힌다.', 'https://www.themealdb.com/images/media/meals/swttys1511385853.jpg', 'https://www.youtube.com/watch?v=tspdJ6hxqnc');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (22, 0, '버터', 'Butter', '85g'), (22, 1, '크림치즈', 'Cream cheese', '900g'), (22, 2, '설탕', 'Caster sugar', '250g'), (22, 3, '밀가루', 'Plain flour', '3큰술'), (22, 4, '레몬즙', 'Lemon juice', '1½작은술'), (22, 5, '달걀', 'Eggs', '3개'), (22, 6, '사워크림', 'Sour cream', '400ml'), (22, 7, '비스킷 가루', 'Biscuit crumbs', '적당량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sweet', 22, '디저트 칵테일과 함께하면 달콤함이 겹쳐 풍성해집니다.'), ('coffee', 22, '커피 칵테일의 쌉쌀함이 진한 치즈 맛을 잡아 줍니다.'), ('creamy', 22, '크림 칵테일과 부드러운 질감이 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (23, '52776', 'chocolate-gateau', '초콜릿 가토', 'Chocolate Gateau', '디저트', '프랑스', '녹인 초콜릿을 듬뿍 넣어 촉촉하게 구운 프랑스식 초콜릿 케이크.', '오븐을 180℃로 예열하고 틀에 종이를 깐다.
초콜릿을 중탕으로 녹인다.
버터·설탕을 크림처럼 섞고 달걀을 하나씩 넣는다.
밀가루·초콜릿·우유를 섞어 틀에 붓고 50~55분 굽는다.', 'https://www.themealdb.com/images/media/meals/tqtywx1468317395.jpg', 'https://www.youtube.com/watch?v=dsJtgmAhFF4');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (23, 0, '다크 초콜릿', 'Plain chocolate', '250g'), (23, 1, '버터', 'Butter', '175g'), (23, 2, '우유', 'Milk', '2큰술'), (23, 3, '달걀', 'Eggs', '5개'), (23, 4, '설탕', 'Granulated sugar', '175g'), (23, 5, '밀가루', 'Flour', '125g');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('coffee', 23, '초콜릿과 커피 칵테일은 실패 없는 조합입니다.'), ('sweet', 23, '달콤한 디저트 칵테일과 함께 즐기기 좋습니다.'), ('strong', 23, '진한 초콜릿을 위스키·브랜디 칵테일이 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (24, '53153', 'churros', '추로스', 'Churros', '디저트', '스페인', '반죽을 길게 짜서 튀기고 시나몬 설탕을 묻혀 초콜릿 소스에 찍어 먹는 디저트.', '끓는 물 300ml에 버터·바닐라를 넣고 밀가루·베이킹파우더에 부어 반죽한다.
초콜릿·크림·우유·시럽을 녹여 소스를 만든다.
반죽을 짤주머니로 짜 기름에 노릇하게 튀긴다.
시나몬 설탕을 묻히고 초콜릿 소스와 낸다.', 'https://www.themealdb.com/images/media/meals/nxnny61763250596.jpg', 'https://www.youtube.com/watch?v=453mpKHVaBs');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (24, 0, '버터', 'Butter', '50g'), (24, 1, '바닐라 익스트랙', 'Vanilla extract', '1작은술'), (24, 2, '밀가루', 'Plain flour', '250g'), (24, 3, '베이킹파우더', 'Baking powder', '1작은술'), (24, 4, '해바라기유', 'Sunflower oil', '1L'), (24, 5, '다크 초콜릿', 'Dark chocolate', '200g'), (24, 6, '더블 크림', 'Double cream', '100ml'), (24, 7, '우유', 'Milk', '100ml'), (24, 8, '골든 시럽', 'Golden syrup', '3큰술'), (24, 9, '설탕', 'Caster sugar', '100g'), (24, 10, '시나몬', 'Cinnamon', '2작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('coffee', 24, '추로스와 커피는 스페인의 아침 조합 그대로입니다.'), ('sweet', 24, '달콤한 칵테일과 함께 디저트로 즐기기 좋습니다.'), ('creamy', 24, '크림 칵테일과 따뜻한 초콜릿 소스가 잘 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (25, '53148', 'crema-catalana', '크레마 카탈라나', 'Crema Catalana', '디저트', '스페인', '시트러스·시나몬 향 커스터드 위 설탕을 캐러멜화한 카탈루냐 디저트.', '우유·크림·시나몬·과일 껍질을 데워 30분 우린다.
노른자·설탕·전분을 하얗게 될 때까지 젓는다.
우린 우유를 부어 약불에서 걸쭉하게 익히고 그릇에 담아 식힌다.
먹기 직전 설탕을 뿌려 토치로 캐러멜화한다.', 'https://www.themealdb.com/images/media/meals/x73ll91763247842.jpg', 'https://www.youtube.com/watch?v=5aw5Ba0PCa0');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (25, 0, '우유', 'Milk', '400ml'), (25, 1, '더블 크림', 'Double cream', '150ml'), (25, 2, '시나몬 스틱', 'Cinnamon stick', '1개'), (25, 3, '오렌지 껍질', 'Orange zest', '1개 분량'), (25, 4, '레몬 껍질', 'Lemon zest', '1개 분량'), (25, 5, '달걀노른자', 'Egg yolks', '7개'), (25, 6, '설탕', 'Caster sugar', '100g + 6큰술'), (25, 7, '옥수수 전분', 'Corn flour', '45g');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 25, '커스터드의 시트러스 향이 오렌지 칵테일과 이어집니다.'), ('sweet', 25, '캐러멜 향이 달콤한 칵테일과 잘 맞습니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (26, '53046', 'pastel-de-nata', '에그타르트(파스텔 드 나타)', 'Portuguese custard tarts', '디저트', '포르투갈', '바삭한 퍼프 페이스트리에 바닐라 커스터드를 채워 구운 포르투갈 에그타르트.', '페이스트리를 말아 24조각으로 썰고 틀에 눌러 담는다.
설탕 시럽에 레몬 껍질·시나몬을 넣어 끓인다.
달걀·노른자·전분·우유·바닐라로 커스터드를 만들고 시럽을 섞는다.
틀에 채워 높은 온도에서 윗면이 그을리도록 굽는다.', 'https://www.themealdb.com/images/media/meals/vmz7gl1614350221.jpg', 'https://www.youtube.com/watch?v=lWLCxui1Mw8');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (26, 0, '퍼프 페이스트리', 'Puff pastry', '375g'), (26, 1, '밀가루·슈거파우더', 'Flour & icing sugar', '2큰술씩'), (26, 2, '설탕', 'Caster sugar', '250g'), (26, 3, '레몬 껍질', 'Lemon zest', '2조각'), (26, 4, '시나몬 스틱', 'Cinnamon stick', '1개'), (26, 5, '달걀', 'Eggs', '2개'), (26, 6, '달걀노른자', 'Egg yolks', '4개'), (26, 7, '옥수수 전분', 'Corn flour', '50g'), (26, 8, '우유', 'Whole milk', '500ml'), (26, 9, '바닐라 빈', 'Vanilla pod', '1개');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sweet', 26, '달콤한 커스터드가 디저트 칵테일과 어울립니다.'), ('coffee', 26, '에그타르트에 커피 칵테일을 곁들이면 카페 같은 조합이 됩니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (27, '52909', 'tarte-tatin', '타르트 타탱', 'Tarte Tatin', '디저트', '프랑스', '캐러멜에 졸인 사과 위에 페이스트리를 덮어 구운 뒤 뒤집어 내는 타르트.', '페이스트리를 24cm 원형으로 잘라 얼려 둔다.
사과를 껍질 벗겨 4등분한다.
설탕을 캐러멜로 녹이고 버터·사과를 넣어 졸인다.
페이스트리를 덮어 굽고 뒤집어 크렘 프레슈와 낸다.', 'https://www.themealdb.com/images/media/meals/ryspuw1511786688.jpg', 'https://www.youtube.com/watch?v=8xDM8U6h9Pw');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (27, 0, '퍼프 페이스트리', 'Puff pastry', '300g'), (27, 1, '밀가루', 'Plain flour', '덧가루'), (27, 2, '사과', 'Apples', '6개'), (27, 3, '설탕', 'Caster sugar', '100g'), (27, 4, '버터', 'Butter', '85g'), (27, 5, '크렘 프레슈', 'Creme fraiche', '곁들임');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sweet', 27, '캐러멜 사과가 달콤한 칵테일과 잘 맞습니다.'), ('strong', 27, '브랜디·버번 칵테일이 캐러멜 향을 깊게 합니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (28, '52859', 'key-lime-pie', '키 라임 파이', 'Key Lime Pie', '디저트', '미국', '비스킷 바닥에 새콤한 라임 커스터드를 채운 미국 플로리다식 파이.', '비스킷을 부숴 녹인 버터와 섞고 틀에 눌러 10분 굽는다.
노른자를 1분 휘핑하고 연유를 넣어 3분 더 휘핑한다.
라임 껍질·즙을 넣어 바닥에 붓고 15분 굽는다.
식혀서 휘핑크림과 라임 조각을 올린다.', 'https://www.themealdb.com/images/media/meals/qpqtuu1511386216.jpg', 'https://www.youtube.com/watch?v=q4Rz7tUkX9A');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (28, 0, '다이제스티브 비스킷', 'Digestive biscuits', '300g'), (28, 1, '버터', 'Butter', '150g'), (28, 2, '연유', 'Condensed milk', '400g'), (28, 3, '달걀노른자', 'Egg yolks', '3개'), (28, 4, '라임', 'Lime', '4개 + 장식용'), (28, 5, '더블 크림', 'Double cream', '300ml'), (28, 6, '슈거파우더', 'Icing sugar', '1큰술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('citrus', 28, '라임 파이와 라임 칵테일은 같은 산미로 이어집니다.'), ('tropical', 28, '열대 칵테일의 과일 향과 라임이 잘 맞습니다.'), ('sweet', 28, '달콤새콤한 디저트 칵테일과 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (29, '53417', 'pa-amb-tomaquet', '판 콘 토마테', 'Pa Amb Tomàquet (Bread with Tomato)', '채식', '스페인', '구운 빵에 마늘과 토마토를 문지르고 올리브유를 뿌린 카탈루냐식 토마토 빵.', '빵을 바삭하게 굽는다.
자른 마늘을 빵 위에 문지른다.
반으로 자른 토마토를 빵에 문질러 즙을 묻힌다.
올리브유와 소금을 뿌린다.', 'https://www.themealdb.com/images/media/meals/lz9rw91779733434.jpg', 'https://www.youtube.com/watch?v=nFoQ5K-7_24');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (29, 0, '빵', 'Bread', '2조각'), (29, 1, '마늘', 'Garlic', '2쪽'), (29, 2, '토마토', 'Tomato', '3개'), (29, 3, '엑스트라 버진 올리브유', 'Extra virgin olive oil', '약간'), (29, 4, '바다 소금', 'Sea salt', '적당량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 29, '가벼운 타파스는 쌉쌀한 아페리티보와 식전 조합으로 좋습니다.'), ('sparkling', 29, '산뜻한 탄산 칵테일과 가볍게 즐기기 좋습니다.'), ('herbal', 29, '올리브유와 허브 칵테일이 잘 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (30, '53176', 'tomato-bread-jamon', '하몽 토마토 브레드', 'Spanish tomato bread with jamón Serrano', '돼지고기', '스페인', '토마토 토핑을 올린 바게트에 하몽 세라노를 얹은 타파스.', '다진 토마토·마늘·올리브유·소금·후추를 섞어 차갑게 둔다.
바게트를 굽는다.
토마토 토핑을 올린다.
하몽을 찢어 한 조각씩 얹는다.', 'https://www.themealdb.com/images/media/meals/hsp1fo1763327867.jpg', 'https://www.youtube.com/watch?v=OG9zuXJht7I');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (30, 0, '토마토', 'Tomato', '4개'), (30, 1, '마늘', 'Garlic', '1쪽'), (30, 2, '올리브유', 'Olive oil', '3큰술'), (30, 3, '소금·후추', 'Salt & pepper', '한 꼬집씩'), (30, 4, '바게트', 'Baguette', '20조각'), (30, 5, '하몽 세라노', 'Serrano ham', '5장');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 30, '짭짤한 하몽과 캄파리·베르무트 칵테일이 잘 맞습니다.'), ('sparkling', 30, '스프리츠 같은 탄산 칵테일과 타파스는 기본 조합입니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (31, '53172', 'patatas-bravas', '파타타스 브라바스', 'Patatas bravas', '채식', '스페인', '바삭하게 구운 감자에 매콤한 토마토 브라바 소스를 곁들인 타파스.', '양파를 5분 볶고 마늘·토마토·퓌레·향신료를 넣어 10분 끓인다.
감자를 깍둑썰어 올리브유에 버무린다.
200℃ 오븐에서 바삭하게 굽는다.
소스를 끼얹고 파슬리를 뿌린다.', 'https://www.themealdb.com/images/media/meals/bvg8sn1763298713.jpg', 'https://www.youtube.com/watch?v=2Hup2nypG2w');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (31, 0, '올리브유', 'Olive oil', '5큰술'), (31, 1, '양파', 'Onion', '1개'), (31, 2, '마늘', 'Garlic', '2쪽'), (31, 3, '토마토 통조림', 'Tinned tomatoes', '225g'), (31, 4, '토마토 퓌레', 'Tomato puree', '1큰술'), (31, 5, '파프리카 가루', 'Paprika', '2작은술'), (31, 6, '칠리 파우더', 'Chilli powder', '한 꼬집'), (31, 7, '설탕', 'Sugar', '한 꼬집'), (31, 8, '파슬리', 'Parsley', '약간'), (31, 9, '감자', 'Potatoes', '900g');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 31, '매콤한 타파스와 쌉쌀한 아페리티보가 식욕을 돋웁니다.'), ('spicy', 31, '매운 소스를 생강·고추 칵테일이 받쳐 줍니다.'), ('sparkling', 31, '감자튀김류에는 탄산 칵테일이 잘 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (32, '53179', 'ham-croquetas', '하몽 크로케타', 'Ham croquetas', '돼지고기', '스페인', '하몽을 넣은 부드러운 베샤멜 속을 빵가루로 감싸 튀긴 크로켓.', '올리브유에 리크를 볶고 하몽·밀가루를 넣어 5분 볶는다.
데운 우유·육수를 조금씩 부어 되직한 베샤멜을 만든다.
식혀 굳힌 반죽을 빚어 밀가루·달걀·빵가루를 입힌다.
기름에 노릇하게 튀긴다.', 'https://www.themealdb.com/images/media/meals/6dpa7m1763331105.jpg', 'https://www.youtube.com/shorts/nT8MGiWldHk');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (32, 0, '밀가루', 'Plain flour', '135g'), (32, 1, '달걀', 'Eggs', '2개'), (32, 2, '빵가루', 'Breadcrumbs', '75g'), (32, 3, '해바라기유', 'Sunflower oil', '튀김용'), (32, 4, '올리브유', 'Extra virgin olive oil', '4큰술'), (32, 5, '대파(리크)', 'Leek', '1/2대'), (32, 6, '하몽 이베리코', 'Jamón ibérico', '70g'), (32, 7, '채소 육수', 'Vegetable stock', '75ml'), (32, 8, '우유', 'Milk', '330ml'), (32, 9, '넛맥', 'Nutmeg', '약간');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 32, '짭짤한 크로케타는 네그로니 같은 쌉쌀한 칵테일과 어울립니다.'), ('sparkling', 32, '튀김의 기름기를 탄산이 씻어 줍니다.'), ('creamy', 32, '크리미한 속이 부드러운 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (33, '53559', 'baked-brie-sorrel-jam', '소렐 잼 구운 브리', 'Baked brie with sorrel jam', '애피타이저', '카리브', '퍼프 페이스트리로 감싼 브리 치즈에 카리브식 소렐(히비스커스) 잼을 곁들여 구운 요리.', '소렐·설탕·향신료·물을 끓여 걸쭉한 잼을 만든다.
브리 윗면 껍질을 다듬고 잼을 올린다.
페이스트리로 감싸고 달걀물을 바른다.
노릇하게 구워 남은 잼과 낸다.', 'https://www.themealdb.com/images/media/meals/fg7d641784666908.jpg', NULL);
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (33, 0, '말린 소렐(히비스커스)', 'Dried sorrel', '1컵'), (33, 1, '흑설탕', 'Brown sugar', '2컵'), (33, 2, '생강 가루', 'Ground ginger', '1작은술'), (33, 3, '시나몬', 'Cinnamon', '1/4컵'), (33, 4, '바닐라 빈', 'Vanilla pod', '1개'), (33, 5, '오렌지 껍질', 'Orange zest', '1개 분량'), (33, 6, '달걀', 'Egg', '1개'), (33, 7, '퍼프 페이스트리', 'Puff pastry', '1장'), (33, 8, '브리 치즈', 'Brie', '900g');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('creamy', 33, '녹은 브리가 부드러운 크림 칵테일과 어울립니다.'), ('sweet', 33, '새콤달콤한 잼이 과일 칵테일과 이어집니다.'), ('sparkling', 33, '진한 치즈를 탄산이 가볍게 해 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (34, '53269', 'hummus', '후무스', 'Hummus', '사이드', '튀르키예', '병아리콩·타히니·요거트를 곱게 간 중동식 딥.', '병아리콩 국물은 따로 받아 둔다.
병아리콩·타히니·마늘·요거트를 곱게 간다.
콩 국물을 한 큰술씩 넣어 농도를 맞춘다.
레몬즙과 소금으로 간한다.', 'https://www.themealdb.com/images/media/meals/gpon5u1763801180.jpg', 'https://www.youtube.com/watch?v=EsZFJEjANiA');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (34, 0, '병아리콩(통조림)', 'Chickpeas', '400g'), (34, 1, '타히니', 'Tahini paste', '1큰술'), (34, 2, '마늘', 'Garlic', '1쪽'), (34, 3, '그릭 요거트', 'Greek yogurt', '3큰술'), (34, 4, '레몬즙', 'Lemon', '1/2개 분량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('herbal', 34, '고소한 후무스가 허브·진 칵테일과 담백하게 어울립니다.'), ('citrus', 34, '레몬 향 딥이 시트러스 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (35, '53266', 'falafel', '팔라펠', 'Falafel', '채식', '튀르키예', '병아리콩과 향신료를 으깨 빚어 지진 중동식 채식 패티.', '양파·마늘을 5분 볶는다.
병아리콩·향신료와 함께 곱게 으깬다.
파슬리·달걀을 섞어 6개 패티로 빚는다.
기름에 앞뒤로 노릇하게 지진다.', 'https://www.themealdb.com/images/media/meals/u5e9qq1763795441.jpg', 'https://www.youtube.com/watch?v=NZcWedPKysk');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (35, 0, '해바라기유', 'Sunflower oil', '2큰술'), (35, 1, '양파', 'Onion', '1개'), (35, 2, '마늘', 'Garlic', '1쪽'), (35, 3, '병아리콩', 'Chickpeas', '400g'), (35, 4, '커민 가루', 'Ground cumin', '1작은술'), (35, 5, '코리앤더 가루', 'Ground coriander', '1작은술'), (35, 6, '파슬리', 'Parsley', '한 줌'), (35, 7, '달걀', 'Egg', '1개');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('herbal', 35, '허브와 향신료가 진·민트 칵테일과 잘 어울립니다.'), ('citrus', 35, '담백한 팔라펠에 상큼한 칵테일이 생기를 더합니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (36, '53014', 'margherita-pizza', '마르게리타 피자', 'Pizza Express Margherita', '기타', '이탈리아', '토마토·모차렐라·바질만 올린 기본 피자.', '미지근한 물에 설탕·이스트를 풀어 10~15분 발효한다.
밀가루·소금·올리브유와 섞어 반죽하고 부풀린다.
얇게 펴서 파사타·모차렐라·오레가노를 올린다.
230℃ 오븐에서 굽고 바질·후추를 올린다.', 'https://www.themealdb.com/images/media/meals/x0lk931587671540.jpg', 'https://www.youtube.com/watch?v=Mt5lgUZRoUg');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (36, 0, '물', 'Water', '150ml'), (36, 1, '설탕', 'Sugar', '1작은술'), (36, 2, '생이스트', 'Yeast', '15g'), (36, 3, '밀가루', 'Plain flour', '225g'), (36, 4, '소금', 'Salt', '1½작은술'), (36, 5, '올리브유', 'Olive oil', '약간'), (36, 6, '파사타(토마토 소스)', 'Passata', '80g'), (36, 7, '모차렐라', 'Mozzarella', '70g'), (36, 8, '오레가노', 'Oregano', '약간'), (36, 9, '바질', 'Basil', '잎 몇 장');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 36, '이탈리아 피자에는 네그로니·아메리카노가 제짝입니다.'), ('herbal', 36, '바질·오레가노 향이 허브 칵테일과 이어집니다.'), ('sparkling', 36, '치즈의 기름기를 탄산이 정리해 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (37, '52982', 'carbonara', '카르보나라', 'Spaghetti alla Carbonara', '파스타', '이탈리아', '달걀노른자·페코리노·베이컨으로 만드는 로마식 크림 없는 파스타.', '큰 냄비에 물을 끓인다.
베이컨을 잘게 썰고 치즈를 간다.
노른자에 치즈·후추를 섞는다.
삶은 면을 베이컨과 버무리고 불을 끈 뒤 노른자 소스를 섞는다.', 'https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg', 'https://www.youtube.com/watch?v=_T6jkRvhlkk');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (37, 0, '스파게티', 'Spaghetti', '320g'), (37, 1, '달걀노른자', 'Egg yolks', '6개'), (37, 2, '소금', 'Salt', '적당량'), (37, 3, '베이컨(판체타)', 'Bacon', '150g'), (37, 4, '페코리노 치즈', 'Pecorino', '50g'), (37, 5, '후추', 'Black pepper', '적당량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 37, '진한 노른자·치즈 맛을 쌉쌀한 칵테일이 깔끔하게 정리합니다.'), ('creamy', 37, '부드러운 소스가 크리미한 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (38, '52908', 'ratatouille', '라타투이', 'Ratatouille', '채식', '프랑스', '가지·애호박·파프리카·토마토를 허브와 뭉근히 익힌 프로방스 채소 스튜.', '가지·애호박·파프리카를 한입 크기로 썬다.
토마토는 데쳐 껍질을 벗기고 썬다.
채소를 각각 올리브유에 볶은 뒤 양파·마늘과 합친다.
토마토·식초·설탕을 넣어 뭉근히 익히고 바질을 올린다.', 'https://www.themealdb.com/images/media/meals/wrpwuu1511786491.jpg', 'https://www.youtube.com/watch?v=BFdQUgAFtGU');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (38, 0, '가지', 'Aubergine', '2개'), (38, 1, '애호박', 'Courgettes', '4개'), (38, 2, '노란 파프리카', 'Yellow pepper', '2개'), (38, 3, '토마토', 'Tomato', '4개'), (38, 4, '올리브유', 'Olive oil', '5큰술'), (38, 5, '바질', 'Basil', '1단'), (38, 6, '양파', 'Onion', '1개'), (38, 7, '마늘', 'Garlic', '3쪽'), (38, 8, '레드 와인 식초', 'Red wine vinegar', '1작은술'), (38, 9, '설탕', 'Sugar', '1작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('herbal', 38, '허브 채소 요리는 진·허브 칵테일과 잘 어울립니다.'), ('bitter', 38, '채소의 단맛을 베르무트 칵테일이 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (39, '52937', 'jerk-chicken', '저크 치킨과 라이스 앤 피스', 'Jerk chicken with rice & peas', '닭고기', '자메이카', '올스파이스·고추·라임으로 만든 저크 양념 치킨과 코코넛 콩밥.', '저크 양념 재료를 모두 갈아 걸쭉한 페이스트를 만든다.
닭을 양념에 재운다.
코코넛 밀크·콩·쌀·향신료로 밥을 짓는다.
닭을 그릴에 그을리도록 구워 밥과 낸다.', 'https://www.themealdb.com/images/media/meals/tytyxu1515363282.jpg', 'https://www.youtube.com/watch?v=qfchrS2D_v4');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (39, 0, '닭다리살', 'Chicken thighs', '12조각'), (39, 1, '라임', 'Lime', '1½개'), (39, 2, '쪽파', 'Spring onions', '2단'), (39, 3, '생강', 'Ginger', '1큰술'), (39, 4, '마늘', 'Garlic', '5쪽'), (39, 5, '양파', 'Onion', '1/2개'), (39, 6, '홍고추', 'Red chilli', '3개'), (39, 7, '타임', 'Thyme', '약간'), (39, 8, '간장', 'Soy sauce', '2큰술'), (39, 9, '식용유', 'Vegetable oil', '2큰술'), (39, 10, '흑설탕', 'Brown sugar', '3큰술'), (39, 11, '올스파이스', 'Allspice', '2큰술'), (39, 12, '바스마티 쌀', 'Basmati rice', '200g'), (39, 13, '코코넛 밀크', 'Coconut milk', '400g'), (39, 14, '강낭콩', 'Kidney beans', '800g');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('tropical', 39, '럼·파인애플 칵테일과 카리브 요리의 고향 조합입니다.'), ('spicy', 39, '매운 저크 양념을 진저 칵테일이 받쳐 줍니다.'), ('smoky', 39, '그을린 향이 다크 럼과 잘 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (40, '52806', 'tandoori-chicken', '탄두리 치킨', 'Tandoori chicken', '닭고기', '인도', '요거트·향신료에 재운 닭을 높은 온도에서 구운 인도 요리.', '레몬즙·파프리카·양파에 칼집 낸 닭을 10분 재운다.
요거트와 향신료를 섞어 닭에 붓고 1시간 이상 재운다.
석쇠에 올려 기름을 바른다.
높은 온도 그릴에서 그을리도록 굽는다.', 'https://www.themealdb.com/images/media/meals/qptpvt1487339892.jpg', 'https://www.youtube.com/watch?v=-CKvt1KNU74');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (40, 0, '레몬즙', 'Lemons', '2개 분량'), (40, 1, '파프리카 가루', 'Paprika', '4작은술'), (40, 2, '적양파', 'Red onions', '2개'), (40, 3, '닭다리살(껍질 없는 것)', 'Chicken thighs', '16조각'), (40, 4, '식용유', 'Vegetable oil', '약간'), (40, 5, '그릭 요거트', 'Greek yogurt', '300ml'), (40, 6, '생강', 'Ginger', '한 덩이'), (40, 7, '마늘', 'Garlic', '4쪽'), (40, 8, '가람 마살라', 'Garam masala', '3/4작은술'), (40, 9, '커민 가루', 'Ground cumin', '3/4작은술'), (40, 10, '칠리 파우더', 'Chilli powder', '1/2작은술'), (40, 11, '강황', 'Turmeric', '1/4작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('spicy', 40, '향신료 요리는 생강·고추 칵테일과 잘 맞습니다.'), ('citrus', 40, '레몬 향이 시트러스 칵테일과 이어집니다.'), ('tropical', 40, '망고·파인애플 칵테일이 매운맛을 달래 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (41, '52814', 'thai-green-curry', '태국 그린 커리', 'Thai Green Curry', '닭고기', '태국', '그린 커리 페이스트와 코코넛 밀크로 끓인 닭고기 커리.', '감자를 5분, 그린빈을 3분 삶아 둔다.
기름에 마늘을 볶고 커리 페이스트를 볶는다.
코코넛 밀크·피시 소스·설탕·닭고기를 넣어 익힌다.
감자·그린빈·라임잎·바질을 넣고 밥과 낸다.', 'https://www.themealdb.com/images/media/meals/sstssx1487349585.jpg', 'https://www.youtube.com/watch?v=LIbKVpBQKJI');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (41, 0, '햇감자', 'Potatoes', '225g'), (41, 1, '그린빈', 'Green beans', '100g'), (41, 2, '해바라기유', 'Sunflower oil', '1큰술'), (41, 3, '마늘', 'Garlic', '1쪽'), (41, 4, '그린 커리 페이스트', 'Thai green curry paste', '4작은술'), (41, 5, '코코넛 밀크', 'Coconut milk', '400ml'), (41, 6, '피시 소스', 'Fish sauce', '2작은술'), (41, 7, '설탕', 'Sugar', '1작은술'), (41, 8, '닭고기(뼈 없는 것)', 'Chicken', '450g'), (41, 9, '카피르 라임잎', 'Kaffir lime leaves', '2장'), (41, 10, '바질', 'Basil', '한 줌'), (41, 11, '밥', 'Rice', '곁들임');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('tropical', 41, '코코넛 커리는 열대 과일 칵테일과 잘 맞습니다.'), ('spicy', 41, '매콤한 커리를 진저 칵테일이 받쳐 줍니다.'), ('herbal', 41, '바질·라임잎 향이 허브 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (42, '53011', 'chicken-quinoa-greek-salad', '치킨 퀴노아 그릭 샐러드', 'Chicken Quinoa Greek Salad', '닭고기', '그리스', '퀴노아에 구운 닭가슴살·올리브·페타·민트를 곁들인 샐러드.', '퀴노아를 삶아 찬물에 헹군다.
버터·고추·마늘로 매콤한 버터를 만든다.
닭가슴살을 그릴 팬에 굽고 버터를 올린다.
퀴노아·채소·올리브·페타·민트·레몬즙을 버무려 닭과 낸다.', 'https://www.themealdb.com/images/media/meals/k29viq1585565980.jpg', 'https://www.youtube.com/watch?v=akcrkXYr61M');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (42, 0, '퀴노아', 'Quinoa', '225g'), (42, 1, '버터', 'Butter', '25g'), (42, 2, '홍고추', 'Red chilli', '1개'), (42, 3, '마늘', 'Garlic', '1쪽'), (42, 4, '닭가슴살', 'Chicken breast', '400g'), (42, 5, '올리브유', 'Olive oil', '2큰술'), (42, 6, '블랙 올리브', 'Black olives', '한 줌'), (42, 7, '적양파', 'Red onion', '1개'), (42, 8, '페타 치즈', 'Feta', '100g'), (42, 9, '민트', 'Mint', '약간'), (42, 10, '레몬즙', 'Lemon', '1/2개 분량');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('herbal', 42, '민트·올리브 향이 모히토·진 칵테일과 어울립니다.'), ('citrus', 42, '레몬 드레싱이 시트러스 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (43, '52946', 'kung-po-prawns', '궁보 새우', 'Kung Po Prawns', '해산물', '중국', '새우·땅콩·고추를 달콤짭짤한 소스로 볶은 쓰촨 요리.', '새우를 전분·간장에 10분 버무린다.
식초·간장·퓌레·설탕·물로 소스를 만든다.
센 불에 새우를 볶아 꺼낸다.
땅콩·고추·체스넛·마늘·생강을 볶고 새우와 소스를 넣어 버무린다.', 'https://www.themealdb.com/images/media/meals/1525873040.jpg', 'https://www.youtube.com/watch?v=ysiuZm9FIxs');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (43, 0, '새우', 'Prawns', '400g'), (43, 1, '간장', 'Soy sauce', '2큰술'), (43, 2, '토마토 퓌레', 'Tomato puree', '1작은술'), (43, 3, '옥수수 전분', 'Corn flour', '1작은술'), (43, 4, '설탕', 'Caster sugar', '1작은술'), (43, 5, '해바라기유', 'Sunflower oil', '2큰술'), (43, 6, '땅콩', 'Peanuts', '85g'), (43, 7, '건고추', 'Chilli', '3개'), (43, 8, '흑설탕', 'Brown sugar', '1큰술'), (43, 9, '마늘', 'Garlic', '6쪽'), (43, 10, '워터 체스넛', 'Water chestnut', '450g'), (43, 11, '생강', 'Ginger', '약간');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('spicy', 43, '매콤한 볶음 요리는 진저 칵테일과 잘 맞습니다.'), ('sweet', 43, '달콤짭짤한 소스가 과일 칵테일과 어울립니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (44, '53051', 'nasi-lemak', '나시 르막', 'Nasi lemak', '해산물', '말레이시아', '코코넛 밥에 멸치 삼발·땅콩·달걀·오이를 곁들인 말레이시아 국민 음식.', '코코넛 밀크·물·생강·월계수 잎으로 밥을 짓는다.
달걀을 삶아 반으로 자른다.
멸치·땅콩을 튀기고 양파·마늘·샬롯·고추로 삼발 소스를 만든다.
밥에 삼발·멸치·땅콩·달걀·오이를 곁들인다.', 'https://www.themealdb.com/images/media/meals/wai9bw1619788844.jpg', 'https://www.youtube.com/watch?v=IUIs4C86Ilo');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (44, 0, '코코넛 밀크', 'Coconut milk', '2컵'), (44, 1, '물', 'Water', '2컵'), (44, 2, '생강', 'Ginger', '1쪽'), (44, 3, '월계수 잎', 'Bay leaf', '1장'), (44, 4, '쌀', 'Rice', '2컵'), (44, 5, '달걀', 'Eggs', '4개'), (44, 6, '오이', 'Cucumber', '1개'), (44, 7, '땅콩', 'Peanuts', '1컵'), (44, 8, '멸치', 'Anchovy', '225g'), (44, 9, '식용유', 'Vegetable oil', '2큰술'), (44, 10, '양파', 'Onion', '1개'), (44, 11, '마늘', 'Garlic', '3쪽'), (44, 12, '샬롯', 'Shallots', '3개'), (44, 13, '칠리 파우더', 'Chilli powder', '2작은술'), (44, 14, '설탕', 'Sugar', '3큰술'), (44, 15, '타마린드 페이스트', 'Tamarind paste', '1/3컵');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('tropical', 44, '코코넛 밥과 열대 칵테일이 동남아 분위기를 살립니다.'), ('spicy', 44, '삼발의 매운맛을 진저 칵테일이 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (45, '53538', 'mango-tropical-salsa', '망고 트로피컬 살사', 'Mango Tropical Salsa', '사이드', '멕시코', '망고·아보카도·토마토를 라임즙으로 버무린 상큼한 살사.', '모든 재료를 잘게 썬다.
큰 그릇에 넣고 고루 섞는다.
15분 이상 차갑게 둔다.
손님이 오기 직전 버무려 나초 칩과 낸다.', 'https://www.themealdb.com/images/media/meals/ukeksq1784395551.jpg', NULL);
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (45, 0, '적양파', 'Red onion', '1/4컵'), (45, 1, '빨간 파프리카', 'Red pepper', '1/4컵'), (45, 2, '토마토', 'Tomato', '2½컵'), (45, 3, '망고', 'Mango', '1½컵'), (45, 4, '아보카도', 'Avocado', '1컵'), (45, 5, '고수', 'Cilantro', '1/4컵'), (45, 6, '라임즙', 'Lime juice', '1/3컵'), (45, 7, '소금', 'Salt', '1작은술'), (45, 8, '후추', 'Black pepper', '1작은술');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('tropical', 45, '망고 살사와 열대 칵테일은 같은 과일 향으로 이어집니다.'), ('citrus', 45, '라임 살사가 마가리타와 잘 어울립니다.'), ('sparkling', 45, '가벼운 칩 안주는 탄산 칵테일과 좋습니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (46, '52948', 'wontons', '완탕 튀김', 'Wontons', '돼지고기', '중국', '돼지고기·채소 소를 완탕피에 싸서 튀긴 중국식 만두.', '고기·마늘·생강·간장·참기름·채소를 섞어 소를 만든다.
완탕피 가운데 소를 한 숟가락 올린다.
가장자리에 물을 발라 삼각형으로 접고 양 끝을 붙인다.
기름에 4~5개씩 노릇하게 튀긴다.', 'https://www.themealdb.com/images/media/meals/1525876468.jpg', 'https://www.youtube.com/watch?v=9h9No18ZyCI');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (46, 0, '다진 돼지고기', 'Pork', '450g'), (46, 1, '마늘', 'Garlic', '3쪽'), (46, 2, '생강', 'Ginger', '1작은술'), (46, 3, '간장', 'Soy sauce', '1큰술'), (46, 4, '참기름', 'Sesame seed oil', '1작은술'), (46, 5, '당근', 'Carrots', '3개'), (46, 6, '셀러리', 'Celery', '3대'), (46, 7, '쪽파', 'Spring onions', '6대'), (46, 8, '완탕피', 'Wonton skin', '1팩'), (46, 9, '식용유', 'Oil', '튀김용');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('sparkling', 46, '바삭한 완탕은 하이볼과 잘 맞습니다.'), ('spicy', 46, '생강 향이 진저 칵테일과 이어집니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (47, '52770', 'spaghetti-bolognese', '스파게티 볼로네제', 'Spaghetti Bolognese', '소고기', '이탈리아', '다진 소고기와 토마토를 뭉근히 끓인 미트 소스 스파게티.', '양파를 센 불에 3~4분 볶는다.
마늘·고기를 넣어 갈색이 되도록 볶고 버섯·허브를 더한다.
토마토·육수·퓌레·우스터 소스를 넣어 30분 끓인다.
삶은 스파게티에 소스를 얹고 파르메산을 뿌린다.', 'https://www.themealdb.com/images/media/meals/sutysw1468247559.jpg', 'https://www.youtube.com/watch?v=-gF8d-fitkU');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (47, 0, '양파', 'Onions', '2개'), (47, 1, '올리브유', 'Olive oil', '1큰술'), (47, 2, '마늘', 'Garlic', '1쪽'), (47, 3, '다진 소고기(살코기)', 'Lean minced beef', '500g'), (47, 4, '버섯', 'Mushrooms', '90g'), (47, 5, '말린 오레가노', 'Dried oregano', '1작은술'), (47, 6, '토마토 통조림', 'Tomatoes', '400g'), (47, 7, '소고기 육수', 'Beef stock', '300ml'), (47, 8, '토마토 퓌레', 'Tomato puree', '1큰술'), (47, 9, '우스터 소스', 'Worcestershire sauce', '1큰술'), (47, 10, '스파게티', 'Spaghetti', '350g'), (47, 11, '파르메산', 'Parmesan', '토핑');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 47, '토마토 미트 소스는 쌉쌀한 이탈리아 칵테일과 잘 맞습니다.'), ('strong', 47, '진한 소스를 묵직한 칵테일이 받쳐 줍니다.');
INSERT INTO meals (id, external_id, slug, name_ko, name_en, category_ko, area_ko, description, instructions_ko, image_url, youtube_url) VALUES (48, '52844', 'lasagne', '라자냐', 'Lasagne', '파스타', '이탈리아', '미트 소스·파스타 시트·크림·치즈를 겹겹이 쌓아 구운 라자냐.', '베이컨을 볶고 양파·셀러리·당근을 5분 볶는다.
마늘·고기를 넣어 볶고 토마토·퓌레·꿀로 소스를 끓인다.
소스·시트·크렘 프레슈를 번갈아 쌓는다.
모차렐라·파르메산을 올려 노릇하게 굽고 바질을 올린다.', 'https://www.themealdb.com/images/media/meals/wtsvxx1511296896.jpg', 'https://www.youtube.com/watch?v=gfhfsBPt46s');
INSERT INTO meal_ingredients (meal_id, sort_order, name_ko, name_en, measure_ko) VALUES (48, 0, '올리브유', 'Olive oil', '1큰술'), (48, 1, '베이컨', 'Bacon', '2줄'), (48, 2, '양파', 'Onion', '1개'), (48, 3, '셀러리', 'Celery', '1대'), (48, 4, '당근', 'Carrot', '1개'), (48, 5, '마늘', 'Garlic', '2쪽'), (48, 6, '다진 소고기', 'Minced beef', '500g'), (48, 7, '토마토 퓌레', 'Tomato puree', '1큰술'), (48, 8, '토마토 통조림', 'Chopped tomatoes', '800g'), (48, 9, '꿀', 'Honey', '1큰술'), (48, 10, '라자냐 시트', 'Lasagne sheets', '500g'), (48, 11, '크렘 프레슈', 'Creme fraiche', '400ml'), (48, 12, '모차렐라', 'Mozzarella', '125g'), (48, 13, '파르메산', 'Parmesan', '50g'), (48, 14, '바질', 'Basil', '토핑');
INSERT INTO meal_pairings (flavor, meal_id, reason) VALUES ('bitter', 48, '치즈와 토마토 소스엔 네그로니가 잘 어울립니다.'), ('creamy', 48, '크림 층이 부드러운 칵테일과 이어집니다.'), ('strong', 48, '진한 오븐 요리를 묵직한 칵테일이 받쳐 줍니다.');
