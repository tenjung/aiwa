insert into aiwa.neighborhoods (slug, name, district, summary, family_score)
values
  ('janghyeon', '장현지구', '시흥시', '초등 도보권 + 셔틀 밀집 + 신축 비율이 높은 육아 생활권', 92),
  ('eungye', '은계지구', '시흥시', '병원 접근성과 도보 생활권 밸런스가 좋은 지역', 87),
  ('okgil', '옥길지구', '부천시', '학원가 성장 중, 주거 밀집형 육아 커뮤니티 활성화', 84)
on conflict (slug) do update
set
  name = excluded.name,
  district = excluded.district,
  summary = excluded.summary,
  family_score = excluded.family_score;

with target_neighborhoods as (
  select id, slug from aiwa.neighborhoods where slug in ('janghyeon', 'eungye', 'okgil')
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
    when 'janghyeon' then 14
    when 'eungye' then 11
    when 'okgil' then 9
  end,
  case tn.slug
    when 'janghyeon' then 11
    when 'eungye' then 8
    when 'okgil' then 7
  end,
  case tn.slug
    when 'janghyeon' then 5
    when 'eungye' then 4
    when 'okgil' then 4
  end,
  case tn.slug
    when 'okgil' then false
    else true
  end,
  case tn.slug
    when 'janghyeon' then 90
    when 'eungye' then 85
    when 'okgil' then 80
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
  select id, slug from aiwa.neighborhoods where slug in ('janghyeon', 'eungye', 'okgil')
)
insert into aiwa.local_spots (neighborhood_id, category, name, walk_minutes, note)
values
  ((select id from ids where slug = 'janghyeon'), 'academy', '에이블 영어학원', 8, '초등 저학년 셔틀 3개 노선 운영'),
  ((select id from ids where slug = 'janghyeon'), 'hospital', '튼튼소아청소년과', 6, '야간 진료 주 3회'),
  ((select id from ids where slug = 'eungye'), 'park', '은계호수공원', 10, '유모차 산책 동선 양호'),
  ((select id from ids where slug = 'okgil'), 'kids', '점프키즈 체육센터', 12, '주말 가족 프로그램 운영'),
  ((select id from ids where slug = 'eungye'), 'mart', '은계 패밀리마트', 7, '밤 11시까지 영업')
on conflict do nothing;

with ids as (
  select id, slug from aiwa.neighborhoods where slug in ('janghyeon', 'eungye', 'okgil')
)
insert into aiwa.community_posts (neighborhood_id, title, content, likes_count)
values
  ((select id from ids where slug = 'janghyeon'), '장현 초등 앞 횡단보도 아침 혼잡도', '8시 10분~25분 혼잡. 유모차 이동은 남쪽 출입구 동선 권장.', 31),
  ((select id from ids where slug = 'eungye'), '은계 셔틀 가능한 영어학원 리스트', '저학년 셔틀 운영 학원을 시간대별로 정리한 공유 글.', 22),
  ((select id from ids where slug = 'okgil'), '옥길 키즈카페 주말 대기시간', '오전 11시 이전 입장 추천, 오후 2시 이후 대기 증가.', 17)
on conflict do nothing;
