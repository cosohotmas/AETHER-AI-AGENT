import json
import re
from typing import Any
from urllib.parse import urlparse

from google.genai import types

from backend.schemas.models import (
    BestPickInfo,
    GroundingSource,
    PriceCompareRequest,
    PriceCompareResponse,
    ProductOffer,
)
from backend.services.genai_client import (
    GeminiServiceError,
    generate_content_with_retry,
    get_genai_client,
    raise_friendly_gemini_error,
)

MODEL_NAME = "gemini-4-hydrogen"
FALLBACK_MODEL_NAME = "gemini-3.5-flash-lite"


def sanitize_external_url(raw_url: str | None) -> str:
    if not raw_url or not isinstance(raw_url, str):
        return ""
    candidate = raw_url.strip()
    if not candidate:
        return ""
    try:
        parsed = urlparse(candidate)
    except ValueError:
        return ""
    if parsed.scheme.lower() in {"http", "https"} and bool(parsed.netloc):
        return candidate
    return ""


def _extract_json_block(raw_text: str) -> dict[str, Any] | None:
    text = raw_text.strip()
    if not text:
        return None

    fence_match = re.search(r"```(?:json)?\s*(\{[\s\S]*?\})\s*```", text)
    if fence_match:
        text = fence_match.group(1).strip()
    elif not text.startswith("{"):
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end > start:
            text = text[start : end + 1]

    try:
        parsed = json.loads(text)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


def _extract_grounding_sources(response: Any) -> list[GroundingSource]:
    sources: list[GroundingSource] = []
    seen_urls: set[str] = set()

    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return sources

    grounding_meta = getattr(candidates[0], "grounding_metadata", None)
    if not grounding_meta:
        return sources

    chunks = getattr(grounding_meta, "grounding_chunks", None) or []
    for chunk in chunks:
        web = getattr(chunk, "web", None)
        if not web:
            continue
        safe_url = sanitize_external_url(getattr(web, "uri", None))
        if not safe_url or safe_url in seen_urls:
            continue
        seen_urls.add(safe_url)
        title = (getattr(web, "title", None) or safe_url).strip()
        sources.append(GroundingSource(title=title[:120], url=safe_url))

    return sources[:8]


def _normalize_price_krw(value: Any) -> int | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)) and value >= 0:
        return int(value)
    if isinstance(value, str):
        digits = re.sub(r"[^\d]", "", value)
        if digits:
            try:
                return int(digits)
            except ValueError:
                return None
    return None


