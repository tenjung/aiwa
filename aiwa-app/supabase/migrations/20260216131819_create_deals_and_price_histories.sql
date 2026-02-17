
-- =============================================
-- deals 테이블: 핫딜 크롤링 데이터 저장
-- =============================================
CREATE TABLE public.deals (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title       text NOT NULL,
    url         text NOT NULL UNIQUE,
    source      text NOT NULL,            -- FMKOREA, PPOMPPU, RULIWEB 등
    price       integer NOT NULL DEFAULT 0,
    original_price integer,
    shipping_fee integer NOT NULL DEFAULT 0,
    discount_rate text,
    category    text,
    thumbnail_url text,
    shop_name   text,
    description text,
    posted_at   timestamptz NOT NULL DEFAULT now(),
    is_lowest   boolean NOT NULL DEFAULT false,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 인덱스: source별 조회, 최신 순 정렬
CREATE INDEX idx_deals_source ON public.deals (source);
CREATE INDEX idx_deals_posted_at ON public.deals (posted_at DESC);
CREATE INDEX idx_deals_source_posted ON public.deals (source, posted_at DESC);

-- =============================================
-- price_histories 테이블: 가격 변동 추적
-- =============================================
CREATE TABLE public.price_histories (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id        uuid NOT NULL REFERENCES public.deals(id) ON DELETE CASCADE,
    recorded_price integer NOT NULL,
    created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_price_histories_deal_id ON public.price_histories (deal_id);

-- =============================================
-- RLS: service_role은 자동 우회, 프론트엔드는 읽기 허용
-- =============================================
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_histories ENABLE ROW LEVEL SECURITY;

-- 누구나 deals 조회 가능 (anon key로 프론트엔드 조회)
CREATE POLICY "deals_select_all" ON public.deals
    FOR SELECT USING (true);

-- 누구나 price_histories 조회 가능
CREATE POLICY "price_histories_select_all" ON public.price_histories
    FOR SELECT USING (true);

-- updated_at 자동 갱신 트리거
CREATE OR REPLACE FUNCTION public.update_deals_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_deals_updated_at
    BEFORE UPDATE ON public.deals
    FOR EACH ROW
    EXECUTE FUNCTION public.update_deals_updated_at();
;
