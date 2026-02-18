insert into aiwa.neighborhoods (slug, name, district, summary, family_score)
values
  ('songdo-gonggu', '송도국제도시', '인천 연수구', '1~8공구별 생활권이 나뉘는 대표 신도시. 직주근접과 신축 선호층 수요가 강함', 95),
  ('mokdong', '목동', '서울 양천구', '학군/인프라가 안정적인 서울 대표 주거지. 목동 생활권 선호가 지속됨', 94),
  ('magok-balsan', '마곡 생활권', '서울 강서구', '마곡동/발산동 중심의 신축·업무지 복합 생활권. 2030 실수요 유입이 활발함', 93),
  ('seongsu', '성수 생활권', '서울 성동구', '성수동1가/2가 중심의 트렌디 주거·업무 복합지. 젊은층 선호가 높은 지역', 92),
  ('pangyo', '판교 생활권', '경기 성남시 분당구', '삼평동/백현동/운중동 중심. 테크 직군 중심의 안정적 수요가 강한 지역', 91),
  ('gwanggyo', '광교신도시', '경기 수원시 영통구', '이의동/원천동 중심의 계획도시. 공원·교육 인프라 밸런스가 좋은 생활권', 90),
  ('dongtan2', '동탄2신도시', '경기 화성시', '청계동/영천동/오산동/산척동 중심으로 확장된 대규모 신도시 생활권', 89),
  ('misa', '미사강변도시', '경기 하남시', '망월동/풍산동 중심의 강변 생활권. 신혼·영유아 가구 유입이 많은 지역', 88),
  ('dasan', '다산신도시', '경기 남양주시', '다산동 중심의 신규 주거벨트. 서울 접근성과 신축 선호 수요가 공존함', 87),
  ('geomdan', '검단신도시', '인천 서구', '아라동/원당동 중심의 확장 신도시. 가격 접근성과 신축 선호가 결합된 생활권', 86)
on conflict (slug) do update
set
  name = excluded.name,
  district = excluded.district,
  summary = excluded.summary,
  family_score = excluded.family_score;

with target_neighborhoods as (
  select id, slug from aiwa.neighborhoods where slug in (
    'songdo-gonggu', 'mokdong', 'magok-balsan', 'seongsu', 'pangyo',
    'gwanggyo', 'dongtan2', 'misa', 'dasan', 'geomdan'
  )
)
insert into aiwa.neighborhood_metrics (
  neighborhood_id,
  daycare_count,
  shuttle_lines,
  parks_count,
  has_kids_hospital,
  stroller_walk_score
)
select
  tn.id,
  case tn.slug
    when 'songdo-gonggu' then 16
    when 'mokdong' then 15
    when 'magok-balsan' then 13
    when 'seongsu' then 9
    when 'pangyo' then 12
    when 'gwanggyo' then 11
    when 'dongtan2' then 12
    when 'misa' then 10
    when 'dasan' then 9
    when 'geomdan' then 9
  end,
  case tn.slug
    when 'songdo-gonggu' then 12
    when 'mokdong' then 11
    when 'magok-balsan' then 10
    when 'seongsu' then 8
    when 'pangyo' then 9
    when 'gwanggyo' then 9
    when 'dongtan2' then 10
    when 'misa' then 8
    when 'dasan' then 7
    when 'geomdan' then 7
  end,
  case tn.slug
    when 'songdo-gonggu' then 7
    when 'mokdong' then 6
    when 'magok-balsan' then 6
    when 'seongsu' then 5
    when 'pangyo' then 5
    when 'gwanggyo' then 6
    when 'dongtan2' then 6
    when 'misa' then 4
    when 'dasan' then 4
    when 'geomdan' then 4
  end,
  case tn.slug
    when 'dongtan2' then false
    when 'misa' then false
    when 'dasan' then false
    when 'geomdan' then false
    else true
  end,
  case tn.slug
    when 'songdo-gonggu' then 92
    when 'mokdong' then 91
    when 'magok-balsan' then 90
    when 'seongsu' then 88
    when 'pangyo' then 89
    when 'gwanggyo' then 88
    when 'dongtan2' then 87
    when 'misa' then 85
    when 'dasan' then 84
    when 'geomdan' then 83
  end
