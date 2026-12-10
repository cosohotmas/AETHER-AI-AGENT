from typing import Any

from fastapi import APIRouter, HTTPException

from backend.schemas.models import PriceCompareRequest
from backend.services.genai_client import GeminiServiceError
from backend.services.shopping_service import compare_product_prices

router = APIRouter(prefix="/api", tags=["shopping"])


@router.post("/shopping/compare")
def compare_shopping_prices_endpoint(payload: PriceCompareRequest) -> dict[str, Any]:
    try:
        result = compare_product_prices(payload)
        return result.model_dump()
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"상품 가격 비교 중 오류가 발생했습니다: {exc}",
        ) from exc
