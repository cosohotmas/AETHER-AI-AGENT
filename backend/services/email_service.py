import json
import os
import re
import smtplib
import urllib.error
import urllib.request
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
DEFAULT_DEMO_RECIPIENT = "demo@example.com"


def get_allowed_recipient() -> str:
    configured = os.getenv("RECIPIENT_EMAIL", "").strip()
    if configured and EMAIL_REGEX.match(configured):
        return configured
    return DEFAULT_DEMO_RECIPIENT


def mask_email(email: str) -> str:
    clean = email.strip()
    if not clean or clean.lower() == DEFAULT_DEMO_RECIPIENT:
        return DEFAULT_DEMO_RECIPIENT
    if "@" not in clean:
        return "***"
    local, domain = clean.split("@", 1)
    visible = local[:2] if len(local) > 2 else local[:1]
    return f"{visible}***@{domain}"


def get_email_provider_status() -> dict[str, str | bool]:
    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_APP_PASSWORD", "").strip()

    if resend_key and resend_key != "MY_RESEND_API_KEY":
        return {"configured": True, "provider": "resend"}
    if smtp_user and smtp_pass and smtp_pass != "MY_SMTP_APP_PASSWORD":
        return {"configured": True, "provider": "smtp"}
    return {"configured": False, "provider": "none"}


def send_email_message(
    subject: str,
    html_body: str,
    text_body: str,
    recipient: str | None = None,
) -> dict[str, str]:
    allowed_recipient = get_allowed_recipient()
    target = (recipient or allowed_recipient).strip()

    if not EMAIL_REGEX.match(target):
        raise ValueError("유효한 이메일 주소 형식이 아닙니다.")

    if allowed_recipient.lower() == DEFAULT_DEMO_RECIPIENT:
        raise RuntimeError(
            "현재 데모 수신자(demo@example.com) 상태입니다. 실제 발송을 위해 환경변수 RECIPIENT_EMAIL에 수신 이메일을 설정해 주세요."
        )

    # Prevent public endpoint abuse as an open email relay
    if target.lower() != allowed_recipient.lower():
        raise PermissionError(
            "보안 정책상 서버 환경변수에 등록된 수신자에게만 발송할 수 있습니다."
        )

    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    if resend_key and resend_key != "MY_RESEND_API_KEY":
        from_addr = os.getenv("RESEND_FROM_EMAIL", "Aether Daily <onboarding@resend.dev>").strip()
        payload = json.dumps(
            {
                "from": from_addr,
                "to": [target],
                "subject": subject,
                "html": html_body,
                "text": text_body,
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=payload,
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
                "User-Agent": "aether-fastapi-mailer/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                resp_data = json.loads(resp.read().decode("utf-8"))
                return {
                    "provider": "resend",
                    "recipient": mask_email(target),
                    "message_id": str(resp_data.get("id", "sent")),
                }
        except urllib.error.HTTPError as err:
            err_body = err.read().decode("utf-8", errors="ignore")
            raise RuntimeError(f"Resend API 오류 ({err.code}): {err_body}") from err

    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_APP_PASSWORD", "").strip()
    if smtp_user and smtp_pass and smtp_pass != "MY_SMTP_APP_PASSWORD":
        smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com").strip()
        smtp_port = int(os.getenv("SMTP_PORT", "465"))

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = smtp_user
        msg["To"] = target
        msg.attach(MIMEText(text_body, "plain", "utf-8"))
        msg.attach(MIMEText(html_body, "html", "utf-8"))

        if smtp_port == 465:
            with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=15) as server:
                server.login(smtp_user, smtp_pass)
                server.sendmail(smtp_user, [target], msg.as_string())
        else:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.sendmail(smtp_user, [target], msg.as_string())

        return {
            "provider": "smtp",
            "recipient": mask_email(target),
            "message_id": "smtp-ok",
        }

    raise RuntimeError(
        "이메일 발송 설정이 완료되지 않았습니다. "
        "환경변수에 Gmail SMTP(SMTP_USER, SMTP_APP_PASSWORD) 또는 RESEND_API_KEY를 등록해 주세요."
    )