from target_neighborhoods tn
on conflict (neighborhood_id) do update
set
  daycare_count = excluded.daycare_count,
  shuttle_lines = excluded.shuttle_lines,
  parks_count = excluded.parks_count,
  has_kids_hospital = excluded.has_kids_hospital,
  stroller_walk_score = excluded.stroller_walk_score,
  updated_at = now();

with ids as (
  select id, slug from aiwa.neighborhoods where slug in (
    'songdo-gonggu', 'mokdong', 'magok-balsan', 'seongsu', 'pangyo',
    'gwanggyo', 'dongtan2', 'misa', 'dasan', 'geomdan'
  )
)
insert into aiwa.local_spots (neighborhood_id, category, name, walk_minutes, note)
values
  ((select id from ids where slug = 'songdo-gonggu'), 'academy', '송도 글로벌 키즈아카데미', 9, '1~5공구 통합 셔틀 운영'),
  ((select id from ids where slug = 'mokdong'), 'hospital', '목동 아이사랑소아과', 7, '주중 야간 진료'),
  ((select id from ids where slug = 'magok-balsan'), 'park', '서울식물원 가족산책로', 11, '유모차 동선 우수'),
  ((select id from ids where slug = 'seongsu'), 'community', '성수 육아맘 커뮤니티센터', 10, '주중 공동육아 모임 운영'),
  ((select id from ids where slug = 'pangyo'), 'kids', '판교 키즈체육센터', 10, '주말 가족 프로그램 운영'),
  ((select id from ids where slug = 'gwanggyo'), 'park', '광교호수공원', 12, '주말 가족 나들이 밀집'),
  ((select id from ids where slug = 'dongtan2'), 'park', '동탄 호수공원', 12, '놀이시설 밀집 구간'),
  ((select id from ids where slug = 'misa'), 'mart', '미사 패밀리마트', 8, '육아용품 야간 구매 편리'),
  ((select id from ids where slug = 'dasan'), 'academy', '다산 초등 영어센터', 9, '하교 셔틀 다수 운영'),
  ((select id from ids where slug = 'geomdan'), 'kids', '검단 키즈플레이라운지', 11, '실내 놀이시설 접근 양호')
on conflict do nothing;

with ids as (
  select id, slug from aiwa.neighborhoods where slug in (
    'songdo-gonggu', 'mokdong', 'magok-balsan', 'seongsu', 'pangyo',
    'gwanggyo', 'dongtan2', 'misa', 'dasan', 'geomdan'
  )
)
insert into aiwa.community_posts (neighborhood_id, title, content, likes_count)
values
  ((select id from ids where slug = 'songdo-gonggu'), '송도 3공구 통학 동선 후기', '출근 시간대는 7:50~8:20 혼잡, 보조 출입구 이용 시 체감 대기 감소.', 36),
  ((select id from ids where slug = 'mokdong'), '목동 학원 셔틀 시간표 공유', '초등 저학년 기준 16~18시 셔틀 배차가 가장 안정적이었어요.', 29),
  ((select id from ids where slug = 'magok-balsan'), '마곡 어린이집 대기 팁', '입주자 커뮤니티 연계 설명회 일정 확인이 가장 빨랐습니다.', 24),
  ((select id from ids where slug = 'seongsu'), '성수 평일 저녁 산책 코스', '유모차로 이동 가능한 평지 동선을 중심으로 공유합니다.', 20),
  ((select id from ids where slug = 'pangyo'), '판교 맞벌이 가정 병원 동선', '퇴근 시간대 소아과 대기시간 짧은 시간대를 정리했어요.', 27),
  ((select id from ids where slug = 'gwanggyo'), '광교 주말 가족나들이 루트', '호수공원-키즈카페-저녁식사 루트가 가장 만족도가 높았습니다.', 23),
  ((select id from ids where slug = 'dongtan2'), '동탄2 초등 입학 준비 체크', '동별 통학거리와 돌봄교실 신청 타임라인 공유합니다.', 25),
  ((select id from ids where slug = 'misa'), '미사 맘카페 추천 병원 리스트', '야간 진료/주말 진료 여부 기준으로 정리했어요.', 21),
  ((select id from ids where slug = 'dasan'), '다산 출퇴근+육아 동선 팁', '서울 출근 가정 기준 어린이집 하원 동선 공유합니다.', 19),
  ((select id from ids where slug = 'geomdan'), '검단 입주 초기 생활권 후기', '생활편의시설은 빠르게 확충 중, 주말 이용 패턴 참고하세요.', 18)
on conflict do nothing;
