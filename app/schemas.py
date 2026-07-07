# app/schemas.py
# ------------------------------------------------------------
# 이 파일은 FastAPI 요청(Request)과 응답(Response)의 데이터 형식을 정의합니다.
# Pydantic 모델을 사용하면 잘못된 데이터가 들어왔을 때 FastAPI가 자동으로 검증합니다.
# ------------------------------------------------------------

# typing 모듈에서 List와 Optional 타입을 가져옵니다.
# List는 여러 개의 데이터를 담는 리스트 자료형의 내부 타입을 명확히 표현할 때 사용합니다.
# Optional은 값이 없어도(None) 되는 필드를 표현할 때 사용합니다.
from typing import List, Optional

# pydantic의 BaseModel과 Field를 가져옵니다.
# BaseModel은 데이터 검증 모델의 기본 클래스입니다.
# Field는 각 필드의 설명, 기본값, 길이 제한 등을 지정할 때 사용합니다.
from pydantic import BaseModel, Field


# 채팅 메시지 1개의 구조를 정의하는 클래스입니다.
# 사용자의 메시지와 챗봇의 메시지를 같은 형식으로 다루기 위해 사용합니다.
class ChatMessage(BaseModel):
    # role은 메시지를 보낸 주체를 의미합니다.
    # OpenAI Chat Completions API에서는 일반적으로 system, user, assistant 역할을 사용합니다.
    role: str = Field(
        ...,                                      # ...은 필수 입력값이라는 뜻입니다.
        description="메시지 역할: system, user, assistant 중 하나",
        examples=["user"],
    )

    # content는 실제 메시지 내용입니다.
    # min_length=1을 지정하여 빈 문자열이 들어오지 않도록 검증합니다.
    content: str = Field(
        ...,
        min_length=1,
        description="메시지 본문",
        examples=["FastAPI가 무엇인가요?"],
    )


# 클라이언트가 /api/chat 엔드포인트로 보낼 요청 데이터 구조입니다.
class ChatRequest(BaseModel):
    # message는 사용자가 새로 입력한 질문입니다.
    message: str = Field(
        ...,
        min_length=1,
        max_length=4000,
        description="사용자가 입력한 새 질문",
        examples=["파이썬 FastAPI의 장점을 알려줘"],
    )

    # history는 이전 대화 내역입니다.
    # 기본값을 빈 리스트로 두어 첫 질문에서도 오류 없이 처리되게 합니다.
    # 프론트엔드가 매 요청마다 지금까지의 대화 내역을 함께 보내면,
    # 서버는 이를 그대로 OpenAI API에 전달하여 이전 문맥을 유지한 답변을 생성합니다.
    history: List[ChatMessage] = Field(
        default_factory=list,
        description="이전 대화 내역 (문맥 유지를 위해 매 요청마다 함께 전달)",
    )

    # system_instruction은 챗봇의 역할과 답변 스타일을 지정하는 시스템 프롬프트입니다.
    # 값을 지정하지 않으면(None) 서버에 정의된 기본 시스템 지침을 사용합니다.
    system_instruction: Optional[str] = Field(
        default=None,
        max_length=4000,
        description="챗봇의 역할/말투/규칙을 정의하는 System Instruction. 비워두면 서버 기본값 사용",
        examples=["너는 친절한 파이썬 튜터야. 항상 예제 코드를 함께 보여줘."],
    )

    # model은 이번 요청에서 사용할 OpenAI 모델명입니다.
    # 값을 지정하지 않으면 서버 환경 변수(OPENAI_MODEL)의 기본 모델을 사용합니다.
    model: Optional[str] = Field(
        default=None,
        description="사용할 OpenAI 모델명. 비워두면 서버 기본 모델 사용",
        examples=["gpt-4o-mini"],
    )

    # temperature는 답변의 창의성/무작위성 정도입니다. 0에 가까울수록 일관되고, 높을수록 다양해집니다.
    temperature: Optional[float] = Field(
        default=None,
        ge=0.0,
        le=2.0,
        description="답변의 창의성 정도 (0.0 ~ 2.0). 비워두면 서버 기본값 사용",
        examples=[0.7],
    )

    # top_p는 확률 질량 상위 몇 %의 단어 후보만 고려할지를 결정하는 값입니다(nucleus sampling).
    top_p: Optional[float] = Field(
        default=None,
        ge=0.0,
        le=1.0,
        description="nucleus sampling 비율 (0.0 ~ 1.0). 비워두면 서버 기본값 사용",
        examples=[1.0],
    )

    # max_output_tokens는 챗봇이 생성할 수 있는 답변의 최대 토큰 수입니다.
    max_output_tokens: Optional[int] = Field(
        default=None,
        ge=1,
        le=32000,
        description="답변으로 생성할 최대 토큰 수. 비워두면 서버 기본값(모델 기본 한도) 사용",
        examples=[1024],
    )


# 서버가 클라이언트에게 돌려줄 응답 데이터 구조입니다.
class ChatResponse(BaseModel):
    # reply는 ChatGPT 또는 데모 응답이 생성한 답변입니다.
    reply: str = Field(
        ...,
        description="챗봇 답변",
        examples=["FastAPI는 파이썬 기반의 빠른 웹 API 프레임워크입니다."],
    )

    # used_demo_mode는 실제 OpenAI API를 호출했는지, 데모 응답을 사용했는지 알려줍니다.
    # API 키가 없으면 True가 됩니다.
    used_demo_mode: bool = Field(
        default=False,
        description="OPENAI_API_KEY가 없어서 데모 응답을 사용했는지 여부",
    )

    # 이번 응답을 생성할 때 실제로 사용된 모델명입니다.
    # 프론트엔드에서 "지금 이 답변은 어떤 설정으로 생성되었는지" 보여줄 때 활용할 수 있습니다.
    used_model: str = Field(
        default="",
        description="이번 응답 생성에 실제로 사용된 모델명",
    )
