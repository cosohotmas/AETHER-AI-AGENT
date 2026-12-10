import os
from google import genai
from google.genai import types

PLACEHOLDER_KEYS = {
    "",
    "MY_GEMINI_API_KEY",
    "your_gemini_api_key",
    "구글_AI_Studio_API_키",
}


class GeminiServiceError(Exception):
    def __init__(self, message: str, status_code: int = 500) -> None:
        super().__init__(message)
        self.status_code = status_code


def get_clean_gemini_api_key() -> str:
    raw = os.getenv("GEMINI_API_KEY", "")
    cleaned = raw.strip().strip('"').strip("'").strip()
    if cleaned in PLACEHOLDER_KEYS:
        return ""
    return cleaned


def get_genai_client(with_user_agent: bool = False) -> genai.Client | None:
    api_key = get_clean_gemini_api_key()
    if not api_key:
        return None
    if with_user_agent:
        return genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(headers={"User-Agent": "aistudio-build"}),
        )
    return genai.Client(api_key=api_key)


def raise_friendly_gemini_error(exc: Exception, context: str) -> None:
    if isinstance(exc, GeminiServiceError):
        raise exc

    raw = str(exc)
    upper = raw.upper()

    if "API_KEY_INVALID" in upper or "API KEY NOT VALID" in upper:
        raise GeminiServiceError(
            f"{context}: 등록된 GEMINI_API_KEY가 유효하지 않습니다. "
            "Google AI Studio에서 발급받은 유효한 키(AIza...)가 Vercel Environment Variables 또는 Settings > Secrets에 공백·따옴표 없이 정확히 입력되었는지 확인한 뒤 다시 배포(Redeploy)해 주세요.",
            status_code=400,
        ) from exc

    if "PERMISSION_DENIED" in upper:
        raise GeminiServiceError(
            f"{context}: Gemini API 키 권한이 거부되었습니다(403). "
            "Settings > Secrets 또는 Vercel 환경변수의 GEMINI_API_KEY 권한 및 프로젝트 상태를 확인해 주세요.",
            status_code=403,
        ) from exc

    if "RESOURCE_EXHAUSTED" in upper or "429" in upper:
        raise GeminiServiceError(
            f"{context}: Gemini API 요청 한도를 초과했습니다(429). 잠시 후 다시 시도하거나 유료 등급 키를 확인해 주세요.",
            status_code=429,
        ) from exc

    if "NOT_FOUND" in upper:
        raise GeminiServiceError(
            f"{context}: 요청한 Gemini 모델 또는 리소스를 찾을 수 없습니다(404).",
            status_code=404,
        ) from exc

    raise GeminiServiceError(f"{context}: {raw}", status_code=500) from exc