def compare_product_prices(payload: PriceCompareRequest) -> PriceCompareResponse:
    client = get_genai_client(with_user_agent=True)
    if client is None:
        raise GeminiServiceError(
            "GEMINI_API_KEY가 설정되지 않아 실시간 상품 가격 비교를 수행할 수 없습니다. "
            "Settings > Secrets 또는 Vercel 환경변수에 GEMINI_API_KEY를 설정한 뒤 다시 시도해 주세요.",
            status_code=503,
        )

    system_instruction = (
        "당신은 한국 온라인 쇼핑 최저가·가성비 비교 전문 AI 쇼핑 어시스턴트 '피클(Pickle) 스타일 어드바이저'입니다. "
        "반드시 Google Search 도구를 사용해 최신 실제 한국 쇼핑몰(쿠팡, 네이버쇼핑, 11번가, G마켓, 옥션, SSG, 브랜드 공식몰 등) 및 "
        "글로벌 공식 판매처 가격과 혜택 정보를 검색한 뒤 객관적으로 비교해 주세요.\n\n"
        "규칙:\n"
        "1. 검색으로 확인되지 않은 가격이나 허위 URL을 절대 지어내지 마세요.\n"
        "2. 출력은 반드시 아래 스키마의 순수 JSON 객체 하나만 반환하세요(마크다운 코드블록 없이 JSON 우선).\n"
        "3. 후속 질문이 단순 설명 요청이라도 JSON 스키마의 summary에 친절한 한국어 답변을 넣고 offers는 관련 항목이 있을 때만 채우세요.\n"
        "JSON 형식:\n"
        "{\n"
        '  "product_name": "비교 상품 대표명",\n'
        '  "summary": "친절하고 핵심을 짚어주는 2~3문장 추천 요약 (존댓말)",\n'
        '  "price_range": "예: 279,000원 ~ 329,000원",\n'
        '  "best_pick": { "mall_name": "추천 쇼핑몰명", "reason": "최저가·무료배송·카드할인 등 핵심 이유" },\n'
        '  "offers": [\n'
        "    {\n"
        '      "mall_name": "쇼핑몰명",\n'
        '      "product_title": "정확한 상품명 및 용량/옵션",\n'
        '      "price_krw": 279000,\n'
        '      "price_text": "279,000원",\n'
        '      "shipping_info": "로켓와우 무료배송 / 배송비 3,000원 등",\n'
        '      "benefits": "카드할인, 포인트 적립 등 확인된 혜택",\n'
        '      "note": "주의사항 또는 옵션 특징 한 줄",\n'
        '      "is_best": true,\n'
        '      "url": "검색으로 확인된 https:// 상품/검색 링크 (없으면 빈 문자열)"\n'
        "    }\n"
        "  ],\n"
        '  "buying_tips": ["구매 전 체크 팁 1", "팁 2"]\n'
        "}"
    )

    history_lines = [
        f"{'사용자' if item.role == 'user' else '어시스턴트'}: {item.content}"
        for item in payload.history[-6:]
    ]
    constraints: list[str] = []
    if payload.budget_krw is not None and payload.budget_krw > 0:
        constraints.append(f"희망 예산 상한: {payload.budget_krw:,}원 이하")
    if payload.condition and payload.condition.strip():
        constraints.append(f"우선 조건: {payload.condition.strip()}")

    prompt_parts = []
    if history_lines:
        prompt_parts.append("[이전 대화 맥락]\n" + "\n".join(history_lines))
    prompt_parts.append(f"[현재 요청]\n{payload.query.strip()}")
    if constraints:
        prompt_parts.append("[사용자 필터 조건]\n" + " / ".join(constraints))
    prompt_parts.append(
        "Google Search로 최신 가격·배송·혜택을 조회하고 최대 5개 판매처 비교 JSON을 생성하세요."
    )

    try:
        response = generate_content_with_retry(
            client,
            model=MODEL_NAME,
            fallback_model=FALLBACK_MODEL_NAME,
            contents="\n\n".join(prompt_parts),
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                tools=[types.Tool(google_search=types.GoogleSearch())],
            ),
        )
    except Exception as exc:
        raise_friendly_gemini_error(exc, "상품 가격 비교 중 오류가 발생했습니다")

    raw_text = (response.text or "").strip()
    if not raw_text:
        raise GeminiServiceError(
            "Gemini 검색 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.",
            status_code=502,
        )

    sources = _extract_grounding_sources(response)
    parsed = _extract_json_block(raw_text)

    if not parsed:
        return PriceCompareResponse(
            product_name="",
            summary=raw_text,
            price_range="",
            best_pick=None,
            offers=[],
            buying_tips=[],
            sources=sources,
        )

    raw_offers = parsed.get("offers")
    offers: list[ProductOffer] = []
    if isinstance(raw_offers, list):
        for item in raw_offers[:6]:
            if not isinstance(item, dict):
                continue
            mall_name = str(item.get("mall_name") or "").strip()
            product_title = str(item.get("product_title") or "").strip()
            price_text = str(item.get("price_text") or "").strip()
            if not mall_name or not (product_title or price_text):
                continue
            price_krw = _normalize_price_krw(item.get("price_krw") or price_text)
            offers.append(
                ProductOffer(
                    mall_name=mall_name,
                    product_title=product_title or mall_name,
                    price_krw=price_krw,
                    price_text=price_text or (f"{price_krw:,}원" if price_krw else "가격 확인 필요"),
                    shipping_info=str(item.get("shipping_info") or "배송 정보 확인").strip(),
                    benefits=str(item.get("benefits") or "").strip(),
                    note=str(item.get("note") or "").strip(),
                    is_best=bool(item.get("is_best")),
                    url=sanitize_external_url(str(item.get("url") or "")),
                )
            )

    raw_best = parsed.get("best_pick")
    best_pick: BestPickInfo | None = None
    if isinstance(raw_best, dict) and raw_best.get("mall_name"):
        best_pick = BestPickInfo(
            mall_name=str(raw_best.get("mall_name")).strip(),
            reason=str(raw_best.get("reason") or "").strip(),
        )

    raw_tips = parsed.get("buying_tips")
    buying_tips = (
        [str(tip).strip() for tip in raw_tips if str(tip).strip()][:5]
        if isinstance(raw_tips, list)
        else []
    )

    return PriceCompareResponse(
        product_name=str(parsed.get("product_name") or "").strip(),
        summary=str(parsed.get("summary") or raw_text).strip(),
        price_range=str(parsed.get("price_range") or "").strip(),
        best_pick=best_pick,
        offers=offers,
        buying_tips=buying_tips,
        sources=sources,
    )
